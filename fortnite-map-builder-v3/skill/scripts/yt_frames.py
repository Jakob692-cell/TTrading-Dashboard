"""Reference frames of a YouTube video without a browser: preview frames + storyboard sheets + meta.

    python -I yt_frames.py <videoId> <outdir>            # thumb + 3 auto frames (up to 1280x720) + meta.json
    python -I yt_frames.py <videoId> <outdir> --sb 6     # plus 6 storyboard sheets spread over the video
    python -I yt_frames.py <videoId> <outdir> --sb 0     # plus ALL storyboard sheets

Files written into <outdir>: <id>_thumb.jpg (the creator's thumbnail), <id>_f1.jpg .. _f3.jpg (frames at
about 25 / 50 / 75 % of the video), <id>_sb<level>_<nn>.jpg (contact sheets, each tile = one moment; tile
size and seconds per tile are in meta), <id>_meta.json (title, channel, views, length, publish date,
description, storyboard layout). Use the Read tool on the JPEGs to look at them.
Standard library only; public image CDN and the public watch page, no login.
"""
import argparse, json, os, re, sys, urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"


def get(url, binary=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9",
                                               "Cookie": "SOCS=CAI; PREF=hl=en&gl=US"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    return data if binary else data.decode("utf-8", "replace")


def save_first(urls, path, min_bytes=1500):
    for u in urls:
        try:
            data = get(u, True)
        except Exception:
            continue
        if len(data) >= min_bytes:
            with open(path, "wb") as f:
                f.write(data)
            return u
    return None


def player_response(html):
    m = re.search(r"ytInitialPlayerResponse\s*=\s*(\{.*?\});\s*(?:var |</script>)", html, re.S)
    if not m:
        return {}
    try:
        return json.loads(m.group(1))
    except Exception:
        return {}


def storyboard_levels(pr):
    spec = (((pr.get("storyboards") or {}).get("playerStoryboardSpecRenderer") or {}).get("spec")) or ""
    if not spec:
        return []
    parts = spec.split("|")
    tmpl, levels = parts[0], []
    for i, p in enumerate(parts[1:]):
        f = p.split("#")
        if len(f) < 8:
            continue
        w, h, count, cols, rows, interval, name, sigh = f[:8]
        levels.append({"level": i, "w": int(w), "h": int(h), "count": int(count), "cols": int(cols),
                       "rows": int(rows), "interval_ms": int(interval), "name": name, "sigh": sigh, "tmpl": tmpl})
    return levels


def sheet_url(lv, idx):
    u = lv["tmpl"].replace("$L", str(lv["level"])).replace("$N", lv["name"].replace("$M", str(idx)))
    return u + ("&" if "?" in u else "?") + "sigh=" + lv["sigh"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("outdir")
    ap.add_argument("--sb", type=int, default=-1, help="storyboard sheets: N spread over the video, 0 = all, omit = none")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    vid = re.sub(r".*(?:v=|youtu\.be/|shorts/)", "", a.video)[:11]
    os.makedirs(a.outdir, exist_ok=True)
    base = "https://i.ytimg.com/vi/%s/" % vid
    got = []
    t = save_first([base + "maxresdefault.jpg", base + "sddefault.jpg", base + "hqdefault.jpg"],
                   os.path.join(a.outdir, vid + "_thumb.jpg"))
    if t:
        got.append(vid + "_thumb.jpg")
    for k in (1, 2, 3):
        u = save_first([base + "maxres%d.jpg" % k, base + "sd%d.jpg" % k, base + "hq%d.jpg" % k],
                       os.path.join(a.outdir, "%s_f%d.jpg" % (vid, k)))
        if u:
            got.append("%s_f%d.jpg (%s)" % (vid, k, u.rsplit("/", 1)[1]))
    meta = {"id": vid}
    try:
        pr = player_response(get("https://www.youtube.com/watch?v=%s&hl=en&gl=US" % vid))
    except Exception as e:
        pr = {}
        meta["error"] = str(e)
    vd = pr.get("videoDetails") or {}
    mf = ((pr.get("microformat") or {}).get("playerMicroformatRenderer")) or {}
    meta.update({"title": vd.get("title"), "channel": vd.get("author"), "views": vd.get("viewCount"),
                 "length_s": vd.get("lengthSeconds"), "published": mf.get("publishDate"),
                 "description": (vd.get("shortDescription") or "")[:1500]})
    if a.sb >= 0:
        levels = storyboard_levels(pr)
        if levels:
            lv = max(levels, key=lambda x: x["w"])
            per = lv["cols"] * lv["rows"]
            sheets = (lv["count"] + per - 1) // per
            idxs = list(range(sheets)) if a.sb == 0 or a.sb >= sheets else sorted(
                {round(i * (sheets - 1) / max(1, a.sb - 1)) for i in range(a.sb)})
            meta["storyboard"] = {"tile_w": lv["w"], "tile_h": lv["h"], "cols": lv["cols"], "rows": lv["rows"],
                                  "seconds_per_tile": lv["interval_ms"] / 1000.0, "sheets_total": sheets, "saved": []}
            for i in idxs:
                name = "%s_sb%d_%02d.jpg" % (vid, lv["level"], i)
                if save_first([sheet_url(lv, i)], os.path.join(a.outdir, name), 500):
                    meta["storyboard"]["saved"].append({"file": name, "starts_at_s": i * per * lv["interval_ms"] / 1000.0})
                    got.append(name)
        else:
            meta["storyboard"] = None
    with open(os.path.join(a.outdir, vid + "_meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    print("%s | %s | %s views | %ss | %s" % (vid, meta.get("title"), meta.get("views"), meta.get("length_s"), meta.get("published")))
    print("saved: " + ", ".join(got))
    if meta.get("storyboard"):
        sb = meta["storyboard"]
        print("storyboard: %dx%d tiles of %dx%d px, %.1f s per tile, %d of %d sheets" % (
            sb["cols"], sb["rows"], sb["tile_w"], sb["tile_h"], sb["seconds_per_tile"], len(sb["saved"]), sb["sheets_total"]))


if __name__ == "__main__":
    main()
