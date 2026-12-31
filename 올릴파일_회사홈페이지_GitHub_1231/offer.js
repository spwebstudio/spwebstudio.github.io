/* 시작가 팝업 (12/31, 두 홈페이지 공통)
   - 처음 10곳까지, 어디서 오셨든 똑같이 적용한다. 닫으면 그 탭에서는 다시 뜨지 않는다.
   - 계약될 때마다 아래 LEFT 숫자를 실제 남은 자리로 바꾼다(숨고·크몽·직접을 모두 합친 수). 0이면 팝업이 뜨지 않는다.
     그때 index.html 의 offer.js?v= 뒤 숫자도 그날 날짜로 바꾼다(손님 화면에 옛 숫자가 남지 않게). */
(function () {
  var LEFT = 10;             /* 남은 자리 */
  var ASOF = '12월 31일';    /* 숫자를 확인한 날. LEFT 를 고칠 때 함께 고친다 */
  if (LEFT < 1) return;
  /* 광고 C(무료 AI 검색 분석)로 오신 분께는 팝업이 신청 칸을 가리지 않게 띄우지 않는다. 광고 C 주소 끝: ?from=c#free */
  if (/[?&]from=c(&|$)/.test(location.search) || location.hash === '#free') return;
  var KEY = 'sp-offer-closed';
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '.offer{position:fixed;right:24px;bottom:24px;z-index:45;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 100px);overflow:auto;padding:24px;background:var(--paper);color:var(--ink);border-top:6px solid var(--accent);box-shadow:0 12px 40px rgba(0,0,0,.45);word-break:keep-all;line-height:1.6;font-size:16px}' +
    '.offer h2{font-size:17px;font-weight:700;line-height:1.4;padding-right:64px}' +
    '.offer .offer-big{margin:6px 0 10px;font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.3}' +
    '.offer .offer-big small{font-size:15px;font-weight:600;letter-spacing:0}' +
    '.offer p+p{margin-top:6px}' +
    '.offer .offer-go{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:16px;background:var(--ink);color:var(--paper);font-weight:700;text-decoration:none}' +
    '.offer .offer-close{position:absolute;right:8px;top:8px;min-width:56px;min-height:44px;border:0;background:none;color:var(--ink);font:inherit;font-weight:600;text-decoration:underline;text-underline-offset:4px;cursor:pointer}' +
    '.offer a:focus-visible,.offer button:focus-visible{outline:3px solid var(--ink);outline-offset:2px}' +
    '@media(max-width:600px){.offer{right:16px;bottom:16px;padding:16px 18px;font-size:15px}.offer .offer-big{margin:2px 0 4px;font-size:26px}.offer .offer-go{margin-top:12px}}' +
    '@media(prefers-reduced-motion:no-preference){.offer{animation:offer-in .25s ease-out}@keyframes offer-in{from{opacity:0;transform:translateY(16px)}}}';
  document.head.appendChild(css);

  var box = document.createElement('section');
  box.className = 'offer';
  box.setAttribute('aria-labelledby', 'offer-title');
  box.innerHTML =
    '<h2 id="offer-title">한 장짜리 입문, 처음 10곳 시작가</h2>' +
    '<p class="offer-big">74,000원 <small>부가세 포함</small></p>' +
    '<p><strong>남은 자리 ' + LEFT + '곳</strong> (' + ASOF + ' 기준)</p>' +
    '<p>계약하신 순서로 세고, 10곳이 차면 정가 149,000원부터입니다.</p>' +
    '<p>인테리어 업체는 시공 사례를 3건까지 넣어 드립니다. 샘플에 있는 스케치 움직임은 빠집니다.</p>' +
    '<a class="offer-go" href="#contact">시작가로 문의하기</a>' +
    '<button class="offer-close" type="button">닫기</button>';

  function close() {
    if (!box.parentNode) return;
    var inside = box.contains(document.activeElement);
    box.parentNode.removeChild(box);
    document.removeEventListener('keydown', onKey);
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    if (inside) { var m = document.getElementById('main'); if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); } }
  }
  function onKey(e) {
    var menu = document.querySelector('.menu-btn');
    if (e.key === 'Escape' && !(menu && menu.getAttribute('aria-expanded') === 'true')) close();
  }
  box.querySelector('.offer-close').addEventListener('click', close);
  /* 문의 칸으로 옮기는 일은 main.js 가 먼저 하고, 그다음에 닫는다 */
  box.querySelector('.offer-go').addEventListener('click', function () { setTimeout(close, 0); });
  document.addEventListener('keydown', onKey);

  setTimeout(function () {
    var skip = document.querySelector('.skip');
    document.body.insertBefore(box, skip ? skip.nextSibling : document.body.firstChild);
  }, 800);
})();