/* aiwithkorea.com 리뉴얼 동작 (2026-12-20)
   - 맨 위: 매일 오전 6시 바뀌는 「오늘의 쇼츠」, 중간: 「실무 AI 작업 노트」(배경음악 영상)로 위치 교체
   - 메뉴·장면 표시 순서와 안내 문구를 새 배치에 맞게 정리
   - 실무 AI 노트 영상: 소리 없이 자동 반복, 버튼으로 음악 켜고 처음부터
   - 최근 쇼츠 가로 띠 이동 버튼, 카드 스포트라이트(React Bits 방식 직접 구현) */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var VIDEO = "videos/upload-c6073e300df2e4c8.mp4";

  // 1. 두 영역 위치 교체
  var sh = $("#shorts"), ai = $("#aishorts"), topNav = $("body > nav");
  if (sh && ai && topNav && !sh.classList.contains("stage-top")) {
    var mark = document.createComment("aishorts");
    sh.parentNode.insertBefore(mark, sh);
    topNav.parentNode.insertBefore(sh, topNav.nextSibling);
    mark.parentNode.replaceChild(ai, mark);
    sh.classList.add("stage-top");
    ai.classList.add("mid");
    ai.style.paddingTop = "";

    // 맨 위 「오늘의 쇼츠」 문구
    var eb = $(".eyebrow", sh); if (eb) eb.textContent = "오늘의 쇼츠 · 매일 오전 6시 교체";
    var h = $("h2", sh);
    if (h) {
      h.classList.remove("reveal");
      h.innerHTML = '<span class="hl-line" style="--i:0"><span>읽은 문장,</span></span>' +
        '<span class="hl-line" style="--i:1"><span>1분 영상으로 다시 보세요</span></span>';
    }
    var ld = $(".lead", sh);
    if (ld) ld.textContent = "브런치 글의 핵심 문장을 매일 오전 6시 새 1분 영상으로 전합니다. 지난 영상은 아래 목록에서 골라 보세요.";

    // 중간 「실무 AI 작업 노트」 문구·영상
    var al = $(".lead", ai);
    if (al) al.textContent = "바로 따라 할 수 있는 Plain Ops 실무 가이드를 1분 세로 영상과 단계 요약으로 담았습니다.";
    var ah = $("h2", ai); if (ah) ah.innerHTML = "짧은 영상으로 익히는<br>실무 AI 작업 노트";
    var ad = $(".aishorts-desc", ai);
    if (ad) ad.textContent = ad.textContent.replace("영상에서 말한 세 단계를", "영상에 담은 세 단계를");
    var av = $("video", ai);
    if (av) {
      var s = $("source", av); if (s) s.src = VIDEO; else av.src = VIDEO;
      av.muted = true; av.loop = true; av.load();
    }
    Array.prototype.forEach.call(ai.querySelectorAll('a[href$="pickit-02-v2.mp4"]'), function (a) { a.href = VIDEO; });

    // 상단 메뉴: 오늘의 쇼츠 맨 앞, 실무 AI 노트는 대표 연재 다음
    var links = $("#navLinks");
    if (links) {
      var ls = links.querySelector('a[href="#shorts"]'), la = links.querySelector('a[href="#aishorts"]');
      var ser = links.querySelector('a[href="#series"]'), tool = links.querySelector('a[href="#tool"]');
      if (ls) links.insertBefore(ls, links.firstChild);
      if (la && ser) links.insertBefore(la, ser.nextSibling);
      if (tool) tool.textContent = "진단 도구";
    }
    // 오른쪽 장면 표시: 같은 순서로 번호 다시 매김
    var rail = $(".scene-rail");
    if (rail) {
      var rs = rail.querySelector('a[href="#shorts"]'), ra = rail.querySelector('a[href="#aishorts"]');
      var rser = rail.querySelector('a[href="#series"]');
      if (rs) rail.insertBefore(rs, rail.firstChild);
      if (ra && rser) rail.insertBefore(ra, rser.nextSibling);
      Array.prototype.forEach.call(rail.querySelectorAll(".rail-label"), function (l, i) {
        l.textContent = ("0" + (i + 1)).slice(-2) + l.textContent.replace(/^\d+/, "");
      });
    }
  }

  // 2. 실무 AI 노트 영상: 소리 없이 자동 반복, 버튼 누르면 음악 켜고 처음부터
  var stage = $("#aishorts .aishorts-frame");
  var v = stage && $("video", stage);
  if (v && !$(".stage-play", stage)) {
    v.muted = true; v.loop = true; v.playsInline = true; v.controls = false;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "stage-play"; btn.textContent = reduce ? "▶ 영상 재생" : "♪ 음악 켜고 처음부터";
    stage.appendChild(btn);
    btn.addEventListener("click", function () {
      v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      btn.hidden = true;
    });
    if (!reduce) {
      var start = function () { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (v.muted) { e.isIntersecting ? start() : v.pause(); } });
        }, { threshold: 0.25 }).observe(v);
      }
    }
  }

  // 3. 최근 쇼츠 가로 띠: 이전·다음 버튼과 좌우 화살표 키
  var list = document.getElementById("shortsList");
  if (list && !$(".strip-nav")) {
    var nav = document.createElement("div"); nav.className = "strip-nav";
    nav.innerHTML = '<button type="button" aria-label="이전 쇼츠">‹</button><button type="button" aria-label="다음 쇼츠">›</button>';
    list.parentNode.insertBefore(nav, list.nextSibling);
    var step = function (dir) { list.scrollBy({ left: dir * (list.clientWidth * 0.8), behavior: reduce ? "auto" : "smooth" }); };
    nav.children[0].addEventListener("click", function () { step(-1); });
    nav.children[1].addEventListener("click", function () { step(1); });
    list.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { step(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { step(-1); e.preventDefault(); }
    });
  }

  // 4. 스포트라이트 카드: 마우스 기기 + 움직임 허용일 때만
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduce) {
    Array.prototype.forEach.call(document.querySelectorAll(".card,.news-card,.art,.chan,.prod,.program,.value"), function (el) {
      el.classList.add("spot");
      var raf = 0, x = 0, y = 0;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
        if (!raf) raf = requestAnimationFrame(function () {
          el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px"); raf = 0;
        });
      });
      el.addEventListener("pointerenter", function () { el.classList.add("lit"); });
      el.addEventListener("pointerleave", function () { el.classList.remove("lit"); });
    });
  }
})();
