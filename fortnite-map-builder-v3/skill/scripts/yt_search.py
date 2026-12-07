"""YouTube search without a browser or API key: prints id | views | age | length | channel | title.

    python -I yt_search.py "pillars fortnite gameplay" --n 12 --date month --sort views
    python -I yt_search.py "fortnite asmr parkour" --shorts --date week

--date hour|today|week|month|year   upload date filter
--sort relevance|date|views|rating
--shorts                            Shorts only
--json                              one JSON object per line instead of the table
Reads the public results page (ytInitialData). No login, no cookies kept. Standard library only.
"""
import argparse, base64, json, re, sys, urllib.parse, urllib.request

DATE = {"hour": 1, "today": 2, "week": 3, "month": 4, "year": 5}
SORT = {"relevance": 0, "rating": 1, "date": 2, "views": 3}


def sp_param(sort, date, shorts):
    inner = b""
    if date:
        inner += bytes([0x08, DATE[date]])
    if shorts:
        inner += bytes([0x10, 9])
    raw = b""
    if sort and SORT[sort]:
        raw += bytes([0x08, SORT[sort]])
    if inner:
        raw += bytes([0x12, len(inner)]) + inner
    return base64.urlsafe_b64encode(raw).decode() if raw else ""


def fetch(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        "Cookie": "SOCS=CAI; PREF=hl=en&gl=US",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def text_of(node):
    if not isinstance(node, dict):
        return ""
    if "simpleText" in node:
        return node["simpleText"]
    if "content" in node and isinstance(node["content"], str):
        return node["content"]
    return "".join(x.get("text", "") for x in node.get("runs", []))


def walk(node, out):
    if isinstance(node, dict):
        v = node.get("videoRenderer")
        if isinstance(v, dict) and v.get("videoId"):
            out.append({
                "id": v["videoId"], "title": text_of(v.get("title", {})),
                "views": text_of(v.get("viewCountText", {})), "age": text_of(v.get("publishedTimeText", {})),
                "length": text_of(v.get("lengthText", {})), "channel": text_of(v.get("ownerText", {})), "kind": "video"})
        s = node.get("shortsLockupViewModel")
        if isinstance(s, dict):
            vid = ""
            try:
                vid = s["onTap"]["innertubeCommand"]["reelWatchEndpoint"]["videoId"]
            except Exception:
                m = re.search(r"shorts-shelf-item-([\w-]{11})", s.get("entityId", ""))
                vid = m.group(1) if m else ""
            om = s.get("overlayMetadata", {})
            if vid:
                out.append({"id": vid, "title": text_of(om.get("primaryText", {})),
                            "views": text_of(om.get("secondaryText", {})), "age": "", "length": "short",
                            "channel": "", "kind": "short"})
        r = node.get("reelItemRenderer")
        if isinstance(r, dict) and r.get("videoId"):
            out.append({"id": r["videoId"], "title": text_of(r.get("headline", {})),
                        "views": text_of(r.get("viewCountText", {})), "age": "", "length": "short",
                        "channel": "", "kind": "short"})
        for x in node.values():
            walk(x, out)
    elif isinstance(node, list):
        for x in node:
            walk(x, out)


def search(query, n=12, sort="relevance", date=None, shorts=False):
    url = "https://www.youtube.com/results?hl=en&gl=US&search_query=" + urllib.parse.quote_plus(query)
    sp = sp_param(sort, date, shorts)
    if sp:
        url += "&sp=" + urllib.parse.quote(sp)
    html = fetch(url)
    m = re.search(r"var ytInitialData\s*=\s*(\{.*?\});\s*</script>", html, re.S)
    if not m:
        raise SystemExit("no ytInitialData in the page (consent wall or layout change); first 300 chars: " + html[:300])
    out, seen, res = [], set(), []
    walk(json.loads(m.group(1)), out)
    for v in out:
        if v["id"] not in seen:
            seen.add(v["id"])
            res.append(v)
    return res[:n]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("--n", type=int, default=12)
    ap.add_argument("--sort", choices=list(SORT), default="relevance")
    ap.add_argument("--date", choices=list(DATE))
    ap.add_argument("--shorts", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    for v in search(a.query, a.n, a.sort, a.date, a.shorts):
        if a.json:
            print(json.dumps(v, ensure_ascii=False))
        else:
            print(" | ".join([v["id"], v["views"] or "-", v["age"] or "-", v["length"] or "-", v["channel"] or "-", v["title"]]))


if __name__ == "__main__":
    main()
