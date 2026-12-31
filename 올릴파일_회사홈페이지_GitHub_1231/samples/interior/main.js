(function () {
  var root = document.documentElement;
  var items = [].slice.call(document.querySelectorAll('.rv'));
  function showAll() { items.forEach(function (el) { el.classList.add('in-view'); }); }

  // 2. 나타나기: 화면에 들어오면 보이고, 늦어도 2.5초 뒤에는 모두 보인다
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(showAll, 2500);
  } else { showAll(); }
  root.classList.add('js');

  // 1. 첫 화면: 내린 만큼(0~1) 사진을 아래부터 드러낸다
  var hero = document.querySelector('.hero');
  var stage = hero.querySelector('.stage');
  var photo = hero.querySelector('.photo');
  var steps = [].slice.call(hero.querySelectorAll('.stages li'));
  var now = -1, last = 0, ticking = false;
  function target() {
    var room = hero.offsetHeight - stage.offsetHeight;
    var gone = stage.offsetTop - hero.offsetTop;
    // 마지막 15%는 완성된 집을 보여 주는 시간
    return room > 0 ? Math.min(1, Math.max(0, gone / (room * 0.85))) : 1;
  }
  function draw(time) {
    var to = target();
    // 기기가 느려도 같은 시간 안에 따라오게 한다
    var gap = last ? Math.min(300, time - last) : 16;
    last = time;
    now = now < 0 ? to : now + (to - now) * (1 - Math.exp(-gap / 60));
    if (Math.abs(to - now) < 0.002) now = to;
    photo.style.setProperty('--e', (-14 + now * 128).toFixed(1) + '%');
    var k = now < 0.06 ? 0 : now < 0.36 ? 1 : now < 0.92 ? 2 : 3;
    steps.forEach(function (li, i) { li.classList.toggle('on', i <= k); });
    if (now !== to) requestAnimationFrame(draw); else { ticking = false; last = 0; }
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  ask();

  // 3. 메뉴를 누르면 키보드 위치도 그 구역으로 옮긴다
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (target) setTimeout(function () { target.focus({ preventScroll: true }); }, 0);
  });

  // 4. 문의: 샘플이라 보내지 않는다. 실제 고객 사이트에서는 접수 방법으로 바꾼다
  document.querySelector('.form').addEventListener('submit', function (e) {
    e.preventDefault();
    document.getElementById('form-msg').textContent = '샘플이라 실제로 보내지지 않습니다.';
  });
})();

/* 5. 시공 사례 움직임: 내린 만큼 움직이고, 되돌려 올리면 거꾸로 간다 */
(function () {
  var cases = [].slice.call(document.querySelectorAll('.case'));
  var waiting = false;
  function clamp(n) { return Math.min(1, Math.max(0, n)); }
  function ask() { if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; move(); }); } }
  function move() {
    cases.forEach(function (c, i) {
      var next = cases[i + 1];
      if (!next) return;
      var a = c.getBoundingClientRect(), b = next.getBoundingClientRect();
      c.style.setProperty('--c', clamp((a.bottom - b.top) / a.height).toFixed(3));
    });
  }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('load', ask);
  move();
})();