/* aiwithkorea.com 최상단 「오늘의 영상」 — 매일 오전 6시(KST) 교체
   index.html <head> 안에 <script src="today-video.js" defer></script> 한 줄로 연결 */
(function () {
  if (document.getElementById("today-video")) return;
  var css = ".tv{--tv-bg:#0b1020;--tv-ink:#f4f1ea;--tv-sub:#a9b0c3;--tv-accent:#ff6a2b;--tv-line:rgba(255,255,255,.12);\n      background:radial-gradient(120% 80% at 80% 0%,rgba(255,106,43,.18),transparent 60%),var(--tv-bg);\n      color:var(--tv-ink);padding:88px 20px 40px;font-family:inherit}\n    .tv__wrap{max-width:1080px;margin:0 auto;display:grid;grid-template-columns:1fr minmax(260px,360px);gap:40px;align-items:center}\n    .tv__label{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;letter-spacing:.02em;\n      border:1px solid var(--tv-line);border-radius:999px;padding:6px 12px;color:var(--tv-sub)}\n    .tv__dot{width:8px;height:8px;border-radius:50%;background:var(--tv-accent);box-shadow:0 0 0 4px rgba(255,106,43,.2)}\n    .tv__title{font-size:clamp(24px,3.4vw,38px);line-height:1.3;font-weight:800;margin:16px 0 10px;word-break:keep-all}\n    .tv__desc{color:var(--tv-sub);font-size:15px;line-height:1.7;margin:0 0 20px;word-break:keep-all}\n    .tv__meta{font-size:13px;color:var(--tv-sub);margin:0 0 22px}\n    .tv__meta b{color:var(--tv-ink);font-weight:600}\n    .tv__btns{display:flex;flex-wrap:wrap;gap:10px}\n    .tv__btn{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:999px;font-weight:700;font-size:14px;text-decoration:none}\n    .tv__btn--main{background:var(--tv-accent);color:#fff}\n    .tv__btn--ghost{border:1px solid var(--tv-line);color:var(--tv-ink)}\n    .tv__player{position:relative;aspect-ratio:9/16;max-height:72vh;width:100%;margin-left:auto;border-radius:20px;overflow:hidden;\n      background:#000;border:1px solid var(--tv-line);box-shadow:0 30px 60px rgba(0,0,0,.45)}\n    .tv__player iframe,.tv__poster{position:absolute;inset:0;width:100%;height:100%;border:0}\n    .tv__poster{cursor:pointer;padding:0;background:#000 center/cover no-repeat}\n    .tv__play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:72px;height:72px;border-radius:50%;\n      background:rgba(255,106,43,.92);display:grid;place-items:center;transition:transform .15s}\n    .tv__poster:hover .tv__play,.tv__poster:focus-visible .tv__play{transform:translate(-50%,-50%) scale(1.06)}\n    .tv__play::after{content:\"\";margin-left:5px;border-style:solid;border-width:13px 0 13px 21px;border-color:transparent transparent transparent #fff}\n    @media (max-width:760px){\n      .tv{padding:76px 16px 32px}\n      .tv__wrap{grid-template-columns:1fr;gap:22px}\n      .tv__player{order:-1;max-width:340px;margin:0 auto}\n    }\n    @media (prefers-reduced-motion:reduce){.tv__play{transition:none}}";
  var html = "<div class=\"tv__wrap\">\n    <div class=\"tv__text\">\n      <span class=\"tv__label\"><span class=\"tv__dot\"></span>오늘의 영상 · 매일 오전 6시 교체</span>\n      <h2 class=\"tv__title\" id=\"tv-title\">오늘의 1분 질문 영상</h2>\n      <p class=\"tv__desc\" id=\"tv-desc\">브런치 글의 핵심 문장을 매일 짧은 영상으로 전합니다.</p>\n      <p class=\"tv__meta\" id=\"tv-meta\"></p>\n      <div class=\"tv__btns\">\n        <a class=\"tv__btn tv__btn--main\" id=\"tv-yt\" href=\"https://www.youtube.com/@davidhan-n4l/shorts\" target=\"_blank\" rel=\"noopener\">YouTube에서 보기</a>\n        <a class=\"tv__btn tv__btn--ghost\" href=\"#shorts\">지난 영상 목록</a>\n      </div>\n    </div>\n    <div class=\"tv__player\" id=\"tv-player\">\n      <button class=\"tv__poster\" id=\"tv-poster\" type=\"button\" aria-label=\"오늘의 영상 재생\"><span class=\"tv__play\"></span></button>\n    </div>\n  </div>";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var sec = document.createElement("section");
  sec.id = "today-video"; sec.className = "tv"; sec.setAttribute("aria-labelledby", "tv-title");
  sec.innerHTML = html;
  var nav = document.querySelector("body > nav");
  if (nav && nav.nextSibling) nav.parentNode.insertBefore(sec, nav.nextSibling);
  else document.body.insertBefore(sec, document.body.firstChild);

    var CHANNEL = "UC0Xn4uMux_vnHhVaCkKnYBQ";
    var UPLOADS = "UU" + CHANNEL.slice(2);           // 채널 업로드 재생목록
    var SWAP_HOUR = 6, KST = 9 * 3600 * 1000, DAY = 86400000;
    var $ = function (id) { return document.getElementById(id); };

    // 가장 최근 오전 6시(KST) — 방문자 기기 시간대와 무관하게 한국 시간 기준
    function lastSwap(now) {
      var k = new Date(now + KST);
      var t = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate(), SWAP_HOUR) - KST;
      return now < t ? t - DAY : t;
    }
    function pick(list) {
      var cut = lastSwap(Date.now());
      list = (list || []).filter(function (v) { return /^[A-Za-z0-9_-]{11}$/.test(v.id); })
        .sort(function (a, b) { return new Date(b.published) - new Date(a.published); });
      for (var i = 0; i < list.length; i++) if (new Date(list[i].published).getTime() <= cut) return list[i];
      return list[list.length - 1] || null;
    }
    function fmt(d) {
      return new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" }).format(d);
    }
    function mount(src) {
      $("tv-player").innerHTML = '<iframe src="' + src + '" title="오늘의 영상" ' +
        'allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
    }
    function show(v) {
      var next = lastSwap(Date.now()) + DAY;
      $("tv-meta").innerHTML = "<b>" + fmt(new Date(lastSwap(Date.now()))) + "</b> 영상 · 다음 교체 " + fmt(new Date(next)) + " 오전 6시";
      if (!v) {                                     // 데이터 없음 → 업로드 목록 최신순
        $("tv-poster").onclick = function () { mount("https://www.youtube-nocookie.com/embed/videoseries?list=" + UPLOADS + "&autoplay=1&rel=0"); };
        return;
      }
      $("tv-title").textContent = v.title || "오늘의 1분 질문 영상";
      if (v.description) $("tv-desc").textContent = v.description;
      $("tv-yt").href = "https://www.youtube.com/shorts/" + v.id;
      $("tv-poster").style.backgroundImage = "url(https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg)";
      $("tv-poster").onclick = function () { mount("https://www.youtube-nocookie.com/embed/" + v.id + "?autoplay=1&rel=0&playsinline=1"); };
    }

    fetch("data/today-video.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var v = pick((d.recent || []).concat(d.today ? [d.today] : []));
        if (v && d.today && d.today.id === v.id) v.description = d.today.description;
        show(v);
      })
      .catch(function () { show(null); });
  })();
