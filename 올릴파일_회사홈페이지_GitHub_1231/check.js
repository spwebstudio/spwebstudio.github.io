/* 1분 자가점검 — 모든 계산은 이 브라우저 안에서만 한다.
   서버 전송·저장(localStorage·쿠키)·분석 도구 없음. 문구는 아래 TEXT에서 고친다. */
(function () {
  var TEXT = {
    levels: {
      top: { title: '기본은 잘 갖춰져 있어요.', summary: '손님이 휴대폰으로 찾았을 때|필요한 정보가|잘 보이는 편입니다.‖영업시간이나 가격이 바뀌면|지도·인스타·홈페이지를|같은 날 함께 고쳐 두세요.' },
      mid: { title: '손님이 문의 전에|놓칠 수 있는 곳이|1~2곳 있어요.', summary: '큰 공사가 필요한 상태는|아닙니다.‖아래 항목만 손보면|손님이 헤매는 곳이|줄어듭니다.' },
      low: { title: '손님이 찾고도|문의까지 오기|어려울 수 있어요.', summary: '한 번에 다|고치지 않아도 됩니다.‖아래에서 위에 있는 것부터|하나씩 해 보세요.' }
    },
    /* 첫 번째 답을 고르지 못한 항목에만 보이는 고치는 법. 답마다 다르게 줄 수 있다. */
    tips: {
      q1: { _: '첫 화면 맨 위에|"○○동 ○○(업종)"을|한 줄 글자로 적어 보세요.‖간판 사진 속 글자만 있으면|검색과 AI는|잘 읽지 못합니다.',
            none: '홈페이지가 없다면,|지금 쓰시는 블로그·인스타|프로필 첫 줄에|"○○동 ○○(업종)"을|글자로 적어 두세요.' },
      q2: { _: '첫 화면에 문의 방법^(전화·카카오톡·DM 중 하나)을|버튼이나 글자로|바로 보이게 두세요.‖메뉴 안에 숨어 있으면|손님이 찾다가|나갈 수 있습니다.' },
      q3: { bad: '네이버 지도, 인스타 프로필,|홈페이지를 나란히 열고|영업시간·주소·전화번호를|한 줄씩 맞춰 보세요.‖가장 최근 것으로|통일하면 됩니다.',
            unknown: '오늘 네이버 지도,|인스타 프로필, 홈페이지를|나란히 열고|영업시간·주소·전화번호가|같은지 한 줄씩|비교해 보세요.‖다른 곳이 있으면|가장 최근 것으로|맞추면 됩니다.' },
      q4: { bad: '홈페이지나 소개 글에|"○○동에서 ○○을 하는|가게입니다"처럼|지역과 업종을|한 문장으로 적어 두세요.‖AI가 무엇을 답할지는|정할 수 없지만,|읽을 글이 있어야|고를 수 있습니다.',
            unknown: '시간 날 때|챗GPT나 네이버에|"우리 동네 + 업종 추천"을|한 번 물어보고,|나온 답을 캡처해|날짜와 함께 남겨 두세요.‖나중에 무엇이 바뀌었는지|비교할 수 있습니다.' },
      q5: { _: '가격 범위^(예: "○○ 시공 ○○만 원부터")와|손님이 자주 묻는 질문 3개를|글로 적어 두세요.‖사례나 공지에는|날짜를 함께 적으면|지금도 운영 중인 가게로|보이기 쉽습니다.' }
    },
    error: '아직 고르지 않은 질문이 있어요: '
  };

  var form = document.getElementById('ck-form');
  if (!form) return;
  var result = document.getElementById('ck-result');
  var title = document.getElementById('result-title');
  var count = document.getElementById('ck-count');
  var summary = document.getElementById('ck-summary');
  var nohome = document.getElementById('ck-nohome');
  var tips = document.getElementById('ck-tips');
  var tipList = document.getElementById('ck-tip-list');
  var err = document.getElementById('ck-error');
  var noneNote = document.getElementById('none-note');
  var QS = ['q1', 'q2', 'q3', 'q4', 'q5'];

  /* 줄나눔: ‖ = 새 문장, | = 띄어 쓰며 끊을 수 있는 자리, ^ = 붙여 쓰지만 끊을 수 있는 자리. 화면에는 표시가 나오지 않는다. */
  function put(el, text) {
    el.textContent = '';
    text.split('‖').forEach(function (sentence, i) {
      if (i) el.appendChild(document.createTextNode(' '));
      var s = document.createElement('span');
      s.className = 's';
      sentence.split('|').forEach(function (part, j) {
        if (j) s.appendChild(document.createTextNode(' '));
        part.split('^').forEach(function (t) {
          var k = document.createElement('span');
          k.className = 'k';
          k.textContent = t;
          s.appendChild(k);
        });
      });
      el.appendChild(s);
    });
  }

  function val(name) {
    var c = form.querySelector('input[name="' + name + '"]:checked');
    return c ? c.value : null;
  }

  /* 1번에서 "홈페이지가 없다"를 고르면 바로 아래에 안내 */
  form.addEventListener('change', function (e) {
    if (e.target.name === 'q1') noneNote.hidden = e.target.value !== 'none';
    if (!err.hidden && QS.every(val)) err.hidden = true;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = QS.filter(function (q) { return !val(q); });
    if (missing.length) {
      err.textContent = TEXT.error + missing.map(function (q) { return q.slice(1) + '번'; }).join(', ');
      err.hidden = false;
      form.querySelector('input[name="' + missing[0] + '"]').focus();
      return;
    }
    err.hidden = true;

    var good = 0;
    tipList.innerHTML = '';
    QS.forEach(function (q) {
      var v = val(q);
      if (v === 'good') { good++; return; }
      var t = TEXT.tips[q][v] || TEXT.tips[q]._;
      var li = document.createElement('li');
      put(li, t);
      tipList.appendChild(li);
    });

    var lv = good === 5 ? 'top' : (good >= 3 ? 'mid' : 'low');
    put(title, TEXT.levels[lv].title);
    put(summary, TEXT.levels[lv].summary);
    count.textContent = '다섯 항목 중 ' + good + '개가 잘 갖춰져 있어요.';
    tips.hidden = lv === 'top';
    nohome.hidden = val('q1') !== 'none';

    result.hidden = false;
    var top = result.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo(0, top);
    title.focus({ preventScroll: true });
  });

  document.getElementById('ck-retry').addEventListener('click', function () {
    form.reset();
    noneNote.hidden = true;
    result.hidden = true;
    var first = form.querySelector('input[name="q1"]');
    var top = form.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo(0, top);
    first.focus({ preventScroll: true });
  });
})();
