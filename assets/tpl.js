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
    slide: function (b, i, u, sub) {
      var t = i ? 'h2' : 'h1', L = safe(b.link);
      return '<div class="slide sz-' + esc(b.size || 'm') + ' ft-' + esc(b.font || 'gothic') + '" data-yt="' + esc(ytid(b.yt)) + '" data-file="' + esc(b.file || '') + '"' + (i ? ' hidden' : '') + '>' +
        (b.img ? '<img class="sl-bg" src="' + img(b.img, u) + '" alt="" width="1280" height="720"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>' : '') +
        '<div class="wrap sl-in"><' + t + ' class="sl-t"><span class="sl-c" style="font-weight:' + (+b.weight || 800) + '">' + lines(b.title) + '</span>' + (i ? '' : '<br><span class="sl-n">' + esc(sub) + '</span>') + '</' + t + '><p class="sl-p">' + lines(b.text) + '</p>' +
        (L && b.btn ? '<a class="btn btn-w" href="' + esc(u(L)) + '"' + (/^http/.test(L) ? ' rel="noopener" target="_blank"' : '') + '>' + esc(b.btn) + '</a>' : '') + '</div></div>';
    },
    drCard: function (d, u) { return '<li><a href="' + esc(u('/doctors/#' + d.id)) + '"><img src="' + img(d.img, u) + '" alt="' + esc(d.name + ' ' + d.role) + '" width="640" height="649" loading="lazy"><b>' + esc(d.name) + ' <small>' + esc(d.role) + '</small></b><span>' + esc(d.kind) + '</span></a></li>'; },
    drFull: function (d, u, x) {
      x = x || {};
      return '<article class="dr dr-big" id="' + esc(d.id) + '">' + (d.img ? '<img src="' + img(d.img, u) + '" alt="' + esc(d.name + ' ' + d.role) + '" width="640" height="649" loading="lazy">' : '<div class="dr-none">사진 준비 중</div>') + '<div class="dr-txt"><h2 class="dr-h">' + esc(d.name) + ' <span class="dr-role">' + esc(d.role) + '</span></h2><p class="dr-spec">' + esc(d.kind) + (x.kind || '') + '</p>' +
        (d.part ? '<p class="dr-main"><b>담당 검사</b>' + esc(d.part) + '</p>' : '') + (d.days || x.days ? '<p class="dr-main"><b>진료 요일</b><span data-dr="' + esc(d.id) + '">' + (d.days ? esc(d.days) : x.days) + '</span></p>' : '') +
        '<ul class="dr-career">' + (d.career || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div></article>';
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
    prog: function (p, u) { return '<li>' + (p.img ? '<img src="' + img(p.img, u) + '" alt="' + esc(p.name) + '" width="720" height="720" loading="lazy">' : '') + '<time datetime="' + esc(p.date) + '">' + day(p.date) + '</time><b>' + esc(p.name) + '</b></li>'; },
    // 영상 파일은 용량이 커서 브라우저의 파일 저장소(IndexedDB)에 둔다. 운영 때는 서버 저장으로 바꾼다
    db: function (mode, fn) { return new Promise(function (ok, no) { var r = indexedDB.open('jayeonsarm', 1); r.onupgradeneeded = function () { r.result.createObjectStore('files'); }; r.onerror = no; r.onsuccess = function () { var t = r.result.transaction('files', mode), q = fn(t.objectStore('files')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = no; }; }); },
    putFile: function (k, f) { return g.GXT.db('readwrite', function (s) { return s.put(f, k); }); },
    getFile: function (k) { return g.GXT.db('readonly', function (s) { return s.get(k); }); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
