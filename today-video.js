/* aiwithkorea.com 「오늘의 쇼츠」 — 매일 오전 6시(KST) 자동 교체
   - data/today-video.json(GitHub Actions가 매일 05:30·06:05 갱신)을 읽어
     기존 #shorts 영역의 플레이어·제목·최근 목록을 오늘 기준으로 다시 채움
   - 데이터 읽기 실패 시 페이지에 적힌 기존 내용 그대로 유지 */
(function () {
  var SWAP_HOUR = 6, KST = 9 * 3600 * 1000, DAY = 86400000;
  var DEFAULT_DESC = "브런치 글의 핵심 문장을 매일 짧은 영상으로 전합니다.";
  var MAX_LIST = 6;
  // 직접 정리해 둔 영상 설명·요점(있으면 우선 사용)
  var NOTES = {
    "0-wQ24zRG4E": { desc: "빠진 건 문장이 아니라 상대의 상황입니다. 보내기 전에 상대가 처한 자리를 한 번 떠올려 보세요.",
      points: ["상대는 지금 어떤 상황인가요?", "이 메일로 무엇을 얻으려 하나요?", "읽는 사람이 바로 답할 수 있나요?"] },
    "A2xg4_YeOFw": { desc: "AI에게 보고서를 맡기기 전에 3가지를 먼저 정합니다. 무엇을 정할지, 기한, 누가 결정할지 — 답보다 문제 정의가 먼저입니다.",
      points: ["무엇을 정해야 하나요?", "기한은 언제인가요?", "누가 결정하나요?"] },
    "NO8a1_UnR78": { desc: "연재 「AI에게 답을 묻기 전에, 문제를 다시 보라」 — 답보다 문제가 먼저입니다.", points: [] }
  };
  var $ = function (id) { return document.getElementById(id); };
  var player = $("shortsPlayer"), list = $("shortsList");
  if (!player || !list) return;

  function lastSwap(now) {
    var k = new Date(now + KST);
    var t = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate(), SWAP_HOUR) - KST;
    return now < t ? t - DAY : t;
  }
  function kdate(ms, opt) {
    return new Intl.DateTimeFormat("ko-KR", Object.assign({ timeZone: "Asia/Seoul" }, opt)).format(new Date(ms));
  }
  function validId(id) { return /^[A-Za-z0-9_-]{11}$/.test(id || ""); }
  function cleanDesc(s) {
    s = (s || "").trim();
    if (!s || /^(https?:\/\/\S+\s*)+$/.test(s)) return "";   // 주소만 있는 설명은 쓰지 않음
    return s.length > 140 ? s.slice(0, 138) + "…" : s;
  }
  // 한글 제목 쇼츠만 노출(2026-12-22). 이어보기도 채널 전체 목록 대신 한글 쇼츠끼리만 연결
  function isKorean(v) { return /[가-힣]/.test(v.title || ""); }
  var queue = [];
  function src(id, autoplay) {
    var next = queue.filter(function (q) { return q !== id; }).join(",");
    return "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&playsinline=1" + (next ? "&playlist=" + next : "") + (autoplay ? "&autoplay=1" : "");
  }

  function render(items, swapMs) {
    queue = items.map(function (v) { return v.id; });
    function show(i, autoplay) {
      var v = items[i]; if (!v) return;
      var n = NOTES[v.id] || {};
      var s = src(v.id, autoplay);
      if (autoplay || player.src !== s) player.src = s;
      player.title = v.title + " — David Han YouTube Shorts";
      $("shortsTitle").textContent = v.title;
      $("shortsDesc").textContent = n.desc || cleanDesc(v.description) || DEFAULT_DESC;
      $("shortsUpdated").textContent = i === 0
        ? kdate(swapMs, { month: "long", day: "numeric" }) + " 오늘의 쇼츠 · 매일 오전 6시 교체"
        : kdate(new Date(v.published).getTime(), { month: "long", day: "numeric" }) + " 업로드";
      $("shortsWatch").href = "https://www.youtube.com/shorts/" + v.id;
      var pts = $("shortsPoints"), p = n.points || [];
      pts.innerHTML = ""; pts.style.display = p.length ? "grid" : "none";
      p.forEach(function (t, j) {
        var li = document.createElement("li"), b = document.createElement("b");
        b.textContent = ("0" + (j + 1)).slice(-2); li.appendChild(b); li.appendChild(document.createTextNode(t));
        pts.appendChild(li);
      });
      list.querySelectorAll(".shorts-item").forEach(function (btn, j) {
        btn.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
    }
    list.innerHTML = "";
    items.forEach(function (v, i) {
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "shorts-item";
      btn.setAttribute("aria-label", v.title + " 재생");
      var play = document.createElement("span"); play.className = "play"; play.textContent = "▶";
      var mid = document.createElement("span");
      var t = document.createElement("span"); t.className = "t"; t.textContent = v.title;
      var d = document.createElement("span"); d.className = "d";
      d.textContent = kdate(new Date(v.published).getTime(), { year: "numeric", month: "long", day: "numeric" });
      mid.appendChild(t); mid.appendChild(d); btn.appendChild(play); btn.appendChild(mid);
      if (i === 0) { var b = document.createElement("span"); b.className = "new"; b.textContent = "오늘"; btn.appendChild(b); }
      btn.addEventListener("click", function () { show(i, true); });
      list.appendChild(btn);
    });
    var latest = $("shortsLatestBtn");
    if (latest) {
      var clone = latest.cloneNode(true);             // 기존 클릭 동작 교체
      clone.textContent = "오늘의 쇼츠 재생";
      latest.parentNode.replaceChild(clone, latest);
      clone.addEventListener("click", function () { show(0, true); });
    }
    show(0, false);
  }

  fetch("data/today-video.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      var swap = lastSwap(Date.now());
      var all = (d.recent || []).filter(function (v) { return validId(v.id) && isKorean(v); })
        .sort(function (a, b) { return new Date(b.published) - new Date(a.published); });
      if (d.today && validId(d.today.id)) {
        all.forEach(function (v) { if (v.id === d.today.id) v.description = d.today.description; });
      }
      // 오늘의 영상 = 가장 최근 오전 6시 이전 업로드 중 최신, 이후 업로드분은 다음 날로
      var shown = all.filter(function (v) { return new Date(v.published).getTime() <= swap; });
      if (!shown.length) return;
      var seen = {}, items = [];
      shown.forEach(function (v) { if (!seen[v.title] && items.length < MAX_LIST) { seen[v.title] = 1; items.push(v); } });
      render(items, swap);
    })
    .catch(function () { /* 기존 내용 유지 */ });
})();

/* 리뉴얼 레이어 불러오기 (2026-12-20): 화면 배치·디자인은 renewal.css·renewal.js에서 관리 */
(function () {
  if (document.querySelector('link[href^="renewal.css"]')) return;
  var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "renewal.css?v=2";
  document.head.appendChild(l);
  var s = document.createElement("script"); s.src = "renewal.js?v=2"; s.defer = true;
  document.head.appendChild(s);
})();
