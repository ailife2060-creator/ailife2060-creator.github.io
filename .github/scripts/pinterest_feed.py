"""네 채널(홈페이지·티스토리·브런치·유튜브)의 새 글을 모아 핀터레스트용 목록(pin/feed.xml)을 만듦.
- 채널마다 하루 1편까지만 추가(한꺼번에 많이 올라가는 것을 막음)
- 첫 실행 때는 채널별 최신 1편만 담고, 그 이전 글은 올리지 않음
- 글마다 안내 페이지(pin/p/이름/)와 세로 카드 이미지(card.jpg)를 만듦
- 한 채널을 읽지 못해도 나머지는 계속 진행. 외부 패키지 없음
"""
import datetime as dt, email.utils as eu, html, json, os, pathlib, re, subprocess, tempfile, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
PIN, STATE = ROOT / "pin", ROOT / "pin" / "items.json"
SITE = "https://aiwithkorea.com"
CHANNELS = {
    "home":    ("홈페이지", "aiwithkorea.com", SITE + "/", "홈페이지에서 읽기"),
    "tistory": ("티스토리", "record17373.tistory.com", "https://record17373.tistory.com/", "티스토리에서 읽기"),
    "brunch":  ("브런치", "brunch.co.kr/@a2424c82fc944a6", "https://brunch.co.kr/@a2424c82fc944a6", "브런치에서 읽기"),
    "youtube": ("유튜브", "youtube.com/@davidhan-n4l/shorts", "https://www.youtube.com/@davidhan-n4l/shorts", "유튜브에서 보기"),
}
SKIP_HOME = {"/", "/en/", "/privacy.html"}
KEEP_IN_FEED = 30
esc = lambda s: html.escape(s, quote=True)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (aiwithkorea feed)"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")


def text(s, n=None):
    s = html.unescape(html.unescape(s or "")).replace("<![CDATA[", "").replace("]]>", "")
    s = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s).replace("\u00a0", " ")).strip()
    return s if not n or len(s) <= n else s[: n - 1].rstrip() + "…"


def pick(pat, s):
    m = re.search(pat, s, re.S)
    return m.group(1) if m else ""


def rss_items(xml):
    for it in re.findall(r"<item>(.*?)</item>", xml, re.S):
        yield (text(pick(r"<title>(.*?)</title>", it)), pick(r"<link>(.*?)</link>", it).strip(),
               text(pick(r"<description>(.*?)</description>", it), 150),
               eu.parsedate_to_datetime(pick(r"<pubDate>(.*?)</pubDate>", it)).astimezone(dt.timezone.utc))


def tistory():
    for t, u, d, w in rss_items(get("https://record17373.tistory.com/rss")):
        m = re.fullmatch(r"https://record17373\.tistory\.com/(\d+)", u)
        if m:
            yield dict(slug="t" + m[1], title=t, url=u, desc=d, date=w)


def brunch():
    for t, u, d, w in rss_items(get("https://brunch.co.kr/rss/@@bMRO")):
        m = re.fullmatch(r"https://brunch\.co\.kr/@@bMRO/(\d+)", u)
        if m:
            yield dict(slug="b" + m[1], title=t, url=f"https://brunch.co.kr/@a2424c82fc944a6/{m[1]}", desc=d, date=w)


def youtube():  # 매일 갱신되는 '오늘의 영상' 자료를 그대로 사용
    for v in json.loads((ROOT / "data/today-video.json").read_text("utf-8"))["recent"]:
        if re.fullmatch(r"[A-Za-z0-9_-]{11}", v["id"]):
            yield dict(slug="y-" + v["id"], title=text(v["title"].replace("#Shorts", "")), desc="1분 안에 보는 직장인 AI 실무 영상입니다.",
                       url="https://www.youtube.com/shorts/" + v["id"], date=dt.datetime.fromisoformat(v["published"]))


def home():  # 사이트맵에 새로 추가된 글
    for block in re.findall(r"<url>(.*?)</url>", (ROOT / "sitemap.xml").read_text("utf-8"), re.S):
        url = pick(r"<loc>(.*?)</loc>", block).strip()
        path = url.removeprefix(SITE)
        f = ROOT / path.lstrip("/")
        if path in SKIP_HOME or not re.fullmatch(r"/[a-z0-9-]+\.html", path) or not f.is_file():
            continue
        s = f.read_text("utf-8")
        day = pick(r"<lastmod>(\d{4}-\d\d-\d\d)", block) or "2026-12-29"
        head = text(pick(r"<title>(.*?)</title>", s)).removesuffix(" | Plain Ops")
        desc = text(pick(r'<meta name="description" content="([^"]*)"', s), 150)
        yield dict(slug="h-" + f.stem, title=f"{head} | {desc}" if len(head) < 12 else head, url=url, desc=desc,
                   date=dt.datetime.fromisoformat(day + "T00:00:00+00:00"))


FONT = "'Noto Sans CJK KR','Noto Sans KR',sans-serif"


def card(item, out):
    name, addr = CHANNELS[item["channel"]][:2]
    head, _, sub = item["title"].partition(" | ")
    if not sub:
        head, _, sub = item["title"].partition(" - ")
    size = 104 if len(head) <= 22 else 88 if len(head) <= 34 else 74
    page = f"""<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0}}body{{width:1000px;height:1500px;background:#0b142e;color:#fff;font-family:{FONT};padding:84px 72px;display:flex;flex-direction:column;word-break:keep-all;overflow-wrap:anywhere}}
.top{{display:flex;justify-content:space-between;align-items:center;font-size:32px;font-weight:700}}.top b{{background:#ff6b2c;color:#0b142e;padding:12px 26px;border-radius:99px;font-weight:900}}.top span{{color:#b9c4e6}}
h1{{font-size:{size}px;line-height:1.26;font-weight:900;letter-spacing:-.03em;margin:auto 0 0;text-wrap:balance}}p{{font-size:42px;line-height:1.5;color:#ffa06f;font-weight:700;margin:40px 0 auto;text-wrap:balance}}
.foot{{border-top:3px solid #33416f;padding-top:36px;font-size:34px;line-height:1.55;font-weight:700}}.foot span{{display:block;color:#b9c4e6;font-weight:400}}</style>
<div class="top"><b>{esc(name)} 새 글</b><span>Plain Ops</span></div><h1>{esc(head)}</h1><p>{esc(sub)}</p>
<div class="foot">직장인 AI 실무 노트<span>{esc(addr)}</span></div>"""
    chrome = next(c for c in ("google-chrome", "chromium", "chromium-browser") if subprocess.run(["which", c], capture_output=True).returncode == 0)
    with tempfile.TemporaryDirectory() as td:
        src, png = pathlib.Path(td, "c.html"), pathlib.Path(td, "c.png")
        src.write_text(page, "utf-8")
        subprocess.run([chrome, "--headless=new", "--no-sandbox", "--hide-scrollbars", "--window-size=1000,1500",
                        f"--user-data-dir={td}/u", f"--screenshot={png}", src.as_uri()], check=True, capture_output=True, timeout=90)
        out.write_bytes(png.read_bytes())


def landing(item):
    name, _, _, cta = CHANNELS[item["channel"]]
    links = "".join(f'<li><a href="{esc(u)}"><b>{esc(n)}</b> {esc(a)}</a></li>' for n, a, u, _ in CHANNELS.values())
    base = f"{SITE}/pin/p/{item['slug']}/"
    return f"""<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow"><title>{esc(item['title'])}</title>
<meta name="description" content="{esc(item['desc'])}"><link rel="canonical" href="{esc(item['url'])}">
<meta property="og:type" content="article"><meta property="og:title" content="{esc(item['title'])}"><meta property="og:description" content="{esc(item['desc'])}">
<meta property="og:url" content="{base}"><meta property="og:image" content="{base}card.png">
<style>*{{box-sizing:border-box}}body{{margin:0;background:#0b142e;color:#fff;font:18px/1.7 'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif;word-break:keep-all;overflow-wrap:anywhere}}
main{{max-width:640px;margin:auto;padding:48px 20px}}small{{color:#ffa06f;font-weight:700}}h1{{font-size:30px;line-height:1.4;margin:12px 0 20px}}p{{color:#d5dcf2}}
.go{{display:block;background:#ff6b2c;color:#0b142e;text-align:center;font-weight:800;font-size:20px;padding:16px;border-radius:12px;text-decoration:none;margin:32px 0}}
ul{{list-style:none;padding:24px 0 0;border-top:1px solid #33416f}}li a{{display:block;padding:8px 0;color:#d5dcf2}}li b{{display:inline-block;width:5em}}</style></head>
<body><main><small>Plain Ops · {esc(name)} 새 글</small><h1>{esc(item['title'])}</h1><p>{esc(item['desc'])}</p>
<a class="go" href="{esc(item['url'])}">{esc(cta)}</a><ul>{links}</ul></main></body></html>
"""


def main():
    state = json.loads(STATE.read_text("utf-8")) if STATE.exists() else {"since": {}, "skip": [], "items": []}
    known = {i["slug"]: i for i in state["items"]}
    now = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)
    for ch, src in dict(home=home, tistory=tistory, brunch=brunch, youtube=youtube).items():
        try:
            posts = sorted(src(), key=lambda p: (p["date"], p["slug"]))
        except Exception as e:
            print(f"::warning::{ch} 읽기 실패: {e}")
            continue
        if not posts:
            continue
        for p in posts:  # 원래 글의 제목·소개가 바뀌면 안내 페이지도 갱신
            if p["slug"] in known:
                known[p["slug"]].update(title=p["title"], desc=p["desc"], url=p["url"])
        if ch not in state["since"]:
            state["since"][ch] = posts[-1]["date"].isoformat()
            new = posts[-1:]
            state["skip"] += [p["slug"] for p in posts[:-1]]  # 연결 이전 글은 올리지 않음
        else:
            since = dt.datetime.fromisoformat(state["since"][ch])
            new = [p for p in posts if p["slug"] not in known and p["slug"] not in state["skip"] and p["date"] >= since][:1]
        for p in new:
            p = {**p, "channel": ch, "date": p["date"].isoformat(), "added": now.isoformat()}
            state["items"].insert(0, p)
            print("추가:", ch, p["title"])

    feed = []
    for it in state["items"]:
        d = PIN / "p" / it["slug"]
        d.mkdir(parents=True, exist_ok=True)
        if not (d / "card.png").exists():
            card(it, d / "card.png")
        (d / "index.html").write_text(landing(it), "utf-8")
    lines = "\n".join(f"{n}{'' if len(n) > 3 else '　'} | {a}" for n, a, _, _ in (CHANNELS[k] for k in ("home", "tistory", "brunch", "youtube")))
    for it in state["items"][:KEEP_IN_FEED]:
        base = f"{SITE}/pin/p/{it['slug']}/"
        img = base + "card.png"
        size = (PIN / "p" / it["slug"] / "card.png").stat().st_size
        feed.append(f"""<item><title>{esc(text(it['title'], 100))}</title><link>{base}</link><guid isPermaLink="true">{base}</guid>
<description>{esc(it['desc'] + chr(10) + chr(10) + lines)}</description><pubDate>{eu.format_datetime(dt.datetime.fromisoformat(it['added']))}</pubDate>
<enclosure url="{img}" length="{size}" type="image/png"/><media:content url="{img}" medium="image" type="image/png" width="1000" height="1500"/></item>""")
    (PIN / "feed.xml").write_text(f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Plain Ops 새 글</title><link>{SITE}/</link><atom:link href="{SITE}/pin/feed.xml" rel="self" type="application/rss+xml"/>
<description>홈페이지·티스토리·브런치·유튜브의 새 글 모음</description><language>ko</language>
{chr(10).join(feed)}
</channel></rss>
""", "utf-8")
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=1) + "\n", "utf-8")


if __name__ == "__main__":
    main()
