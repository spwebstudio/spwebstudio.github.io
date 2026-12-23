/* SP웹스튜디오 회사 홈페이지 v2 — 외부 라이브러리 없음
   - 이 파일이 없거나 늦어도 글은 모두 보인다. 숨기는 CSS는 html.motion 일 때만 걸리고,
     motion 은 이 파일이 직접 붙인다. 3초 안전장치로 나타나기 대상은 모두 보이게 한다.
   - 움직임 줄이기 설정이면 motion 을 붙이지 않는다(①~⑥ 모두 꺼짐, 정적 배치).
   - 스크롤 처리는 requestAnimationFrame 으로 묶은 하나뿐. body·:root 는 건드리지 않고
     각 요소의 transform·opacity·clip-path 와 class 만 바꾼다. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var motion = !reduce && 'IntersectionObserver' in window && 'requestAnimationFrame' in window;
  if (motion) root.classList.add('motion');

  var head = document.querySelector('.site-head');
  var headH = 68;
  var vh = window.innerHeight;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  /* ---------- 나타나기(.reveal, 샘플 카드) + 3초 안전장치 ---------- */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  function showAll() { reveals.forEach(function (el) { el.classList.add('in'); }); }
  if (!motion) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }
  setTimeout(showAll, 3000);

  /* ---------- ① 첫 화면 등장 ---------- */
  var hero = document.querySelector('.hero');
  var heroInner = document.querySelector('.hero-inner');
  if (hero) {
    if (motion) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-in'); }); });
    setTimeout(function () { hero.classList.add('is-in'); }, 3000);
  }
  /* 첫 화면이 화면보다 길면(작은 휴대폰) 끝까지 본 뒤에 덮이도록 sticky 위치를 맞춘다 */
  function fitHero() {
    if (!motion || !hero) return;
    hero.style.top = Math.min(0, vh - hero.offsetHeight) + 'px';
  }

  /* ---------- ② 글자가 차오르는 단락: 단어로 나누기 ---------- */
  var fills = [];
  if (motion) {
    [].slice.call(document.querySelectorAll('[data-fill]')).forEach(function (p) {
      /* 줄나눔 묶음(.s .k)은 그대로 두고 글자 마디만 단어로 나눈다 */
      var spans = [], nodes = [], tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(function (w) {
          if (/^\s*$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          var s = document.createElement('span');
          s.className = 'w';
          s.textContent = w;
          frag.appendChild(s);
          spans.push(s);
        });
        node.parentNode.replaceChild(frag, node);
      });
      fills.push({ el: p, words: spans, last: -1 });
    });
  }

  /* ---------- ③ 샘플: 패럴랙스 대상 ---------- */
  var shots = [].slice.call(document.querySelectorAll('.work-item .shot')).map(function (s) {
    return { shot: s, px: s.querySelector('.px') };
  });
  var parallaxOn = motion && window.innerWidth >= 700; /* 휴대폰 폭에서는 끔 */

  /* ---------- ④ 자가점검 원 ---------- */
  var check = document.querySelector('.check');
  var checkBg = document.querySelector('.check-bg');

  /* ---------- 머리글 색 대상 ---------- */
  var tones = [].slice.call(document.querySelectorAll('[data-tone]')).filter(function (el) { return el !== head; });

  /* ---------- 스크롤 처리(하나) ---------- */
  var ticking = false;
  function frame() {
    ticking = false;

    /* 머리글 색: 머리글 아래 가장 위에 쌓인(문서 순서상 나중) 구역의 색 */
    var y = headH / 2, tone = 'dark';
    for (var i = 0; i < tones.length; i++) {
      var r = tones[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) tone = tones[i].getAttribute('data-tone');
    }
    head.classList.toggle('on-light', tone === 'light');
    head.classList.toggle('on-dark', tone === 'dark');
    head.classList.toggle('on-accent', tone === 'accent');
    head.classList.toggle('at-top', window.scrollY < 10);

    if (!motion) return;

    /* ① 첫 화면이 뒤로 밀림: 작아지고 흐려짐 */
    if (hero && heroInner) {
      var hr = hero.getBoundingClientRect();
      /* 첫 화면은 main 맨 앞(문서 위치 0)이므로 scrollY 만으로 계산 */
      var stuck = Math.max(0, window.scrollY - Math.max(0, hero.offsetHeight - vh));
      var p = clamp01(stuck / (vh * 0.9));
      if (hr.bottom > -vh) {
        heroInner.style.transform = p ? 'scale(' + (1 - p * 0.12).toFixed(4) + ') translateY(' + (-p * 6).toFixed(2) + 'vh)' : '';
        heroInner.style.opacity = p ? (1 - p * 0.75).toFixed(3) : '';
      }
    }

    /* ② 단어 채우기: 단락 위가 화면 85%에 올 때 시작, 아래가 50%에 올 때 끝 */
    fills.forEach(function (f) {
      var r = f.el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var start = vh * 0.85, end = vh * 0.5;
      var prog = clamp01((start - r.top) / (start - end + r.height));
      var n = Math.round(prog * f.words.length);
      if (n === f.last) return;
      for (var k = 0; k < f.words.length; k++) f.words[k].classList.toggle('on', k < n);
      f.last = n;
    });

    /* ③ 패럴랙스: 사진만 아주 조금(최대 ±7%) */
    if (parallaxOn) {
      shots.forEach(function (s) {
        var r = s.shot.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var c = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); /* -1 ~ 1 */
        s.px.style.transform = 'translate3d(0,' + (c * -7).toFixed(2) + '%,0)';
      });
    }

    /* ④ 원이 퍼짐: 구역 위가 화면 95%에 올 때 0, 30%에 올 때 가득 */
    if (check && checkBg) {
      var cr = check.getBoundingClientRect();
      if (cr.bottom > 0 && cr.top < vh) {
        var cp = clamp01((vh * 0.95 - cr.top) / (vh * 0.65));
        var maxR = Math.sqrt(cr.width * cr.width + cr.height * cr.height) / 2 + 2;
        checkBg.style.clipPath = cp >= 1 ? 'none' : 'circle(' + (cp * maxR).toFixed(1) + 'px at 50% 50%)';
      } else if (cr.top >= vh) {
        checkBg.style.clipPath = 'circle(0px at 50% 50%)';
      }
    }
  }
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', function () {
    vh = window.innerHeight;
    parallaxOn = motion && window.innerWidth >= 700;
    if (!parallaxOn) shots.forEach(function (s) { if (s.px) s.px.style.transform = ''; });
    fitHero();
    requestFrame();
  });
  fitHero();
  frame();

  /* 겹쳐 쌓인 첫 화면 안의 링크에 키보드로 돌아오면, 덮인 채로 두지 않고 맨 위로 */
  if (motion && hero) {
    hero.addEventListener('focusin', function () {
      var next = hero.nextElementSibling;
      if (window.scrollY > 0 && next && next.getBoundingClientRect().top < vh) window.scrollTo(0, 0);
    });
  }

  /* ---------- ③ 커서 "보기" 라벨: 마우스 있는 PC에서만 ---------- */
  var cursor = document.querySelector('.cursor-view');
  if (motion && finePointer && cursor) {
    root.classList.add('has-cursor');
    var cx = -200, cy = -200, tx = -200, ty = -200, moving = false;
    function follow() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) requestAnimationFrame(follow); else moving = false;
    }
    [].slice.call(document.querySelectorAll('.work-item a')).forEach(function (a) {
      a.addEventListener('mouseenter', function (e) {
        tx = e.clientX; ty = e.clientY;
        if (!cursor.classList.contains('show')) { cx = tx; cy = ty; }
        cursor.classList.add('show');
        if (!moving) { moving = true; requestAnimationFrame(follow); }
      });
      a.addEventListener('mousemove', function (e) {
        tx = e.clientX; ty = e.clientY;
        if (!moving) { moving = true; requestAnimationFrame(follow); }
      });
      a.addEventListener('mouseleave', function () { cursor.classList.remove('show'); });
    });
  }

  /* ---------- ⑤ 펼침 메뉴 ---------- */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  var word = btn.querySelector('.menu-word');
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    word.textContent = open ? '닫기' : '메뉴';
    nav.classList.toggle('open', open);
    head.classList.toggle('menu-open', open);
    document.body.classList.toggle('no-scroll', open);
    if (open) { var first = nav.querySelector('a'); if (first) first.focus({ preventScroll: true }); }
  }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('keydown', function (e) {
    if (btn.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') { setMenu(false); btn.focus(); return; }
    if (e.key === 'Tab') {
      var items = [btn].concat([].slice.call(nav.querySelectorAll('a')));
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- 같은 페이지 링크: 화면과 포커스 모두 목적지로, 애니메이션 없이 바로 ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var target = (id === 'top' || id === 'main') ? document.getElementById('main') : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (nav.classList.contains('open')) setMenu(false);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    if (id === 'top' || id === 'main') { window.scrollTo(0, 0); } else {
      /* 첫 화면이 sticky라 getBoundingClientRect 기준으로 계산 */
      window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - headH);
    }
    target.focus({ preventScroll: true });
    if (history.replaceState) history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
  });

  /* ---------- 흐르는 글자 띠 멈춤 / 다시 시작 ---------- */
  [].slice.call(document.querySelectorAll('[data-marquee]')).forEach(function (m) {
    var b = m.querySelector('.marquee-toggle');
    if (!b) return;
    b.addEventListener('click', function () {
      var paused = m.classList.toggle('paused');
      b.setAttribute('aria-pressed', paused ? 'true' : 'false');
      b.textContent = paused ? '다시 시작' : '멈춤';
    });
  });
})();
