#!/usr/bin/env python3
"""Whole-platform Fortnite island data from Epic's public data API (no key, no fortnite.gg needed).

    python -I -X utf8 fn_platform.py pull-list    <dir>                     every listed island -> <dir>/islands.jsonl (~5 min)
    python -I -X utf8 fn_platform.py pull-metrics <dir> [--workers 8] [--prev <old dir>] [--min-up 20]
                                                  7 days of daily metrics per island -> <dir>/metrics.jsonl
                                                  full run = ~290K requests, about 2 h, resumable (re-run the same line);
                                                  with --prev only islands that had players in the old snapshot plus all
                                                  islands new since then are fetched (weekly refresh, ~15-30 min)
    python -I -X utf8 fn_platform.py top       <dir> [n] [--sort up|ccu|mpp|d1|d7|trend|minutes] [--class <genre>] [--tag <tag>] [--min-up N]
    python -I -X utf8 fn_platform.py find      <dir> "<regex on title or tags>" [n]
    python -I -X utf8 fn_platform.py island    <dir> <code> [<code> ...]    snapshot row, live API call if missing
    python -I -X utf8 fn_platform.py genres    <dir> [--min-up 1000]        per genre: islands, share of play time, medians
    python -I -X utf8 fn_platform.py risers    <dir> [n] [--min-up 3000]    new in the window + established islands growing
    python -I -X utf8 fn_platform.py graveyard <dir> [n] [--min-up 5000] [--max-d1 12]   much traffic, nobody returns
    python -I -X utf8 fn_platform.py words     <dir> <word> [<word> ...]    does a title word pull players? count / median / best
    python -I -X utf8 fn_platform.py summary   <dir>                        platform totals and concentration

Columns of island rows:
    code | title | genre | up/d  unique players per day (mean of full days)   | ccu  highest peak in the window
    mpp  minutes per player per day | m/play  minutes per session | p/pl  sessions per player per day
    D1 D7  retention in %, weighted by each day's players | trend  players of the last 3 full days / first 3 full days (compare with the platform
    value printed by `summary`: weekends and holidays lift everything) | days  days with players (< 7 = new or tiny) | tags

Limits: the API keeps 7 days; it has no release date, version count or server size (those are on fortnite.gg island
pages); genre is a title heuristic with a tag fallback (GENRES, TAG_GENRE below) - check the rows before quoting a
genre number. Epic's own modes (playlist_..., campaign) are left out of every statistic.
"""
import json, os, queue, re, sys, threading, time, urllib.error, urllib.parse, urllib.request

API = "https://api.fortnite.com/ecosystem/v1/islands"
UA = {"User-Agent": "island-research/1.0"}
KEYS = {"peakCCU": "ccu", "uniquePlayers": "up", "plays": "plays", "minutesPlayed": "min",
        "averageMinutesPerPlayer": "mpp", "favorites": "fav", "recommendations": "rec"}

# first match wins; matched against "title || tags" in lower case
GENRES = [
    ("pillars",      r"\bpillars?\b"),
    ("bedwars",      r"bed ?wars?"),
    ("deduction",    r"murder mystery|among us|impost[eo]r|traitor|mafia|\bspy\b"),
    ("hide_prop",    r"prop ?hunt|hide (and|&|n|or|n') ?(seek|die)|hide ?& ?seek|hide and seek"),
    ("horror",       r"horror|scary|backrooms|\bfnaf\b|granny|haunted|creepy"),
    ("steal_collect", r"\bsteal\b|brain ?rot|\bcollect|monster collection|\bpets?\b|hatch|\beggs?\b|grow (a|the|your)|garden"),
    ("clicker_evo",  r"\+ ?1\b|evolution|for animals|\b(eat|drink|break|kick|throw|shoot) (the|a|food|arrows)\b|clicker|simulator|lucky"),
    ("tycoon",       r"tycoon|\bbuild an? \b|\bmy [a-z ]{3,24}\b(?=.*tycoon)|idle\b"),
    ("roleplay",     r"role ?play|\brp\b|\bcity\b|\bhood\b|mic ?up|proximity|hang ?out|\bparty\b(?! ?(game|golf|royale))|fashion|\btown\b|high ?school|\blife\b"),
    ("parkour",      r"parkour|death ?run|\bobby\b|only up|dropper|trick ?shots?|keyboard escape|\bescape\b(?!.*(roguelike|hospital|prison))"),
    ("racing",       r"\brac(e|es|ing)\b|drift|\bkart|rocket racing|\bcars? (parkour|obby)"),
    ("box_pvp",      r"box ?(pvp|fights?)|boxfights?|piece ?control|\bbf\b"),
    ("zone_wars",    r"zone ?wars?|zonewars|scrims?|end ?game|realistics?|late ?game|last storm|\bzw\b"),
    ("1v1_build",    r"\b[1-4] ?v ?[1-4]( ?v ?[1-4])?\b|build ?fights?|free ?build|mechanics|edit (course|practice|map)|aim (train|practice)|\bpractice\b|warm ?up"),
    ("team_modes",   r"red (vs|v|versus) blue|\brvb\b|\bvs\.? |team ?deathmatch|\btdm\b|capture the flag|\bctf\b|domination|search (and|&) destroy"),
    ("ffa_gungame",  r"\bffa\b|free for all|\bpit\b|gun ?game|one ?shot|battlegrounds|world pvp|sniper|\barena\b"),
    ("br_like",      r"battle royale|\breload\b|\branked\b|tilted|\bog\b|chapter [0-9]"),
    ("pve",          r"zombie|tower defen[cs]e|\bpve\b|\bboss|dungeon|roguelike|waves?\b|heist|\brob\b"),
    ("party_mini",   r"mini ?games?|party|golf|snake|squid|bingo|trivia|quiz|\bpain\b|floor is lava|red light"),
]
_GRX = [(n, re.compile(r)) for n, r in GENRES]
TODAY = time.strftime("%Y-%m-%d", time.gmtime())


# used only when the title matches nothing: creator tags are noisy ("practice" sits on most PvP maps)
TAG_GENRE = [("boxfight", "box_pvp"), ("zonewars", "zone_wars"), ("deathrun", "parkour"), ("parkour", "parkour"),
             ("tycoon", "tycoon"), ("simulator", "clicker_evo"), ("prop hunt", "hide_prop"), ("hide and seek", "hide_prop"),
             ("horror", "horror"), ("survival horror", "horror"), ("role playing", "roleplay"), ("gun game", "ffa_gungame"),
             ("one shot", "ffa_gungame"), ("team deathmatch", "team_modes"), ("capture the flag", "team_modes"),
             ("race", "racing"), ("1v1", "1v1_build"), ("free for all", "ffa_gungame"), ("battle royale", "br_like"),
             ("pve", "pve"), ("party game", "party_mini"), ("minigame", "party_mini"), ("edit course", "1v1_build"),
             ("aim course", "1v1_build"), ("practice", "1v1_build")]
_CODE = re.compile(r"^\d{4}-\d{4}-\d{4}$")


def genre_of(meta):
    if not _CODE.match(meta.get("code") or ""):
        return "epic"                                   # Epic's own modes (playlist_..., campaign)
    title = (meta.get("title") or "").lower()
    for name, rx in _GRX:
        if rx.search(title):
            return name
    tags = [t.lower() for t in (meta.get("tags") or [])]
    for tag, name in TAG_GENRE:
        if tag in tags:
            return name
    return "other"


def _get(url, tries=5):
    for a in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return {"_404": True}
            time.sleep((20 if e.code == 429 else 3) * (a + 1))
        except Exception:
            time.sleep(3 * (a + 1))
    return None


def _from():
    # the API accepts at most 7 days back, counted from midnight UTC
    return time.strftime("%Y-%m-%dT00:00:00.000Z", time.gmtime(time.time() - 7 * 86400))


def _compact(code, d):
    rec = {"code": code}
    for k, s in KEYS.items():
        rec[s] = [x.get("value") for x in d.get(k, [])]
    ret = d.get("retention", [])
    rec["d1"] = [x.get("d1") for x in ret]
    rec["d7"] = [x.get("d7") for x in ret]
    rec["ts"] = [x.get("timestamp", "")[:10] for x in d.get("peakCCU", [])]
    return rec


def pull_list(d):
    os.makedirs(d, exist_ok=True)
    after, n, pages = None, 0, 0
    with open(os.path.join(d, "islands.jsonl"), "w", encoding="utf-8") as out:
        while True:
            url = API + "?size=1000" + (("&after=" + urllib.parse.quote(after)) if after else "")
            data = _get(url)
            if not data or not data.get("data"):
                break
            for it in data["data"]:
                it.pop("meta", None)
                out.write(json.dumps(it, ensure_ascii=False) + "\n")
                n += 1
            pages += 1
            after = ((data.get("meta") or {}).get("page") or {}).get("nextCursor")
            if pages % 20 == 0:
                print(pages, "pages", n, "islands", flush=True)
            if not after:
                break
            time.sleep(0.25)
    print("DONE", n, "islands ->", os.path.join(d, "islands.jsonl"))


def pull_metrics(d, workers=8, prev=None, min_up=20):
    codes = list(dict.fromkeys(json.loads(l)["code"] for l in open(os.path.join(d, "islands.jsonl"), encoding="utf-8")))
    path = os.path.join(d, "metrics.jsonl")
    done = set()
    if os.path.exists(path):
        for l in open(path, encoding="utf-8"):
            try:
                done.add(json.loads(l)["code"])
            except Exception:
                pass
    if prev:
        old = load_metrics(prev)
        keep = {c for c, r in old.items() if (summarize(r)["up"] or 0) >= min_up}
        seen = set(json.loads(l)["code"] for l in open(os.path.join(prev, "islands.jsonl"), encoding="utf-8"))
        codes = [c for c in codes if c in keep or c not in seen]
    todo = [c for c in reversed(codes) if c not in done]      # the list is roughly oldest first: newest first here
    print("islands", len(codes), "already", len(done), "to fetch", len(todo), flush=True)
    q = queue.Queue()
    for c in todo:
        q.put(c)
    lock, out = threading.Lock(), open(path, "a", encoding="utf-8")
    stat = {"ok": 0, "err": 0, "r429": 0}
    pause = [0.0]
    url_tail = "/metrics/day?from=" + _from()

    def fetch(code):
        for a in range(6):
            w = pause[0] - time.time()
            if w > 0:
                time.sleep(w)
            try:
                with urllib.request.urlopen(urllib.request.Request(API + "/" + code + url_tail, headers=UA), timeout=30) as r:
                    return json.load(r)
            except urllib.error.HTTPError as e:
                if e.code == 429:                     # rate limit: everybody waits
                    stat["r429"] += 1
                    pause[0] = time.time() + 20 * (a + 1)
                elif e.code == 404:
                    return {"_404": True}
                else:
                    time.sleep(2 * (a + 1))
            except Exception:
                time.sleep(2 * (a + 1))
        return None

    def work():
        while True:
            try:
                code = q.get_nowait()
            except queue.Empty:
                return
            data = fetch(code)
            if data is None:
                rec = {"code": code, "err": 1}
                stat["err"] += 1
            elif data.get("_404"):
                rec = {"code": code, "nf": 1}
                stat["ok"] += 1
            else:
                rec = _compact(code, data)
                stat["ok"] += 1
            with lock:
                out.write(json.dumps(rec, separators=(",", ":")) + "\n")
                n = stat["ok"] + stat["err"]
                if n % 5000 == 0:
                    out.flush()
                    print(time.strftime("%H:%M:%S"), n, "of", len(todo), stat, flush=True)

    ths = [threading.Thread(target=work, daemon=True) for _ in range(workers)]
    [t.start() for t in ths]
    [t.join() for t in ths]
    out.close()
    print("DONE", stat, "(rows with err are retried on the next run)" if stat["err"] else "")


# ---------- reading a snapshot ----------

def load_meta(d):
    m = {}
    for l in open(os.path.join(d, "islands.jsonl"), encoding="utf-8"):
        try:
            r = json.loads(l)
            m[r["code"]] = r
        except Exception:
            pass
    return m


def load_metrics(d):
    m = {}
    p = os.path.join(d, "metrics.jsonl")
    if os.path.exists(p):
        for l in open(p, encoding="utf-8"):
            try:
                r = json.loads(l)
                if "up" in r:
                    m[r["code"]] = r
            except Exception:
                pass
    return m


def _num(v):
    return [x for x in v if isinstance(x, (int, float))]


def _full(rec, key):
    """values of complete days only: the running day (last entry, dated today or the crawl day) is dropped"""
    v = list(rec.get(key) or [])
    ts = rec.get("ts") or []
    last = rec.get("_last_full")
    if ts and len(ts) == len(v):
        cut = last or TODAY
        v = [x for x, t in zip(v, ts) if t < cut]
    return v


def mean(v):
    v = _num(v)
    return sum(v) / len(v) if v else None


def wmean(vals, weights):
    """retention mean weighted by that day's players: a tiny first-day cohort of a new island (often D1 = 100 %)
    no longer inflates the week's value"""
    pairs = [(v, w) for v, w in zip(vals, weights) if isinstance(v, (int, float)) and isinstance(w, (int, float)) and w > 0]
    tw = sum(w for _, w in pairs)
    return sum(v * w for v, w in pairs) / tw if tw else mean(vals)


def summarize(rec):
    up, plays, mins = _full(rec, "up"), _full(rec, "plays"), _full(rec, "min")
    s = {"up": mean(up), "ccu": max(_num(_full(rec, "ccu")) or [0]), "mpp": mean(_full(rec, "mpp")),
         "d1": wmean(_full(rec, "d1"), up), "d7": wmean(_full(rec, "d7"), up), "minutes": mean(mins),
         "days": sum(1 for x in up if isinstance(x, (int, float)) and x > 0)}
    sp, sm, su = sum(_num(plays)), sum(_num(mins)), sum(_num(up))
    s["mplay"] = sm / sp if sp else None
    s["ppl"] = sp / su if su else None
    v = [x if isinstance(x, (int, float)) else 0 for x in up]
    s["first3"], s["last3"] = (sum(v[:3]), sum(v[-3:])) if len(v) >= 6 else (0, 0)
    s["trend"] = s["last3"] / s["first3"] if s["first3"] > 0 else None
    s["last_day"] = v[-1] if v else 0
    s["day1"] = v[0] if len(v) >= 7 else 0
    s["first_day_with_players"] = next((i for i, x in enumerate(v) if x > 0), None)
    return s


def snapshot(d):
    meta, met = load_meta(d), load_metrics(d)
    # the crawl day itself is incomplete: take the newest date seen in the file as "running day"
    newest = max((r["ts"][-1] for r in met.values() if r.get("ts")), default=TODAY)
    rows = []
    for c, r in met.items():
        r["_last_full"] = newest
        s = summarize(r)
        t = meta.get(c, {"code": c})
        s.update(code=c, title=t.get("title") or "?", tags=t.get("tags") or [], creator=t.get("creatorCode") or "",
                 genre=genre_of(t))
        rows.append(s)
    return meta, rows, newest


def f(x, nd=0, pct=False):
    if x is None:
        return "-"
    return f"{x * 100:.0f}" if pct else f"{x:,.{nd}f}"


HEAD = "code | title | genre | up/d | ccu | mpp | m/play | p/pl | D1 | D7 | trend | days | tags"


def line(s):
    return " | ".join([s["code"], s["title"][:54], s["genre"], f(s["up"]), f(s["ccu"]), f(s["mpp"], 1), f(s["mplay"], 1),
                       f(s["ppl"], 2), f(s["d1"], pct=True), f(s["d7"], pct=True), f(s["trend"], 2), str(s["days"]),
                       ",".join(s["tags"])[:48]])


def median(v):
    v = sorted(x for x in v if x is not None)
    if not v:
        return None
    n = len(v)
    return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2


def _opts(args, names):
    o = {}
    for k in names:
        if k in args:
            i = args.index(k)
            o[k] = args[i + 1]
            del args[i:i + 2]
    return o


def platform_trend(rows):
    a = sum(s["first3"] for s in rows)
    b = sum(s["last3"] for s in rows)
    return b / a if a else None


def main():
    a = sys.argv[1:]
    if len(a) < 2:
        print(__doc__)
        return
    cmd, d, args = a[0], a[1], a[2:]
    if cmd == "pull-list":
        return pull_list(d)
    if cmd == "pull-metrics":
        o = _opts(args, ["--workers", "--prev", "--min-up"])
        return pull_metrics(d, int(o.get("--workers", 8)), o.get("--prev"), float(o.get("--min-up", 20)))
    meta, rows, newest = snapshot(d)
    if cmd not in ("island", "find") and "--with-epic" not in args:
        rows = [s for s in rows if s["genre"] != "epic"]    # creator islands only
    note = f"# snapshot {d}: {len(rows):,} of {len(meta):,} islands with metrics, full days before {newest}"
    if cmd == "island":
        print(HEAD)
        by = {s["code"]: s for s in rows}
        for c in args:
            if c in by:
                print(line(by[c]))
                continue
            data = _get(API + "/" + c + "/metrics/day?from=" + _from())
            t = meta.get(c) or _get(API + "/" + c) or {"code": c}
            if not data or data.get("_404"):
                print(c, "| no data")
                continue
            s = summarize(_compact(c, data))
            s.update(code=c, title=t.get("title") or "?", tags=t.get("tags") or [], genre=genre_of(t))
            print(line(s), "| (live)")
    elif cmd in ("top", "find"):
        o = _opts(args, ["--sort", "--class", "--tag", "--min-up"])
        rx = re.compile(args[0], re.I) if cmd == "find" else None
        n = int(args[1]) if cmd == "find" and len(args) > 1 else int(args[0]) if cmd == "top" and args else 50
        sel = []
        for s in rows:
            if rx and not rx.search(s["title"] + " || " + ",".join(s["tags"])):
                continue
            if "--class" in o and s["genre"] != o["--class"]:
                continue
            if "--tag" in o and o["--tag"].lower() not in [t.lower() for t in s["tags"]]:
                continue
            if (s["up"] or 0) < float(o.get("--min-up", 0)):
                continue
            sel.append(s)
        key = o.get("--sort", "up")
        sel.sort(key=lambda s: -(s.get(key) or 0))
        print(note + f"; {len(sel):,} match")
        print(HEAD)
        for s in sel[:n]:
            print(line(s))
    elif cmd == "summary":
        act = [s for s in rows if (s["up"] or 0) > 0]
        tot = sum(s["minutes"] or 0 for s in act)
        act.sort(key=lambda s: -(s["minutes"] or 0))
        print(note)
        for lim in (1, 100, 1000, 10000):
            print(f"islands with >= {lim:>6,} players per day: {sum(1 for s in act if s['up'] >= lim):>7,}")
        for k in (10, 100, 1000):
            print(f"share of all play time in the top {k:>5}: {sum(s['minutes'] or 0 for s in act[:k]) / tot:6.1%}")
        print(f"platform trend (last 3 full days / first 3): {f(platform_trend(act), 2)}")
    elif cmd == "genres":
        o = _opts(args, ["--min-up"])
        mu = float(o.get("--min-up", 1000))
        act = [s for s in rows if (s["up"] or 0) >= mu]
        tot = sum(s["minutes"] or 0 for s in act)
        g = {}
        for s in act:
            g.setdefault(s["genre"], []).append(s)
        print(note + f"; islands with >= {mu:,.0f} players per day: {len(act):,}")
        print("genre | islands | share of play time | median mpp | median m/play | median p/pl | median D1 | median D7 | "
              "D1>=30 share | top 3")
        for name, v in sorted(g.items(), key=lambda kv: -sum(s["minutes"] or 0 for s in kv[1])):
            v.sort(key=lambda s: -(s["up"] or 0))
            good = sum(1 for s in v if (s["d1"] or 0) >= 0.30) / len(v)
            print(" | ".join([name, str(len(v)), f"{sum(s['minutes'] or 0 for s in v) / tot:.1%}",
                              f(median([s["mpp"] for s in v]), 1), f(median([s["mplay"] for s in v]), 1),
                              f(median([s["ppl"] for s in v]), 2), f(median([s["d1"] for s in v]), pct=True),
                              f(median([s["d7"] for s in v]), pct=True), f"{good:.0%}",
                              "; ".join(s["title"][:28] for s in v[:3])]))
    elif cmd == "risers":
        o = _opts(args, ["--min-up"])
        mu = float(o.get("--min-up", 3000))
        n = int(args[0]) if args else 40
        pt = platform_trend([s for s in rows if (s["up"] or 0) > 0]) or 1.0
        # "new" = (almost) nobody on the first full day of the window; "established" = at least 500 players that day
        new = [s for s in rows if s["day1"] < 100 and s["last_day"] >= mu]
        new.sort(key=lambda s: -s["last_day"])
        grow = [s for s in rows if s["day1"] >= 500 and (s["up"] or 0) >= mu and s["trend"] and s["trend"] / pt >= 1.4]
        grow.sort(key=lambda s: -(s["trend"] or 0))
        print(note + f"; platform trend {pt:.2f}")
        print("## new in the window (under 100 players on its first day), by players on the last full day")
        print("players last day | " + HEAD)
        for s in new[:n]:
            print(f(s["last_day"]), "|", line(s))
        print("## established (500+ players on the first day) and growing at least 1.4x faster than the platform")
        print("trend / platform | " + HEAD)
        for s in grow[:n]:
            print(f(s["trend"] / pt, 2), "|", line(s))
    elif cmd == "graveyard":
        o = _opts(args, ["--min-up", "--max-d1"])
        mu, md = float(o.get("--min-up", 5000)), float(o.get("--max-d1", 12)) / 100
        n = int(args[0]) if args else 60
        sel = [s for s in rows if (s["up"] or 0) >= mu and s["d1"] is not None and s["d1"] <= md]
        sel.sort(key=lambda s: -(s["up"] or 0))
        print(note + f"; {len(sel)} islands with >= {mu:,.0f} players per day and D1 <= {md:.0%}")
        print(HEAD)
        for s in sel[:n]:
            print(line(s))
    elif cmd == "words":
        print(note)
        print("word | islands listed | with >= 100 players/d | with >= 1,000 | median D1 of those >= 1,000 | best island (players/d, D1)")
        for w in args:
            rx = re.compile(w, re.I)
            listed = sum(1 for t in meta.values() if rx.search(t.get("title") or ""))
            hit = [s for s in rows if rx.search(s["title"])]
            big = [s for s in hit if (s["up"] or 0) >= 1000]
            best = max(hit, key=lambda s: s["up"] or 0, default=None)
            print(" | ".join([w, f"{listed:,}", str(sum(1 for s in hit if (s['up'] or 0) >= 100)), str(len(big)),
                              f(median([s["d1"] for s in big]), pct=True),
                              f"{best['title'][:40]} ({f(best['up'])}, {f(best['d1'], pct=True)})" if best else "-"]))
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
