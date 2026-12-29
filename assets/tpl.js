// 빌드와 브라우저가 같이 쓰는 조각. 관리자에서 고친 값도 똑같은 모양으로 그린다. u(주소)는 쪽 깊이에 맞춰 주소를 바꾸는 함수
(function (g) {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lines(t) { return esc(t).split(/\n/).join('<br>'); }
  function safe(l) { return /^(https?:\/\/|\/(?!\/)|tel:|#)/.test(l || '') ? l : ''; }
  function ytid(v) { var m = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(v || '') || /^([\w-]{11})$/.exec(v || ''); return m ? m[1] : ''; }
  function day(d) { return esc(String(d || '').replace(/-/g, '.')); }
  function img(v, u) { return !v ? '' : /^data:image\//.test(v) ? esc(v) : esc(u('/img/' + v)); }
  g.GXT = {
    esc: esc, ytid: ytid, safe: safe,
    // 첫 배너는 병원 이름을 가장 크게, 배너 문구를 그 위에 놓는다. 나머지는 배너 문구가 크다
    slide: function (b, i, u, sub) {
      var L = safe(b.link), st = 'style="font-weight:' + (+b.weight || 800) + '"';
      return '<div class="slide sz-' + esc(b.size || 'm') + ' ft-' + esc(b.font || 'gothic') + '" data-yt="' + esc(ytid(b.yt)) + '" data-file="' + esc(b.file || '') + '"' + (i ? ' hidden' : '') + '>' +
        (b.img ? '<img class="sl-bg" src="' + img(b.img, u) + '" alt="" width="1280" height="720"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>' : '') +
        '<div class="wrap sl-in">' + (i ? '<h2 class="sl-t"><span class="sl-c" ' + st + '>' + lines(b.title) + '</span></h2>' : '<h1 class="sl-t"><span class="sl-u">' + esc(b.title).split(/\n/).join(' <br class="mb">') + '</span> <br><span class="sl-c sl-n" ' + st + '>' + esc(sub) + '</span></h1>') + '<p class="sl-p">' + lines(b.text) + '</p>' +
        (L && b.btn ? '<a class="btn btn-w" href="' + esc(u(L)) + '"' + (/^http/.test(L) ? ' rel="noopener" target="_blank"' : '') + '>' + esc(b.btn) + '</a>' : '') + '</div></div>';
    },
    drCard: function (d, u) { return '<li><a href="' + esc(u('/doctors/#' + d.id)) + '"><img src="' + img(d.img, u) + '" alt="' + esc(d.name + ' ' + d.role) + '" width="640" height="649" loading="lazy"><b>' + esc(d.name) + ' <small>' + esc(d.role) + '</small></b><span>' + esc(d.kind) + '</span></a></li>'; },
    drFull: function (d, u, x) {
      x = x || {};
      var L = d.career || [], li = function (c) { return '<li>' + esc(c) + '</li>'; };
      return '<article class="dr-sec" id="' + esc(d.id) + '"><div class="wrap">' + (d.img ? '<img src="' + img(d.img, u) + '" alt="' + esc(d.name + ' ' + d.role) + '" width="640" height="649" loading="lazy">' : '<div class="dr-none">사진 준비 중</div>') + '<div class="dr-txt"><h2 class="dr-h"><span class="dr-role">' + esc(d.role) + '</span> <br>' + esc(d.name) + '</h2><p class="dr-spec">' + esc(d.kind) + (x.kind || '') + '</p>' +
        '<ul class="dr-career">' + L.slice(0, 5).map(li).join('') + '</ul>' + (L.length > 5 ? '<details class="dr-more"><summary>약력 더 보기</summary><ul class="dr-career">' + L.slice(5).map(li).join('') + '</ul></details>' : '') +
        '<dl class="dr-dl">' + (d.part ? '<dt>담당 검사</dt><dd>' + esc(d.part) + '</dd>' : '') + (d.days || x.days ? '<dt>진료 요일</dt><dd data-dr="' + esc(d.id) + '">' + (d.days ? esc(d.days) : x.days) + '</dd>' : '') + '</dl></div></div></article>';
    },
    popup: function (p, u) {
      var L = safe(p.link), t = p.title ? '<b class="pop-t">' + lines(p.title) + '</b>' : '', b = (p.img ? '<img src="' + img(p.img, u) + '" alt="' + esc((p.title || '병원 안내').replace(/\n/g, ' ')) + '">' : '') + (t || p.text ? '<span class="pop-in">' + t + (p.text ? '<span>' + lines(p.text) + '</span>' : '') + '</span>' : '');
      return '<div class="pop' + (p.img ? '' : ' pop-txt') + '" role="region" aria-label="병원 안내" data-pop="' + esc(p.id) + '">' + (L ? '<a class="pop-b" href="' + esc(u(L)) + '">' + b + '</a>' : '<div class="pop-b">' + b + '</div>') + '<p class="pop-x"><button type="button" data-pop-day>오늘 하루 보지 않기</button><button type="button" data-pop-close>닫기</button></p></div>';
    },
    post: function (p, u) {
      var y = ytid(p.yt);
      return '<article class="post" id="' + esc(p.id) + '"><p class="post-d"><time datetime="' + esc(p.date) + '">' + day(p.date) + '</time></p><div><h2 class="post-t">' + esc(p.title) + '</h2>' + (p.text ? '<p>' + lines(p.text) + '</p>' : '') + (p.img ? '<img src="' + img(p.img, u) + '" alt="' + esc(p.title) + '" loading="lazy">' : '') + (y ? '<button class="yt" type="button" data-play="' + y + '">영상 재생</button>' : '') + (p.file ? '<div data-video="' + esc(p.file) + '"></div>' : '') + '</div></article>';
    },
    tv: function (p, u) {
      var y = ytid(p.yt), i = p.img ? img(p.img, u) : y ? 'https://i.ytimg.com/vi/' + y + '/hqdefault.jpg' : '';
      return '<li class="tvc">' + (y ? '<button class="tv-b" type="button" data-play="' + y + '" aria-label="' + esc(p.title) + ' 영상 재생"><img src="' + i + '" alt="" width="720" height="405" loading="lazy"><span class="tv-p" aria-hidden="true"></span></button>' : '<div data-video="' + esc(p.file || '') + '"></div>') + '<time datetime="' + esc(p.date) + '">' + day(p.date) + '</time><br><b>' + esc(p.title) + '</b></li>';
    },
    // 식단: 누르면 큰 사진과 메뉴가 열린다
    meal: function (m, u) {
      var n = m.menu || [], d = (+String(m.date).slice(5, 7)) + '월 ' + (+String(m.date).slice(8)) + '일', c = d + ' ' + m.type;
      return '<figure class="meal"><button class="zm" type="button" data-zoom data-cap="' + esc(c) + '" data-menu="' + esc(n.join('/')) + '"><img src="' + img(m.img, u) + '" alt="' + esc(c) + ' 환자 식단" width="1000" height="667" loading="lazy"></button><figcaption><b><time datetime="' + esc(m.date) + '">' + d + '</time> ' + esc(m.type) + '</b>' + (n.length ? '<span>' + esc(n.slice(1, 4).join(', ')) + (n.length > 4 ? '<i>, ' + esc(n.slice(4).join(', ')) + '</i>' : '') + '</span>' : '') + '</figcaption></figure>';
    },
    // 힐링 프로그램: 사진 카드를 누르면 글이 열린다
    prog: function (p, u) { return '<li><a href="#' + esc(p.id) + '">' + (p.img ? '<img src="' + img(p.img, u) + '" alt="" width="720" height="720" loading="lazy">' : '<span class="noph">사진 없음</span>') + '<b>' + esc(p.name) + '</b><time datetime="' + esc(p.date) + '">' + day(p.date) + '</time></a></li>'; },
    progView: function (p, u, o, n) {
      var go = function (x, t) { return x ? '<a href="#' + esc(x.id) + '"><span>' + t + '</span>' + esc(x.name) + '</a>' : ''; };
      return '<article class="pv"><h2 tabindex="-1">' + esc(p.name) + '</h2><p class="pv-d"><time datetime="' + esc(p.date) + '">' + day(p.date) + '</time></p>' + (p.text ? '<div class="pv-t"><p>' + esc(p.text).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p></div>' : '') +
        '<div class="pv-i">' + [p.img, p.img2, p.img3, p.img4].filter(Boolean).map(function (v) { return '<img src="' + img(v, u) + '" alt="' + esc(p.name) + '">'; }).join('') + '</div><nav class="pv-n" aria-label="다른 글">' + go(o, '이전 글') + go(n, '다음 글') + '</nav><p class="ctr"><a class="btn btn-p" href="#list">목록 보기</a></p></article>';
    },
    // 영상 파일은 용량이 커서 브라우저의 파일 저장소(IndexedDB)에 둔다. 운영 때는 서버 저장으로 바꾼다
    db: function (mode, fn) { return new Promise(function (ok, no) { var r = indexedDB.open('jayeonsarm', 1); r.onupgradeneeded = function () { r.result.createObjectStore('files'); }; r.onerror = no; r.onsuccess = function () { var t = r.result.transaction('files', mode), q = fn(t.objectStore('files')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = no; }; }); },
    putFile: function (k, f) { return g.GXT.db('readwrite', function (s) { return s.put(f, k); }); },
    getFile: function (k) { return g.GXT.db('readonly', function (s) { return s.get(k); }); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
