/* 스터디 메뉴 접근 제한 — 운영진(마스터·관리자·부관리자)만 내용 표시
 * 각 스터디 페이지 <head>에 <script src="/assets/study-gate.js"></script> 한 줄.
 * 확인 전까지 본문을 숨기고, 권한이 없으면 본문 대신 안내를 보여 준다. */
(function () {
  'use strict';
  var hide = document.createElement('style');
  hide.id = 'gjStudyHide';
  hide.textContent = 'body>*{visibility:hidden!important}';
  document.head.appendChild(hide);

  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }
  function show() { var h = document.getElementById('gjStudyHide'); if (h) h.remove(); }
  function gate(text, withLogin) {
    document.body.innerHTML =
      '<div style="max-width:420px;margin:80px auto;padding:28px 24px;background:#fff;border:1px solid #e6e9f0;border-radius:14px;text-align:center;font-family:-apple-system,BlinkMacSystemFont,\'Malgun Gothic\',sans-serif;color:#333">' +
      '<div style="font-size:34px;margin-bottom:8px">🔒</div>' +
      '<h2 style="font-size:17px;color:#1a237e;margin:0 0 8px">스터디는 관리자 전용입니다</h2>' +
      '<p style="font-size:13.5px;line-height:1.6;color:#667;margin:0 0 16px">' + text + '</p>' +
      (withLogin ? '<button id="gjStudyLogin" style="padding:10px 18px;border:none;border-radius:999px;background:linear-gradient(135deg,#1a3a6c,#2a5ca8);color:#fff;font-weight:700;font-size:14px;cursor:pointer">👤 구글로 로그인</button><br>' : '') +
      '<a href="/" style="display:inline-block;margin-top:14px;font-size:13px;color:#2a5ca8">← 홈으로</a></div>';
    document.body.style.background = '#f0f2f5';
    show();
    var b = document.getElementById('gjStudyLogin');
    if (b) b.onclick = function () { window.Auth && Auth.login(); };
  }
  function run() {
    var go = window.supabase ? Promise.resolve() : load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js');
    go.then(function () { return window.GJ_AUTH || window.AUTH_CONFIG ? null : load('/assets/auth-config.js'); })
      .then(function () { return window.Auth ? null : load('/assets/auth.js'); })
      .then(function () {
        if (!window.Auth || !Auth.configured) return gate('로그인 설정을 불러오지 못했습니다.');
        return Auth.ready.then(function () {
          if (!Auth.user) return gate('관리자 계정으로 로그인하면 볼 수 있습니다.', true);
          return (Auth.roleReady || Promise.resolve()).then(function () {
            if (Auth.isStaff()) show();
            else gate('이 계정(' + Auth.user.email + ')에는 관리자 권한이 없습니다.');
          });
        });
      })
      .catch(function () { gate('로그인 모듈을 불러오지 못했습니다.'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
