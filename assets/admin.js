// 자연삶한방병원 관리자 시안 — 메뉴와 화면은 서울베스트외과 관리자 기준(homepage-core/references/admin-standard.md).
// 저장은 이 브라우저(localStorage)에만 한다. 운영 때 서버 로그인과 서버 저장으로 바꾼다. 게시 빌드(PUBLISH=1)에는 넣지 않는다.
(function () {
  var KEY = 'jayeonsarm.v1', RK = 'jayeonsarm.role', SEED = JSON.parse(document.getElementById('seed').textContent), view = document.getElementById('view'), root = document.body.dataset.root;
  var OLD = { '새 문의': '신규', '통화함': '연락함', '예약함': '완료', '종결': '완료' }; // 예전 시안의 상태 이름
  function load() { var s; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; } (s.inbox || []).forEach(function (x) { x.st = OLD[x.st] || x.st; }); return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function role() { try { return sessionStorage.getItem(RK) || ''; } catch (e) { return ''; } }
  function EDITOR() { return role() === '편집자'; }
  function put(what, fn) { var s = load(); fn(s); s.log = s.log || []; s.log.unshift({ at: new Date().toLocaleString('ko-KR'), who: role(), what: what }); s.log = s.log.slice(0, 200); return save(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(q) { return view.querySelector(q); }
  function all(q) { return Array.prototype.slice.call(view.querySelectorAll(q)); }
  function key(n) { return n.toLowerCase().replace(/\s/g, ''); }
  function num(n) { return Number(n).toLocaleString(); }
  function head(h, t) { return '<h1>' + h + '</h1><p class="sub">' + t + '</p>'; }
  // 의료광고 금칙어: 걸리면 저장하지 않는다
  function bad(t) { var out = []; SEED.rules.forEach(function (r) { r.patterns.forEach(function (p) { try { var m = new RegExp(p).exec(t || ''); if (m && out.indexOf(m[0]) < 0) out.push(m[0]); } catch (e) {} }); }); return out; }
  function say(el, t, no) { el.textContent = t; el.className = 'msg' + (no ? ' bad' : ''); }
  function data(f) { var o = {}; new FormData(f).forEach(function (v, k) { o[k] = v; }); return o; }
  function stop(m, t) { var b = bad(t); if (b.length) say(m, '의료광고에 걸릴 수 있는 말이 있습니다: ' + b.join(', ') + (b.indexOf('이벤트') < 0 ? '' : '. 이벤트는 행사로 바꿔 적어 주세요.'), 1); return b.length; }
  // 진료시간·푸터처럼 병원 정보가 바뀌는 저장은 한 번 더 눌러야 저장한다
  function twice(f, m, t) { var now = JSON.stringify(data(f)); if (f.dataset.sure === now) { f.dataset.sure = ''; return true; } f.dataset.sure = now; say(m, t + ' 맞으면 저장을 한 번 더 눌러 주세요.', 1); return false; }
  var OK = '저장했습니다. 이 브라우저에서 홈페이지를 새로 열면 보입니다.', FULL = '저장하지 못했습니다. 저장 공간을 확인해 주세요.', EX = ' <small class="ex">예시</small>';

  // 묶음·순서·이름은 기준 관리자와 같다. 이 병원에만 있는 메뉴는 콘텐츠 끝에 둔다
  var MENU = [['home', '대시보드'], ['', '고객'], ['inbox', '상담 신청'], ['alerts', '알림 설정'], ['members', '회원'], ['', '콘텐츠', 1], ['stories', '치료 전후사례', 1], ['doctors', '의료진', 1], ['notice', '공지사항', 1], ['faq', '자주 묻는 질문', 1], ['tv', '자연삶TV', 1], ['programs', '힐링 프로그램', 1], ['meals', '식단 사진', 1], ['', '분석'], ['monitor', '검색·유입'], ['links', '홍보 링크'], ['', '홈페이지 설정'], ['pages', '진료 페이지'], ['banners', '메인 슬라이드'], ['popups', '팝업'], ['fees', '비급여'], ['hours', '진료시간'], ['footer', '푸터'], ['connect', '외부 연동(그로스AX)'], ['log', '변경 기록'], ['accounts', '계정']];
  var T = window.GXT, ed = null, pgno = {}, tab = { home: '7일' }; // ed: 지금 고치는 항목 {k, id} · pgno: 화면별 쪽 번호 · tab: 화면별 고른 탭
  var CAT = ['암 치료 중 관리', '척추·관절', '교통사고'];
  function U(x) { return /^\//.test(x) ? root + x.slice(1) : x; }
  function src(v) { return /^data:/.test(v) ? v : U('/img/' + v); }
  function today() { return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); }
  function term(x) { return x.from || x.to ? (x.from || '바로') + ' ~ ' + (x.to || '계속') : '계속'; }
  // 한 번 쓴 슬라이드 사진은 보관함에 남는다
  function library() { var s = load(), L = SEED.banners.map(function (b) { return b.img; }).concat((s.banners || []).map(function (b) { return b.img; }), s.photos || []); return L.filter(function (x, i) { return x && L.indexOf(x) === i; }); }
  function paged(k, L, n) { n = n || 20; var max = Math.max(1, Math.ceil(L.length / n)), p = Math.min(pgno[k] || 1, max), nav = ''; pgno[k] = p; if (max > 1) { for (var i = 1; i <= max; i++) nav += '<button type="button" data-pg="' + k + ':' + i + '"' + (i === p ? ' aria-current="page"' : '') + '>' + i + '</button>'; nav = '<nav class="pgn" aria-label="쪽 넘김">' + nav + '</nav>'; } return { L: L.slice((p - 1) * n, p * n), at: (p - 1) * n, nav: nav }; }
  function tabs(k, L) { return '<div class="tabs" role="group">' + L.map(function (x) { return '<button type="button" data-tab="' + k + ':' + esc(x[0]) + '"' + ((tab[k] || L[0][0]) === x[0] ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(x[1] || x[0]) + (x[2] === undefined ? '' : ' <b>' + x[2] + '</b>') + '</button>'; }).join('') + '</div>'; }
  function table(cls, H, rows, none) { return rows.length ? '<div class="scroll"><table class="t ' + cls + '"><thead><tr>' + H.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' : '<p class="none">' + none + '</p>'; }
  function tds(L) { return '<tr>' + L.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }
  // 목록 화면 하나로 슬라이드·팝업·의료진·게시판을 다룬다. f: [칸, 이름, 종류, 선택지/안내]
  var IMG = ['img', '사진', 'img'], ON = ['on', '홈페이지에 보이기', 'ck'];
  var C = {
    banners: { store: 'banners', h: '메인 슬라이드', sub: '첫 화면의 사진과 영상, 문구, 글꼴, 순서를 바꿉니다. 영상이 없으면 사진이 보입니다.', add: '새 슬라이드', order: 1, cols: [['종류', function (x) { return x.file ? '올린 영상' : x.yt ? '유튜브 영상' : '사진'; }]], name: function (x) { return x.title.replace(/\n/g, ' '); }, thumb: 1,
      f: [['title', '큰 글', 'area', '줄을 바꾸면 화면에서도 줄이 바뀝니다.', 1], ['text', '설명', 'area'], ['font', '글꼴', 'sel', [['gothic', '고딕'], ['serif', '명조']]], ['size', '글자 크기', 'sel', [['s', '작게'], ['m', '보통'], ['l', '크게']]], ['weight', '글자 굵기', 'sel', [['500', '보통'], ['700', '굵게'], ['800', '더 굵게']]], ['btn', '버튼 글자', 'text'], ['link', '버튼 주소', 'text', '예: /doctors/ 또는 https://'], ['yt', '유튜브 주소', 'text', '영상 파일을 올리면 파일이 먼저 나옵니다.'], ['file', '영상 파일(MP4, 100MB까지)', 'file'], IMG, ON], blank: { title: '', text: '', font: 'gothic', size: 'm', weight: '800', btn: '', link: '', yt: '', file: '', img: '', on: true } },
    popups: { store: 'popups', h: '팝업', sub: '첫 화면에 뜨는 사진 배너(최대 3장)와 맨 위에 보이는 한 줄 띠를 바꿉니다. 배너에는 오늘 하루 보지 않기 버튼이 붙습니다.', add: '팝업 추가', order: 1, name: function (x) { return (x.title || '사진 배너').replace(/\n/g, ' '); }, thumb: 1, cols: [['종류', function (x) { return x.img ? '사진 배너' : '글 팝업'; }], ['기간', term]],
      f: [['title', '제목', 'area'], ['text', '내용', 'area'], ['link', '누르면 열리는 주소', 'text', '예: /news/ 또는 https://'], IMG, ['from', '시작일', 'date'], ['to', '끝나는 날', 'date'], ON], blank: { title: '', text: '', link: '', img: '', from: '', to: '', on: true } },
    doctors: { store: 'doctors', h: '의료진', sub: '사진, 직함, 약력, 진료 요일을 바꾸면 첫 화면과 의료진 쪽이 바뀝니다. 약력은 증빙이 있는 내용만 적습니다. 다른 쪽 소개 문장에 적힌 이름은 저절로 바뀌지 않습니다.', add: '의료진 추가', order: 1, name: function (x) { return x.name + ' ' + x.role; }, thumb: 1, cols: [['진료 요일', function (x) { return x.days || '적기 전'; }]],
      f: [['name', '이름', 'text', '', 1], ['role', '직함', 'text', '', 1], ['kind', '면허·전문 분야', 'text', '예: 한의사'], ['part', '담당 검사', 'text'], ['days', '진료 요일', 'text', '예: 월·수·금 오전, 토요일'], ['career', '약력', 'lines', '한 줄에 하나씩 적습니다.'], IMG, ON], blank: { name: '', role: '', kind: '', part: '', days: '', career: [], img: '', on: true } },
    notice: { store: 'posts', h: '공지사항', sub: '병원 소식을 올립니다. 첫 화면에는 위에서부터 세 개가 보입니다.', add: '글쓰기', order: 1, name: function (x) { return x.title; }, cols: [['날짜', function (x) { return x.date; }]], page: '/news/',
      f: [['title', '제목', 'text', '', 1], ['date', '날짜', 'date', '', 1], ['text', '내용', 'area'], IMG, ['yt', '유튜브 주소', 'text'], ON], blank: { title: '', text: '', img: '', yt: '', on: true } },
    tv: { store: 'posts', h: '자연삶TV', sub: '유튜브 주소를 붙이거나 영상 파일을 올립니다. 제목에도 의료광고 기준이 적용됩니다.', add: '영상 올리기', order: 1, name: function (x) { return x.title; }, cols: [['날짜', function (x) { return x.date; }]], thumb: 1, page: '/tv/',
      f: [['title', '제목', 'text', '', 1], ['date', '날짜', 'date', '', 1], ['yt', '유튜브 주소', 'text'], ['file', '영상 파일(MP4, 100MB까지)', 'file'], ['img', '표지 사진', 'img', '유튜브 영상은 비워 두면 유튜브 표지를 씁니다.'], ON], blank: { title: '', yt: '', file: '', img: '', on: true } },
    stories: { store: 'posts', h: '치료 전후사례', sub: '홈페이지의 호전사례 쪽에 올라가고, 병원이 확인한 회원에게만 보입니다. 회원 전용이어도 의료광고로 볼 수 있어 심의와 환자 동의를 확인한 글만 저장됩니다.', add: '새 사례 등록', order: 1, cat: CAT, name: function (x) { return x.title; }, cols: [['분류', function (x) { return x.cat || CAT[0]; }], ['날짜', function (x) { return x.date; }]], page: '/stories/',
      f: [['title', '제목', 'text', '', 1], ['date', '날짜', 'date', '', 1], ['cat', '분류', 'sel', CAT.map(function (x) { return [x, x]; })], ['text', '내용', 'area'], IMG, ['ad', '의료광고 심의 또는 법률 확인을 마쳤습니다', 'ck'], ['agree', '환자의 서면 동의를 받았고 이름과 얼굴을 가렸습니다', 'ck'], ON], blank: { title: '', text: '', img: '', cat: CAT[0], ad: false, agree: false, on: true } }
  };
  function listOf(c, k, s) { s = s || load(); var L = s[c.store] || SEED[c.store]; return c.store === 'posts' ? L.filter(function (x) { return x.board === k; }) : L; }
  function state(k, y) {
    if (y.on === false) return y.wait ? '승인 대기' : '숨김';
    if (k === 'popups') { var t = today(); if (y.to && y.to < t) return '기간 끝남'; if (y.from && y.from > t) return '예정'; }
    return '보임';
  }
  function crud(k) {
    return function (s) {
      var c = C[k], A = listOf(c, k, s), E = EDITOR(), x = ed && ed.k === k ? (ed.id ? A.filter(function (y) { return y.id === ed.id; })[0] : Object.assign({ date: today() }, c.blank)) : null, L = A, now = tab[k];
      if (c.cat && now && now !== '전체') L = A.filter(function (y) { return (y.cat || c.cat[0]) === now; });
      var P = paged(k, L), H = ['번호'].concat(c.thumb ? ['사진'] : [], ['제목'], c.cols.map(function (z) { return z[0]; }), ['상태'], E ? [] : ['순서'], ['관리']);
      return head(c.h, c.sub + (c.page ? ' <a href="' + U(c.page) + 'index.html" target="_blank" rel="noopener">홈페이지에서 보기</a>' : '')) + (x ? form(c, x) : '<p class="bar"><button class="btn btn-p" data-new>' + c.add + '</button><span>모두 ' + A.length + '개, 승인 대기 ' + A.filter(function (y) { return y.wait; }).length + '개</span></p>') + '<p class="msg" role="status" id="cm"></p>' +
        (c.cat ? tabs(k, [['전체', '전체', A.length]].concat(c.cat.map(function (n) { return [n, n, A.filter(function (y) { return (y.cat || c.cat[0]) === n; }).length]; }))) : '') +
        table('cl', H, P.L.map(function (y) {
          var i = A.indexOf(y), im = c.thumb && (y.img ? src(y.img) : T.ytid(y.yt) ? 'https://i.ytimg.com/vi/' + T.ytid(y.yt) + '/mqdefault.jpg' : ''), id = esc(y.id), st = state(k, y), mine = !E || y.wait;
          return '<tr' + (y.on === false ? ' class="off"' : '') + '><td>' + (i + 1) + '</td>' + (c.thumb ? '<td>' + (im ? '<img src="' + esc(im) + '" alt="">' : '<span class="noimg">없음</span>') + '</td>' : '') + '<td class="nm-c"><b>' + esc(c.name(y)) + '</b></td>' + c.cols.map(function (z) { return '<td>' + esc(z[1](y)) + '</td>'; }).join('') + '<td>' + st + '</td>' +
            (E ? '' : '<td class="ord"><button class="linkish" data-up="' + id + '" aria-label="위로"' + (i ? '' : ' disabled') + '>▲</button><button class="linkish" data-dn="' + id + '" aria-label="아래로"' + (i < A.length - 1 ? '' : ' disabled') + '>▼</button></td>') +
            '<td class="act">' + (E ? '' : '<button class="linkish" data-hide="' + id + '">' + (y.on === false ? '보이기' : '숨기기') + '</button>') + (mine ? '<button class="linkish" data-ed="' + id + '">고치기</button>' : '관리자만') + (E ? '' : '<button class="linkish" data-rm="' + id + '">삭제</button>') + '</td></tr>';
        }), '올라온 내용이 없습니다.') + P.nav;
    };
  }
  function form(c, x) {
    return '<form class="fm" id="f-e"><h2>' + (ed.id ? '고치기' : c.add) + '</h2>' + c.f.filter(function (f) { return f[0] !== 'on' || !EDITOR(); }).map(function (f) {
      var n = f[0], v = n === 'on' && x.on === undefined ? true : x[n], t = f[1], h = typeof f[3] === 'string' && f[3] ? '<span class="hint">' + f[3] + '</span>' : '', q = f[4] ? ' required' : '';
      if (f[2] === 'area') return '<label class="wide">' + t + '<textarea name="' + n + '" rows="3"' + q + '>' + esc(v) + '</textarea>' + h + '</label>';
      if (f[2] === 'lines') return '<label class="wide">' + t + '<textarea name="' + n + '" rows="8">' + esc((v || []).join('\n')) + '</textarea>' + h + '</label>';
      if (f[2] === 'sel') return '<label>' + t + '<select name="' + n + '">' + f[3].map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
      if (f[2] === 'ck') return '<label class="ck wide"><input type="checkbox" name="' + n + '"' + (v ? ' checked' : '') + '> ' + t + '</label>';
      if (f[2] === 'img') return '<label>' + t + '<input type="file" name="' + n + '" accept="image/*">' + h + (v ? '<span class="hint">지금 사진이 있습니다. 새로 고르면 바뀝니다.</span>' : '') + '</label>' + (v ? '<label class="ck"><input type="checkbox" name="noimg"> 사진 빼기</label>' : '') + (c.store === 'banners' ? '<div class="wide lib"><b>사진 보관함에서 고르기</b><div>' + library().map(function (u, i) { return '<label><input type="radio" name="lib" value="' + i + '"><img src="' + esc(src(u)) + '" alt="보관함 사진 ' + (i + 1) + '"></label>'; }).join('') + '</div></div>' : '');
      if (f[2] === 'file') return '<label>' + t + '<input type="file" name="' + n + '" accept="video/mp4,video/webm">' + (v ? '<span class="hint">올린 영상이 있습니다.</span>' : '') + '</label>' + (v ? '<label class="ck"><input type="checkbox" name="nofile"> 올린 영상 빼기</label>' : '');
      return '<label>' + t + '<input type="' + (f[2] === 'date' ? 'date' : 'text') + '" name="' + n + '" value="' + esc(v) + '"' + q + ' maxlength="200">' + h + '</label>';
    }).join('') + (EDITOR() ? '<p class="wide hint">저장하면 승인 대기로 들어갑니다. 관리자가 확인한 뒤 홈페이지에 보입니다.</p>' : '') + '<p class="wide acts"><button class="btn btn-p">저장</button><button class="btn btn-o" type="button" data-cancel>취소</button></p><p class="msg" role="status"></p></form>';
  }
  function edit(k, what, fn) {
    var c = C[k]; return put(c.h + ' ' + what, function (s) {
      var all = s[c.store] || JSON.parse(JSON.stringify(SEED[c.store])), was = k === 'banners' ? all.map(function (b) { return b.img; }) : [];
      s[c.store] = fn(all, all.filter(function (x) { return c.store !== 'posts' || x.board === k; })) || all;
      was.forEach(function (u) { if (/^data:/.test(u) && !s.banners.some(function (b) { return b.img === u; }) && (s.photos = s.photos || []).indexOf(u) < 0) s.photos.unshift(u); }); if (s.photos) s.photos = s.photos.slice(0, 12);
    });
  }
  function crudBind(k) {
    var c = C[k]; if (!c) return;
    function by(L, id) { return L.filter(function (x) { return x.id === id; })[0]; }
    var ONE = '슬라이드는 한 장 이상 보여야 합니다.'; function last(x) { return k === 'banners' && x && x.on !== false && listOf(c, k).filter(function (y) { return y.on !== false; }).length < 2; }
    function re(t, no) { go(); say($('#cm'), t || OK, no); }
    var nb = $('[data-new]'); if (nb) nb.onclick = function () { ed = { k: k }; go(); $('#f-e input,#f-e textarea').focus(); };
    var cb = $('[data-cancel]'); if (cb) cb.onclick = function () { ed = null; go(); };
    all('[data-ed]').forEach(function (b) { b.onclick = function () { ed = { k: k, id: b.dataset.ed }; go(); window.scrollTo(0, 0); $('#f-e input,#f-e textarea').focus(); }; });
    all('[data-hide]').forEach(function (b) { b.onclick = function () { var h = by(listOf(c, k), b.dataset.hide); if (last(h)) return say($('#cm'), ONE, 1); if (k === 'stories' && h.on === false && !(h.ad && h.agree)) return say($('#cm'), '심의와 환자 동의를 모두 확인해야 보이게 할 수 있습니다.', 1); var ok = edit(k, '보이기 바꿈', function (L) { var x = by(L, b.dataset.hide); x.on = x.on === false; x.wait = false; }); re(ok ? '' : FULL, !ok); }; });
    all('[data-rm]').forEach(function (b) { b.onclick = function () { if (last(by(listOf(c, k), b.dataset.rm))) return say($('#cm'), ONE, 1); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 삭제'; return; } ed = null; var ok = edit(k, '삭제', function (L) { return L.filter(function (x) { return x.id !== b.dataset.rm; }); }); re(ok ? '삭제했습니다.' : FULL, !ok); }; });
    [['up', -1], ['dn', 1]].forEach(function (z) { all('[data-' + z[0] + ']').forEach(function (b) { b.onclick = function () { var id = b.dataset[z[0]], ok = edit(k, '순서 바꿈', function (A, L) { var i = L.indexOf(by(L, id)), o = L[i + z[1]]; if (!o) return; var p = A.indexOf(L[i]), q = A.indexOf(o), t = A[p]; A[p] = A[q]; A[q] = t; }); re(ok ? '순서를 바꿨습니다. 홈페이지를 새로 열면 보입니다.' : FULL, !ok); var n = $('[data-' + z[0] + '="' + id + '"]'); if (n && !n.disabled) n.focus(); }; }); });
    on('#f-e', function (d, m, f) {
      var old = ed.id ? by(listOf(c, k), ed.id) : null, x = Object.assign({}, old || Object.assign({ id: k[0] + Date.now() }, c.store === 'posts' ? { board: k } : {})), jobs = [], txt = [];
      c.f.forEach(function (q) { var n = q[0], v = d[n]; if (q[2] === 'ck') x[n] = !!v; else if (q[2] === 'lines') { x[n] = v.split(/\n/).map(function (t) { return t.trim(); }).filter(Boolean); txt.push(x[n].join(' , ')); } else if (q[2] !== 'img' && q[2] !== 'file') { x[n] = v.replace(/\r/g, '').trim(); if (/^(text|area)$/.test(q[2]) && !/^(link|yt)$/.test(n)) txt.push(x[n]); } });
      if (stop(m, txt.join(' . '))) return;
      if (x.link && !T.safe(x.link)) return say(m, '주소는 /doctors/ 또는 https:// 로 시작해야 합니다.', 1);
      if (x.yt && !T.ytid(x.yt)) return say(m, '유튜브 주소를 다시 확인해 주세요.', 1);
      if (x.from && x.to && x.from > x.to) return say(m, '끝나는 날이 시작일보다 빠릅니다.', 1);
      if (k === 'stories' && x.on && !(x.ad && x.agree)) return say(m, '심의와 환자 동의를 모두 확인해야 보이게 저장할 수 있습니다.', 1);
      if (EDITOR()) { if (old && !old.wait) return say(m, '승인 대기인 글만 고칠 수 있습니다.', 1); x.on = false; x.wait = true; } else if (x.on) x.wait = false;
      if (d.noimg) x.img = ''; if (d.lib) x.img = library()[+d.lib]; if (d.nofile) x.file = '';
      var im = f.elements.img && f.elements.img.files[0], vf = f.elements.file && f.elements.file.files[0];
      if (vf && vf.size > 104857600) return say(m, '영상은 100MB까지 올릴 수 있습니다.', 1);
      if (vf && !/^video\//.test(vf.type)) return say(m, '영상 파일을 올려 주세요.', 1);
      if (old && !x.on && last(old)) return say(m, ONE, 1);
      if (k === 'doctors' && !x.img && !im) return say(m, '사진을 올려 주세요.', 1);
      if (k === 'popups' && !x.title && !x.text && !x.img && !im) return say(m, '제목이나 그림 가운데 하나는 있어야 합니다.', 1);
      if (k === 'tv' && !x.yt && !x.file && !vf) return say(m, '유튜브 주소나 영상 파일을 넣어 주세요.', 1);
      if (im) jobs.push(new Promise(function (ok, no) { shrink(im, function (u) { if (!u) return no('사진을 읽지 못했습니다. JPG나 PNG로 올려 주세요.'); x.img = u; ok(); }); }));
      if (vf) jobs.push(T.putFile(x.id, vf).then(function () { x.file = x.id; }, function () { throw FULL; }));
      say(m, '저장하고 있습니다.');
      Promise.all(jobs).then(function () { var ok = edit(k, (old ? '고침: ' : '추가: ') + c.name(x), function (L) { if (old) L[L.indexOf(by(L, old.id))] = x; else if (c.store === 'posts') L.unshift(x); else L.push(x); }); if (!ok) return say(m, FULL, 1); ed = null; re(); }, function (e) { say(m, typeof e === 'string' ? e : FULL, 1); });
    });
  }

  // ---------- 화면 ----------
  var ST = ['신규', '연락함', '완료', '스팸'];
  function waits(s) { // 승인을 기다리는 글: [구분, 제목, 화면]
    var L = (s.drafts || []).filter(function (d) { return !d.ok; }).map(function (d) { return ['자주 묻는 질문', d.q, 'faq']; });
    ['doctors', 'notice', 'tv'].forEach(function (k) { listOf(C[k], k, s).forEach(function (x) { if (x.wait) L.push([C[k].h, C[k].name(x), k]); }); });
    (s.programs || []).forEach(function (x) { if (x.wait) L.push(['힐링 프로그램', x.name, 'programs']); }); (s.meals || []).forEach(function (x) { if (x.wait) L.push(['식단 사진', x.date + ' ' + x.type, 'meals']); });
    return L;
  }
  function checks(s) { return listOf(C.stories, 'stories', s).filter(function (x) { return x.wait || !(x.ad && x.agree); }).map(function (x) { return ['치료 전후사례', x.title + (x.ad ? '' : ' · 의료광고 확인 남음') + (x.agree ? '' : ' · 환자 동의 남음'), 'stories']; }); }
  function counts() { var s = load(), w = waits(s), n = { inbox: (s.inbox || []).filter(function (x) { return x.st === '신규'; }).length, members: (s.members || []).filter(function (x) { return !x.ok; }).length, stories: checks(s).length }; w.forEach(function (x) { n[x[2]] = (n[x[2]] || 0) + 1; }); return n; }
  function delta(a, b) { if (!b) return '<span class="dl">비교 값 없음</span>'; var p = Math.round((a - b) / b * 100); return '<span class="dl ' + (p > 0 ? 'up' : p < 0 ? 'dn' : '') + '">' + (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + Math.abs(p) + '%</span>'; }
  function kpi(t, a, b, u) { return '<div><span>' + t + '</span><b>' + num(a) + (u || '') + '</b>' + (b === undefined ? '' : '<em>그 전 7일 ' + num(b) + ' ' + delta(a, b) + '</em>') + '</div>'; }
  function nokpi(t, w) { return '<div class="nm"><span>' + t + '</span><b>미측정</b><em>' + w + '</em></div>'; }
  var NM = '<span class="nmc">미측정</span>', AIQ = ['서대문구 입원 한방병원', '암 치료 중 관리', '척추·관절과 교통사고', '자연삶한방병원 이름'], FIRST = '홈페이지를 연 뒤 첫 월요일 09:00에 처음 잽니다.';
  function mine(s) { var ev = s.events || [], c = function (t) { return ev.filter(function (e) { return e.t === t; }).length; }; return '쪽 보기 ' + c('view') + '번, 전화 누름 ' + c('tel') + '번, 카카오톡 누름 ' + c('kakao') + '번, 상담 신청 ' + c('ask') + '건'; }
  var EXNOTE = '<p class="none">예시라고 적힌 숫자는 화면을 보여 드리기 위한 값입니다. 실제 숫자는 홈페이지를 연 뒤부터 쌓입니다.</p>';
  function pend() { return '<details class="box"><summary>병원에 확인할 내용 ' + SEED.pending.length + '가지</summary><p class="hint">답을 받으면 홈페이지의 빨간 칸을 지웁니다.</p><div class="scroll"><table class="t"><thead><tr><th>구분</th><th>내용</th></tr></thead><tbody>' + SEED.pending.map(function (p) { return tds([esc(p[0]), esc(p[1])]); }).join('') + '</tbody></table></div></details>'; }
  function todoList(h, t, L, none) { return head(h, t) + '<p><a href="#home">대시보드로 돌아가기</a></p>' + table('', ['구분', '제목', '관리'], L.map(function (x) { return tds([esc(x[0]), esc(x[1]), '<a href="#' + x[2] + '">열기</a>']); }), none); }

  var R = {
    home: function (s) {
      var n = counts(), w = waits(s).length, c = checks(s).length, m = example(), D = m.days, V = { '오늘': D.slice(-1), '어제': D.slice(-2, -1), '7일': D.slice(-7), '30일': D.slice(-30), '90일': D.slice(-90), '전체': D }, now = tab.home, v = V[now].reduce(function (a, x) { return a + x; }, 0), miss = {};
      (s.events || []).forEach(function (e) { if (e.t === 'miss' && e.k) miss[e.k] = (miss[e.k] || 0) + 1; });
      function box(t, k, u, h) { return '<div class="do' + (k ? ' has' : '') + '"><span>' + t + '</span><b>' + k + '건</b><a href="#' + u + '">' + (h || '전체 보기') + '</a></div>'; }
      return head('대시보드', '연락할 분과 확인할 글을 먼저 보여 드립니다.') + '<h2>처리할 일</h2><div class="dos">' + box('상담 연락 대기', n.inbox, 'inbox') + box('글 승인 대기', w, 'waiting') + box('검수 대기', c, 'review') + '</div>' + (n.members ? '<p class="hint">확인을 기다리는 회원이 ' + n.members + '명 있습니다. <a href="#members">회원 보기</a></p>' : '') +
        '<h2>이용 현황' + EX + '</h2>' + tabs('home', Object.keys(V).map(function (k) { return [k]; })) +
        '<div class="kpis mon-k k5">' + kpi('방문', v) + kpi('쪽 보기', Math.round(v * 2.6)) + kpi('상담 신청', Math.round(v * .0226), undefined, '건') + kpi('전화 누름', Math.round(v * .11), undefined, '번') + kpi('카카오톡 누름', Math.round(v * .05), undefined, '번') + '</div>' + EXNOTE +
        '<div class="two-c"><div><h2>상담 버튼을 누른 곳, 최근 7일' + EX + '</h2>' + table('mon-t', ['위치', '전화', '카카오톡', '상담 신청'], m.btn.map(function (r) { return tds(r); }), '') + '</div><div><h2>검색했지만 답이 없던 말</h2>' + table('mon-t', ['비급여 찾기에 적은 말', '횟수'], Object.keys(miss).sort(function (a, b) { return miss[b] - miss[a]; }).slice(0, 10).map(function (k) { return tds([esc(k), miss[k]]); }), '아직 없습니다. 비급여 쪽에서 표에 없는 이름을 찾으면 여기에 모입니다.') + '</div></div>' +
        '<h2>홈페이지 고치기</h2><ul class="go">' + [['pages', '진료 페이지', '쪽마다 첫 문단과 질문'], ['banners', '메인 슬라이드', '사진, 영상, 문구, 순서'], ['popups', '팝업', '사진 배너와 한 줄 띠'], ['fees', '비급여', '금액과 공개 여부'], ['hours', '진료시간', '시간과 휴진 안내'], ['footer', '푸터', '주소와 사업자 정보']].map(function (x) { return '<li><a href="#' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></a></li>'; }).join('') + '</ul>' + pend();
    },
    waiting: function (s) { return todoList('글 승인 대기', '편집자가 올렸거나 아직 확인하지 않은 글입니다. 확인하기 전에는 홈페이지에 보이지 않습니다.', waits(s), '기다리는 글이 없습니다.'); },
    review: function (s) { return todoList('검수 대기', '의료광고 확인이나 환자 동의가 남은 사례입니다.', checks(s), '확인할 사례가 없습니다.'); },
    inbox: function (s) {
      var A = s.inbox || [], now = tab.inbox || '전체', L = now === '전체' ? A : A.filter(function (x) { return x.st === now; }), P = paged('inbox', L);
      return head('상담 신청', '홈페이지의 상담 전화 요청이 여기에 쌓입니다. 병명과 검사 결과는 받지 않습니다.') + tabs('inbox', [['전체', '전체', A.length]].concat(ST.map(function (t) { return [t, t, A.filter(function (x) { return x.st === t; }).length]; }))) +
        (A.length ? '<p class="bar"><button class="btn btn-o" type="button" data-csv>CSV 내려받기</button><button class="btn btn-o" type="button" data-dels>고른 신청 삭제</button></p>' : '') + '<p class="msg" role="status" id="cm"></p>' +
        table('ib', ['<input type="checkbox" data-all aria-label="모두 고르기">', '접수', '신청자', '신청 위치', '유입', '문의 내용', '상태', '메모', '삭제'], P.L.map(function (x) {
          var M = x.memo || [], op = tab.memo === String(x.no);
          return '<tr><td><input type="checkbox" data-pick="' + x.no + '" aria-label="' + esc(x.name) + ' 고르기"></td><td>' + esc(x.at) + '</td><td><b>' + esc(x.name) + '</b><br>' + esc(x.tel) + '</td><td>' + esc(x.where || '입원 안내') + '</td><td>' + esc(x.src || '기록 없음') + (x.link ? '<br>' + esc(linkName(s, x.link)) : '') + '</td><td>' + esc(x.topic) + '<br><span class="hint">통화 ' + esc(x.time) + '</span></td><td><select aria-label="상태" data-st="' + x.no + '">' + ST.map(function (o) { return '<option' + (o === x.st ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></td><td><button class="linkish" data-memo="' + x.no + '" aria-expanded="' + op + '">메모 ' + M.length + '</button></td><td><button class="linkish" data-del="' + x.no + '">삭제</button></td></tr>' +
            (op ? '<tr class="memo"><td></td><td colspan="8"><ul>' + M.map(function (z) { return '<li><span>' + esc(z.at) + (z.who ? ' · ' + esc(z.who) : '') + '</span>' + esc(z.t) + '</li>'; }).join('') + '</ul><form id="f-mm"><input name="t" maxlength="200" required aria-label="메모" placeholder="예: 오후 3시에 다시 전화"><button class="btn btn-p">메모 남기기</button><p class="msg" role="status"></p></form></td></tr>' : '');
        }), A.length ? '이 상태의 신청이 없습니다.' : '받은 신청이 없습니다. 입원 안내 쪽에서 시험으로 한 건 남겨 보실 수 있습니다.') + P.nav;
    },
    alerts: function (s) {
      var a = s.alert || {}, L = s.sent || [];
      function ck(n, t) { return '<label class="ck"><input type="checkbox" name="' + n + '"' + (a[n] ? ' checked' : '') + '> ' + t + '</label>'; }
      return head('알림 설정', '상담 신청이 들어오면 담당자에게 알리고, 신청한 분께 접수 안내를 보냅니다. 시안에서는 실제로 보내지 않고 기록만 남깁니다.') +
        '<form class="fm" id="f-a"><h2>담당자 알림</h2>' + ck('sk', '카카오 알림톡') + ck('ss', '문자') + '<label class="wide">받는 번호<input name="to" value="' + esc(a.to) + '" maxlength="13" inputmode="tel" placeholder="010-0000-0000"></label><h2>신청자 접수 안내</h2>' + ck('gk', '카카오 알림톡') + ck('gs', '문자') + '<p class="wide hint">보낼 글: 자연삶한방병원입니다. 상담 전화 요청을 접수했습니다. 진료시간에 전화드리겠습니다.</p><p class="wide acts"><button class="btn btn-p">저장</button><button class="btn btn-o" type="button" data-test="담당자 알림">담당자 알림 테스트</button><button class="btn btn-o" type="button" data-test="신청자 안내">신청자 안내 테스트</button></p><p class="msg" role="status"></p></form>' +
        '<h2>최근 발송 기록</h2><p class="hint">받는 번호는 가운데 자리를 가려서 남깁니다.</p>' + table('', ['시각', '종류', '방법', '받는 곳', '결과'], L.slice(0, 20).map(function (x) { return tds([esc(x.at), esc(x.kind), esc(x.ch), esc(x.to), esc(x.res)]); }), '보낸 기록이 없습니다.');
    },
    members: function (s) {
      var L = s.members || [], P = paged('members', L);
      return head('회원', '치료 전후사례를 볼 회원입니다. 확인한 회원만 글을 볼 수 있습니다.') + table('', ['이름', '이메일', '가입 방법', '구분', '가입일', '관리'], P.L.map(function (x) { return tds([esc(x.name), esc(x.email), '이메일', x.ok ? '확인함' : '확인 전', esc(x.at), '<button class="linkish" data-mok="' + esc(x.email) + '">' + (x.ok ? '확인 취소' : '확인하기') + '</button> <button class="linkish" data-mrm="' + esc(x.email) + '">삭제</button>']); }), '가입 신청이 없습니다. 호전사례 쪽에서 시험으로 신청해 보실 수 있습니다.') + P.nav;
    },
    banners: crud('banners'), doctors: crud('doctors'), notice: crud('notice'), tv: crud('tv'), stories: crud('stories'),
    popups: function (s) {
      var n = s.notice || {}, t = today(), st = !n.text ? '적기 전' : !n.on ? '숨김' : n.to && n.to < t ? '기간 끝남' : n.from && n.from > t ? '예정' : '보임';
      return crud('popups')(s) + '<form class="fm" id="f-n"><h2>한 줄 띠 <span class="st">' + st + '</span></h2><label class="wide">내용<input name="text" maxlength="60" value="' + esc(n.text) + '" placeholder="예: 1월 1일은 휴진입니다"></label><label>시작일<input type="date" name="from" value="' + esc(n.from) + '"></label><label>끝나는 날<input type="date" name="to" value="' + esc(n.to) + '"></label><label class="ck wide"><input type="checkbox" name="on"' + (n.on ? ' checked' : '') + '> 홈페이지에 보이기</label><button class="btn btn-p">한 줄 띠 저장</button><p class="msg" role="status"></p></form>';
    },
    pages: function (s) {
      var E = s.pages || {}, L = SEED.clinic, x = ed && ed.k === 'pages' ? L[ed.id] : null;
      if (x) {
        var e = E[x.url] || {}, faq = e.faq || x.faq;
        return head(esc(x.name), '저장하면 이 쪽의 문구가 바로 바뀝니다. 굵게 보일 말은 **별표 두 개**로 감쌉니다. <a href="' + U(x.url) + 'index.html" target="_blank" rel="noopener">홈페이지에서 보기</a>') +
          '<form class="fm" id="f-pg"><label class="wide">쪽 제목<input name="h1" maxlength="60" required value="' + esc(e.h1 || x.h1) + '"></label><label class="wide">첫 문단<textarea name="lead" rows="4" required>' + esc(e.lead || x.lead) + '</textarea><span class="hint">줄을 바꾸면 화면에서도 줄이 바뀝니다.</span></label><h2>자주 묻는 질문</h2><div class="wide" id="qs">' + faq.map(qrow).join('') + '</div><p class="wide"><button class="btn btn-o" type="button" data-qadd>질문 추가</button></p><p class="wide acts"><button class="btn btn-p">저장</button><button class="btn btn-o" type="button" data-cancel>목록으로</button>' + (E[x.url] ? '<button class="btn btn-o" type="button" data-pgback>처음 글로 되돌리기</button>' : '') + '</p><p class="msg" role="status"></p></form>';
      }
      var G = []; L.forEach(function (p) { if (G.indexOf(p.g) < 0) G.push(p.g); }); var now = tab.pages || '전체', M = L.filter(function (p) { return now === '전체' || p.g === now; }), P = paged('pages', M);
      return head('진료 페이지', '쪽마다 제목과 첫 문단, 자주 묻는 질문을 고칩니다. 의료광고에 걸릴 수 있는 말은 저장되지 않습니다.') + tabs('pages', [['전체', '전체', L.length]].concat(G.map(function (g) { return [g, g, L.filter(function (p) { return p.g === g; }).length]; }))) + '<p class="msg" role="status" id="cm"></p>' +
        table('', ['번호', '쪽', '묶음', '질문', '상태', '관리'], P.L.map(function (p) { var e = E[p.url]; return tds([L.indexOf(p) + 1, '<b>' + esc(p.name) + '</b>', esc(p.g), ((e && e.faq || p.faq).length || '없음'), e ? '고침 ' + esc(e.at) : '처음 글', '<button class="linkish" data-pged="' + L.indexOf(p) + '">고치기</button>']); }), '') + P.nav;
    },
    fees: function (s) {
      var A = feeRows(s), now = tab.fees || SEED.fees[0].name, t = key(tab.feeq || ''), L = A.filter(function (r) { return t ? r.k.indexOf(t) >= 0 : r.g === now; }), P = paged('fees', L), day = s.feeDate || SEED.feeDate;
      return head('비급여', '표에서 금액과 공개 여부를 고치거나 엑셀에서 저장한 CSV 파일을 올립니다. CSV는 첫 칸에 항목 이름, 둘째 칸에 금액을 넣습니다.') +
        '<form class="fm" id="f-c"><label>기준일<input type="date" name="date" value="' + esc(day) + '" required></label><label>CSV 파일<input type="file" name="csv" accept=".csv,text/csv"></label><button class="btn btn-p">저장</button><p class="msg" role="status"></p></form>' +
        '<details class="box add"' + (tab.feeadd ? ' open' : '') + '><summary>항목 추가</summary><form class="fm" id="f-fa"><label>항목<input name="n" maxlength="60" required></label><label>금액(원)<input name="v" maxlength="30" required placeholder="예: 50,000"></label><label>구분<select name="g">' + SEED.fees.map(function (g) { return '<option' + (g.name === now ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select></label><button class="btn btn-o">추가</button><p class="msg" role="status"></p></form></details>' +
        '<form id="f-s" class="bar"><label for="fs">항목 찾기</label><input id="fs" name="q" type="search" value="' + esc(tab.feeq || '') + '"><button class="btn btn-o">찾기</button></form>' + (t ? '<p class="hint">' + A.length + '개 가운데 ' + L.length + '개를 찾았습니다. 찾기 칸을 비우면 분류별로 보입니다.</p>' : tabs('fees', SEED.fees.map(function (g) { return [g.name, g.name, A.filter(function (r) { return r.g === g.name; }).length]; }))) +
        table('ft', ['번호', '항목', '구분', '금액(원)', '기준일', '공개', '관리'], P.L.map(function (r, i) { return '<tr data-k="' + esc(r.k) + '"' + (r.off ? ' class="off"' : '') + '><td>' + (P.at + i + 1) + '</td><td>' + esc(r.n) + '</td><td>' + esc(r.g) + '</td><td><input aria-label="' + esc(r.n) + ' 금액" data-o="' + esc(r.v) + '" value="' + esc(r.v) + '"></td><td>' + esc(day) + '</td><td><input type="checkbox" data-show aria-label="' + esc(r.n) + ' 공개"' + (r.off ? '' : ' checked') + '></td><td>' + (r.add ? '<button class="linkish" data-fdel="' + esc(r.k) + '">삭제</button>' : r.v !== r.o ? '처음 ' + esc(r.o) : '') + '</td></tr>'; }), '찾는 항목이 없습니다.') + P.nav + '<p class="hint">금액이나 공개 여부를 고친 뒤 위의 저장을 눌러 주세요. 다른 쪽으로 넘기기 전에 저장해야 남습니다.</p>';
    },
    hours: function (s) {
      var h = Object.assign({}, SEED.hours, s.hours), M = s.hoursMore || [];
      return head('진료시간', '진료시간과 휴진 안내를 바꿉니다. 운영할 때는 저장과 함께 검색엔진과 AI가 읽는 진료시간도 바뀝니다. 시안에서는 화면에 보이는 시간만 바뀝니다.') +
        '<form class="fm" id="f-h"><div class="wide scroll"><table class="t hr"><thead><tr><th>표시 이름</th><th>요일</th><th>시간</th><th>메모</th><th></th></tr></thead><tbody id="hrs">' + [['weekday', '평일', '월~금'], ['sat', '토요일', '토'], ['lunch', '점심시간', '매일'], ['sun', '일요일·공휴일', '일·공휴일']].map(function (k) { return '<tr><td>' + k[1] + '</td><td>' + k[2] + '</td><td><input name="' + k[0] + '" aria-label="' + k[1] + ' 시간" value="' + esc(h[k[0]]) + '" required></td><td></td><td></td></tr>'; }).join('') + M.map(hrow).join('') + '</tbody></table></div><p class="wide"><button class="btn btn-o" type="button" data-hadd>줄 추가</button></p><label class="wide">휴게·휴진 안내<input name="note" maxlength="100" value="' + esc(s.hoursNote) + '" placeholder="예: 설 연휴 진료 여부는 전화로 확인해 주세요"></label><button class="btn btn-p">저장</button><p class="msg" role="status"></p></form><p class="hint">하루만 쉬는 날은 <a href="#popups">팝업의 한 줄 띠</a>로 알리실 수 있습니다.</p>';
    },
    footer: function (s) {
      var f = Object.assign({}, SEED.foot, s.foot);
      return head('푸터', '홈페이지 맨 아래의 병원 정보를 바꿉니다. 전화번호를 바꾸면 모든 쪽의 전화 버튼과 문장 속 번호도 바뀝니다. 오시는 길 쪽의 주소와 약도는 따로 고쳐야 합니다.') +
        '<form class="fm" id="f-f"><label>의료기관 이름<input name="name" maxlength="40" required value="' + esc(f.name) + '"></label><label>대표자<input name="ceo" maxlength="20" required value="' + esc(f.ceo) + '"></label><label class="wide">주소<input name="addr" maxlength="100" required value="' + esc(f.addr) + '"></label><label>전화<input name="tel" maxlength="13" required value="' + esc(f.tel) + '"></label><label>사업자등록번호<input name="biz" maxlength="12" required value="' + esc(f.biz) + '"></label><button class="btn btn-p">저장</button><p class="msg" role="status"></p></form>';
    },
    meals: function (s) {
      return head('식단 사진', '사진 한 장과 날짜만 있으면 됩니다. 휴대폰에서 찍은 사진도 자동으로 크기를 줄입니다.') + '<form class="fm" id="f-m"><label>사진<input type="file" name="img" accept="image/*" required></label><label>날짜<input type="date" name="date" value="' + today() + '" required></label><label>식사<select name="type"><option>조식</option><option selected>중식</option><option>석식</option></select></label><button class="btn btn-p">식단 올리기</button><p class="msg" role="status"></p></form><h2>올린 식단</h2><div class="mthumb">' + (s.meals || []).map(function (m, i) { return '<div><img src="' + esc(m.img) + '" alt=""><span>' + esc(m.date + ' ' + m.type) + (m.on === false ? ' · 승인 대기' : '') + '</span> ' + (m.on === false && !EDITOR() ? '<button class="linkish" data-mshow="' + i + '">보이기</button> ' : '') + (EDITOR() && !m.wait ? '' : '<button class="linkish" data-mdel="' + i + '">내리기</button>') + '</div>'; }).join('') + SEED.meals.map(function (m) { return '<div><img src="' + root + 'img/meal-' + m[0] + '.jpg" alt=""><span>' + m[1] + ' ' + m[2] + '</span></div>'; }).join('') + '</div>';
    },
    programs: function (s) {
      var L = (s.programs || []).concat(SEED.programs.map(function (p) { return { date: p[1], name: p[2] }; })), N = (s.programs || []).length;
      return head('힐링 프로그램', '수업 이름과 날짜, 사진을 올립니다. 환자 얼굴이 보이는 사진은 동의를 받은 뒤 올립니다.') + '<form class="fm" id="f-p"><label>날짜<input type="date" name="date" value="' + today() + '" required></label><label>수업 이름<input name="name" maxlength="40" required></label><label>사진<input type="file" name="img" accept="image/*"></label><label class="ck"><input type="checkbox" name="agree"> 사진에 나온 분의 동의를 받았습니다</label><button class="btn btn-p">수업 올리기</button><p class="msg" role="status"></p></form><h2>지난 수업</h2>' + table('', ['날짜', '수업', '상태', '관리'], L.map(function (p, i) { return tds([esc(p.date), esc(p.name), p.on === false ? '승인 대기' : '보임', i < N ? (p.on === false && !EDITOR() ? '<button class="linkish" data-pshow="' + i + '">보이기</button> ' : '') + (EDITOR() && !p.wait ? '' : '<button class="linkish" data-pdel="' + i + '">내리기</button>') : '']); }), '');
    },
    faq: function (s) {
      return head('자주 묻는 질문', '새 질문과 답을 초안으로 저장합니다. 원장님 확인함으로 바꾸면 자주 묻는 질문 쪽에 나옵니다. 진료 쪽의 질문은 진료 페이지에서 고칩니다.') + '<form class="fm" id="f-q"><label class="wide">질문<input name="q" required maxlength="80"></label><label class="wide">답<textarea name="a" rows="4" required></textarea></label><button class="btn btn-p">초안 저장</button><p class="msg" role="status"></p></form>' + (s.drafts || []).map(function (d, i) { return '<div class="card"><p class="q">' + esc(d.q) + '<span class="st' + (d.ok ? ' ok' : '') + '">' + (d.ok ? '원장님 확인함' : '승인 대기') + '</span></p><p>' + esc(d.a) + '</p>' + (d.ok || EDITOR() ? '' : '<button class="btn btn-o" data-ok="' + i + '">원장님 확인함으로 바꾸기</button> ') + (d.ok && EDITOR() ? '' : '<button class="linkish" data-qdel="' + i + '">지우기</button>') + '</div>'; }).join('') +
        '<h2>올라간 질문</h2>' + table('', ['묶음', '질문'], [].concat.apply([], SEED.faq.map(function (g) { return g.items.map(function (x) { return tds([esc(g.h), esc(x[0])]); }); })), '');
    },
    links: function (s) {
      var L = s.links || [], ev = s.events || [], P = paged('links', L);
      return head('홍보 링크', '블로그와 인스타그램, 문자에 걸 주소를 만듭니다. 링크마다 방문한 수와 30일 안에 들어온 상담 신청을 셉니다.') +
        '<form class="fm" id="f-l"><label>링크 이름<input name="name" maxlength="30" required placeholder="예: 블로그 12월 식단 글"></label><label>들어갈 쪽<select name="page">' + SEED.pages.map(function (p) { return '<option value="' + esc(p[0]) + '">' + esc(p[0] === '/' ? '홈' : p[1]) + '</option>'; }).join('') + '</select></label><button class="btn btn-p">링크 만들기</button><p class="msg" role="status"></p></form><p class="msg" role="status" id="cm"></p>' +
        table('', ['이름', '들어갈 쪽', '주소', '방문', '상담 신청', '관리'], P.L.map(function (x) { return tds(['<b>' + esc(x.name) + '</b><br><span class="hint">' + esc(x.at) + '</span>', esc(pageName(x.page)), '<span class="url">' + esc(linkUrl(x)) + '</span>', ev.filter(function (e) { return e.t === 'visit' && e.k === x.id; }).length, (s.inbox || []).filter(function (e) { return e.link === x.id; }).length, '<button class="linkish" data-lcopy="' + x.id + '">주소 복사</button> <button class="linkish" data-ldel="' + x.id + '">삭제</button>']); }), '만든 링크가 없습니다.') + P.nav + '<p class="hint">시안에서는 이 브라우저로 들어온 방문과 신청만 셉니다.</p>';
    },
    connect: function () {
      return head('외부 연동(그로스AX)', '방문과 접수 숫자를 그로스AX로 보내, 매달 성과를 함께 보는 데 쓰는 연결입니다.') +
        '<h2>열쇠</h2>' + table('', ['번호', '이름', '권한', '상태', '마지막 사용', '만든 날', '관리'], [], '만든 열쇠가 없습니다.') + '<p><button class="btn btn-o" type="button" disabled>새 열쇠 만들기</button></p><p class="hint">시안에는 서버가 없어 열쇠를 만들 수 없습니다. 홈페이지를 연 뒤 이 화면에서 병원 관리자가 직접 만드시면 됩니다. 열쇠는 만들 때 한 번만 보입니다.</p>' +
        '<h2>보내는 내용</h2>' + table('', ['항목', '내용'], [['방문', '날짜, 본 쪽, 들어온 경로별 횟수'], ['상담 신청', '날짜와 상태별 건수'], ['버튼 누름', '전화와 카카오톡 버튼을 누른 횟수'], ['검색 등록', '구글, 네이버, 빙에 등록된 쪽'], ['AI 답변', '정해 둔 질문에 병원 이름이나 홈페이지 주소가 나온 횟수']].map(tds), '') + '<p class="hint">신청한 분의 이름과 연락처, 문의 내용, 회원 정보는 보내지 않습니다.</p>' +
        '<h2>최근 그로스AX 변경 기록</h2><p class="none">변경한 기록이 없습니다.</p>';
    },
    log: function (s) { var L = s.log || [], P = paged('log', L); return head('변경 기록', '관리자에서 바꾼 내용이 최근 순서로 남습니다.') + table('', ['시각', '누가', '내용'], P.L.map(function (x) { return tds([esc(x.at), esc(x.who || '관리자'), esc(x.what)]); }), '아직 바꾼 내용이 없습니다.') + P.nav; },
    accounts: function () { return head('계정', '계정은 관리자와 편집자로 나눕니다. 시안에서는 비밀번호 없이 둘 다 들어가 보실 수 있습니다.') + table('', ['할 수 있는 일', '관리자', '편집자'], [['콘텐츠 초안 쓰고 고치기', '가능', '가능'], ['글 공개, 숨김, 삭제', '가능', '불가'], ['상담 신청과 회원 보기', '가능', '불가'], ['검색·유입과 홍보 링크', '가능', '불가'], ['홈페이지 설정', '가능', '불가']].map(tds), '') + '<p class="hint">운영할 때는 사람마다 계정을 만들고, 비밀번호와 로그인 기록을 서버에 둡니다.</p>'; },
    monitor: function (s) {
      var m = example(), now = location.hash.split('/')[1] || 'sum', TB = [['sum', '한눈에'], ['visit', '방문'], ['ai', 'AI 답변'], ['posts', '글'], ['check', '점검·연동']], diff = Math.round((m.w[0] - m.p[0]) / m.p[0] * 100), max = Math.max.apply(null, m.days.slice(-30));
      function bars(D, dark) { return '<div class="bars" role="img" aria-label="날짜별 방문 막대, 예시">' + D.map(function (v, i) { return '<i class="' + (i < D.length - dark ? 'o' : '') + '" style="height:' + Math.round(v / max * 100) + '%" title="' + v + '회"></i>'; }).join('') + '</div><p class="barx"><span>' + D.length + '일 전</span><span>진한 막대가 최근 ' + dark + '일</span><span>오늘</span></p>'; }
      var B = {
        sum: function () {
          return '<p class="lead1">최근 7일 방문은 <b>' + num(m.w[0]) + '회</b>로 ' + (diff ? '지난주보다 ' + Math.abs(diff) + '% ' + (diff < 0 ? '줄었습니다' : '늘었습니다') : '지난주와 비슷합니다') + '.' + EX + '</p>' + EXNOTE + '<h2>최근 7일</h2><div class="kpis mon-k k4">' + kpi('사이트 방문' + EX, m.w[0], m.p[0], '회') + kpi('검색으로 온 방문' + EX, m.src[0][1] + m.src[1][1], m.src[0][2] + m.src[1][2], '회') + nokpi('챗GPT 추천율', FIRST) + kpi('상담 신청' + EX, m.w[2], m.p[2], '건') + '</div>' +
            '<p class="now"><b>지금 볼 것</b> 병원에 확인할 내용 ' + SEED.pending.length + '가지가 남아 있습니다. <a href="#home">대시보드에서 보기</a></p>' +
            '<div class="two-c"><div><h2>하루 방문, 14일' + EX + '</h2>' + bars(m.days.slice(-14), 7) + '</div><div><h2>들어온 경로, 최근 7일' + EX + '</h2>' + table('mon-t', ['경로', '방문'], m.src.map(function (r) { return tds([r[0], num(r[1])]); }), '') + '</div></div>' +
            '<h2>AI 엔진별 결과</h2>' + table('mon-t', ['엔진', '채택', '인용', '추천'], ['챗GPT', '제미나이', '클로드'].map(function (e) { return tds([e, NM, NM, NM]); }), '') + '<p class="hint">' + FIRST + ' 채택은 답을 만들 때 홈페이지를 읽은 경우, 인용은 답에 홈페이지 주소가 붙은 경우, 추천은 병원 이름이 나온 경우입니다.</p><h2>진행 중인 시험</h2><p class="none">진행 중인 시험이 없습니다.</p>';
        },
        visit: function () {
          var D = m.days.slice(-30), d0 = Date.now() + 9 * 36e5;
          return '<h2>30일 방문' + EX + '</h2>' + bars(D, 7) + '<h2>들어온 경로 자세히' + EX + '</h2>' + table('mon-t', ['경로', '최근 7일', '그 전 7일', '변화'], m.src.map(function (r) { return tds([r[0], num(r[1]), num(r[2]), delta(r[1], r[2])]); }), '') +
            '<h2>날짜별 방문' + EX + '</h2><div class="tall">' + table('mon-t', ['날짜', '방문', '쪽 보기'], D.map(function (v, i) { return tds([new Date(d0 - (29 - i) * 864e5).toISOString().slice(0, 10), num(v), num(Math.round(v * 2.6))]); }).reverse(), '') + '</div>' +
            '<h2>검색어별 유입</h2><p class="none">미측정. 구글과 네이버 검색 관리 도구를 연결하면 다음 날부터 나옵니다.</p><h2>이 브라우저의 실제 기록</h2><p class="hint">' + mine(s) + '</p>';
        },
        ai: function () {
          return '<h2>AI 답에 나오기까지</h2><div class="kpis mon-k k4">' + [['검색', 'AI가 홈페이지를 찾음'], ['채택', '답을 만들 때 읽음'], ['인용', '답에 홈페이지 주소가 붙음'], ['추천', '답에 병원 이름이 나옴']].map(function (x) { return nokpi(x[0], x[1]); }).join('') + '</div><p class="hint">' + FIRST + '</p><h2>질문별 결과</h2>' + table('mon-t', ['질문 묶음', '챗GPT', '제미나이', '클로드'], AIQ.map(function (n) { return tds([n, NM, NM, NM]); }), '') + '<h2>우리 대신 출처가 된 곳</h2><p class="none">미측정. ' + FIRST + '</p>';
        },
        posts: function () {
          return '<h2>많이 본 쪽, 최근 7일' + EX + '</h2>' + table('mon-t', ['쪽', '조회'], m.top.map(function (r) { return tds([r[0], num(r[1])]); }), '') + '<h2>검색에 등록된 쪽</h2>' + table('mon-t', ['검색엔진', '등록된 쪽', '전체'], ['구글', '네이버', '빙'].map(function (e) { return tds([e, NM, SEED.pages.length + '쪽']); }), '') + '<p class="hint">홈페이지를 연 뒤 매주 월요일 09:00에 셉니다.</p><h2>자동으로 쓴 글</h2><p class="none">자동으로 쓴 글이 없습니다.</p>';
        },
        check: function () {
          return '<h2>검색과 AI가 읽을 준비</h2>' + table('', ['점검', '상태'], [['글자로 읽히는 쪽', SEED.pages.length + '쪽 모두 준비'], ['질문과 답 구조 정보', '준비'], ['사이트맵과 AI 안내 파일', '준비, 열 때 적용'], ['검색 로봇 허용', '시안이라 막아 둠, 열 때 허용'], ['병원 확인이 남은 내용', SEED.pending.length + '가지']].map(tds), '') + '<h2>그로스AX가 보낸 고칠 것</h2><p class="none">받은 내용이 없습니다.</p><h2>그로스AX에서 받는 자료</h2>' + table('', ['자료', '받은 때'], [['AI 답변 측정', '연결 전'], ['검색 등록 현황', '연결 전'], ['검색어별 유입', '연결 전']].map(tds), '') + '<p class="hint">연결은 <a href="#connect">외부 연동(그로스AX)</a>에서 합니다.</p>';
        }
      };
      if (!B[now]) now = 'sum';
      return head('검색·유입', '최근 7일과 그 전 7일을 비교합니다. 아직 재지 못한 칸은 0이 아니라 미측정으로 적습니다.') + '<nav class="tabs" aria-label="검색·유입 구분">' + TB.map(function (t) { return '<a href="#monitor/' + t[0] + '"' + (t[0] === now ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '</nav>' + B[now]();
    }
  };
  function qrow(q) { q = q || ['', '']; return '<div class="qr"><label>질문<input data-q maxlength="100" value="' + esc(q[0]) + '"></label><label>답<textarea data-a rows="3">' + esc(q[1]) + '</textarea></label><button class="linkish" type="button" data-qrm>이 질문 빼기</button></div>'; }
  function hrow(x) { x = x || {}; return '<tr data-more><td><input data-h="label" maxlength="20" aria-label="표시 이름" value="' + esc(x.label) + '"></td><td><input data-h="days" maxlength="20" aria-label="요일" value="' + esc(x.days) + '"></td><td><input data-h="time" maxlength="20" aria-label="시간" value="' + esc(x.time) + '"></td><td><input data-h="memo" maxlength="40" aria-label="메모" value="' + esc(x.memo) + '"></td><td><button class="linkish" type="button" data-hrm>빼기</button></td></tr>'; }
  function feeRows(s) { var F = s.fees || {}, O = s.feeOff || {}, L = []; SEED.fees.forEach(function (g) { g.rows.forEach(function (r) { var k = key(r[0]); L.push({ g: g.name, n: r[0], k: k, o: r[1], v: F[k] || r[1], off: O[k] }); }); (s.feeAdd || []).forEach(function (a) { if (a.g === g.name) { var k = key(a.n); L.push({ g: g.name, n: a.n, k: k, o: a.v, v: a.v, off: O[k], add: 1 }); } }); }); return L; }
  function pageName(u) { var p = SEED.pages.filter(function (x) { return x[0] === u; })[0]; return u === '/' ? '홈' : p ? p[1] : u; }
  function linkUrl(x) { return new URL(U(x.page) + (location.protocol === 'file:' ? 'index.html' : '') + '?l=' + x.id, location.href).href; }
  function linkName(s, id) { var x = (s.links || []).filter(function (l) { return l.id === id; })[0]; return x ? x.name : '지운 링크'; }
  function mask(t) { return String(t || '').replace(/^(\d{2,4})-?\d{3,4}-?(\d{4})$/, '$1-****-$2'); }
  function example() { // 씨앗을 고정해 열 때마다 같은 예시 값
    var x = 749950; function r() { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }
    var days = []; for (var i = 0; i < 120; i++) days.push(Math.round((i % 7 === 5 ? 14 : 34) + r() * 18));
    var sum = function (a, b) { return days.slice(a, b).reduce(function (t, v) { return t + v; }, 0); }, w = sum(113, 120), p = sum(106, 113);
    return { days: days, w: [w, Math.round(w * 2.6), 6, Math.round(w * .11), Math.round(w * .05)], p: [p, Math.round(p * 2.5), 4, Math.round(p * .12), Math.round(p * .04)],
      src: [['네이버 검색', .44, .47], ['구글 검색', .16, .15], ['AI 답변', .05, .03], ['기타(빙·다음·SNS·광고)', .13, .13], ['직접·앱·내부', .22, .22]].map(function (z) { return [z[0], Math.round(w * z[1]), Math.round(p * z[2])]; }),
      btn: [['휴대폰 아래 고정 버튼', 14, 7, 0], ['쪽 아래 상담 안내', 9, 6, 0], ['입원 안내 신청 양식', 0, 0, 6], ['맨 위 전화번호', 6, 0, 0]],
      top: [['홈', .27], ['입원 안내', .15], ['암 치료 중 관리', .13], ['비급여 진료비', .11], ['의료진', .09]].map(function (z) { return [z[0], Math.round(w * 2.6 * z[1])]; }) };
  }

  function shrink(file, cb) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { var k = Math.min(1, 1000 / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); cb(c.toDataURL('image/jpeg', .8)); }; im.onerror = function () { cb(null); }; im.src = u; }
  function on(id, fn) { var f = $(id); if (f) f.addEventListener('submit', function (e) { e.preventDefault(); fn(data(f), f.querySelector('.msg'), f); }); }
  function done(m, ok) { say(m, ok ? OK : FULL, !ok); }
  function sure(b) { if (b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = '한 번 더 누르면 삭제'; return false; }
  function each(q, fn) { all(q).forEach(function (b) { b.onclick = function () { fn(b); }; }); }
  var TIME = /^([01]\d|2[0-3]):[0-5]\d ?[–~-] ?([01]\d|2[0-3]):[0-5]\d$/, MONEY = /^[\d,]+( ?~ ?[\d,]+)?$/;
  function bind(k) {
    each('[data-tab]', function (b) { var i = b.dataset.tab.indexOf(':'), n = b.dataset.tab.slice(0, i); tab[n] = b.dataset.tab.slice(i + 1); pgno[n] = 1; go(); });
    each('[data-pg]', function (b) { var z = b.dataset.pg.split(':'); pgno[z[0]] = +z[1]; go(); window.scrollTo(0, 0); });
    // 고객
    each('[data-memo]', function (b) { tab.memo = tab.memo === b.dataset.memo ? '' : b.dataset.memo; go(); var i = $('#f-mm input'); if (i) i.focus(); });
    on('#f-mm', function (d, m) { if (!d.t.trim()) return; if (!put('상담 신청에 메모 남김', function (s) { s.inbox.forEach(function (x) { if (String(x.no) === tab.memo) (x.memo = x.memo || []).push({ at: new Date().toLocaleString('ko-KR'), who: role(), t: d.t.trim() }); }); })) return say(m, FULL, 1); go(); });
    all('[data-st]').forEach(function (e) { e.onchange = function () { put('상담 신청 상태: ' + e.value, function (s) { s.inbox.forEach(function (x) { if (x.no == e.dataset.st) x.st = e.value; }); }); go(); }; });
    each('[data-del]', function (b) { if (!sure(b)) return; put('상담 신청 한 건 삭제', function (s) { s.inbox = s.inbox.filter(function (x) { return x.no != b.dataset.del; }); }); go(); });
    var al = $('[data-all]'); if (al) al.onchange = function () { all('[data-pick]').forEach(function (c) { c.checked = al.checked; }); };
    each('[data-dels]', function (b) { var P = all('[data-pick]').filter(function (c) { return c.checked; }).map(function (c) { return c.dataset.pick; }); if (!P.length) return say($('#cm'), '삭제할 신청을 먼저 골라 주세요.', 1); if (b.dataset.sure !== P.join()) { b.dataset.sure = P.join(); return say($('#cm'), P.length + '건을 삭제합니다. 되돌릴 수 없습니다. 한 번 더 눌러 주세요.', 1); } put('상담 신청 ' + P.length + '건 삭제', function (s) { s.inbox = s.inbox.filter(function (x) { return P.indexOf(String(x.no)) < 0; }); }); go(); say($('#cm'), P.length + '건을 삭제했습니다.'); });
    each('[data-csv]', function () { var s = load(), now = tab.inbox || '전체', q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, L = [['접수', '이름', '연락처', '신청 위치', '유입', '홍보 링크', '상담 내용', '통화 시간', '상태', '메모']].concat((s.inbox || []).filter(function (x) { return now === '전체' || x.st === now; }).map(function (x) { return [x.at, x.name, x.tel, x.where, x.src, x.link ? linkName(s, x.link) : '', x.topic, x.time, x.st, (x.memo || []).map(function (z) { return z.t; }).join(' / ')]; })), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + L.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv' })); a.download = '상담신청_' + today() + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); put('상담 신청 CSV 내려받음', function () {}); });
    on('#f-a', function (d, m) { if ((d.sk || d.ss) && !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(d.to.trim())) return say(m, '알림을 받을 번호를 적어 주세요.', 1); say(m, put('알림 설정 저장', function (s) { s.alert = { sk: !!d.sk, ss: !!d.ss, gk: !!d.gk, gs: !!d.gs, to: d.to.trim() }; }) ? '저장했습니다.' : FULL); });
    each('[data-test]', function (b) { var g = b.dataset.test === '신청자 안내', a = load().alert || {}, ch = [g ? a.gk && '카카오 알림톡' : a.sk && '카카오 알림톡', g ? a.gs && '문자' : a.ss && '문자'].filter(Boolean); if (!ch.length) return say($('#f-a .msg'), '보낼 방법을 고르고 저장한 뒤 눌러 주세요.', 1); if (!/^0\d/.test(a.to || '')) return say($('#f-a .msg'), '시험을 받을 번호를 적고 저장해 주세요.', 1); put(b.dataset.test + ' 테스트', function (s) { s.sent = ch.map(function (c) { return { at: new Date().toLocaleString('ko-KR'), kind: b.dataset.test + ' 테스트', ch: c, to: mask(a.to), res: '시안이라 보내지 않음' }; }).concat(s.sent || []).slice(0, 100); }); go(); say($('#f-a .msg'), '시안이라 실제로 보내지는 않았습니다. 아래 기록에 남겼습니다.'); });
    each('[data-mok]', function (b) { put('회원 확인 바꿈', function (s) { s.members.forEach(function (x) { if (x.email === b.dataset.mok) x.ok = !x.ok; }); }); go(); });
    each('[data-mrm]', function (b) { if (!sure(b)) return; put('회원 삭제', function (s) { s.members = s.members.filter(function (x) { return x.email !== b.dataset.mrm; }); }); go(); });
    // 콘텐츠
    var DR = EDITOR() ? { on: false, wait: true } : {};
    on('#f-m', function (d, m, f) { shrink(f.elements.img.files[0], function (img) { if (!img) return say(m, '사진을 읽지 못했습니다. JPG나 PNG로 올려 주세요.', 1); if (!put('식단 사진 올림: ' + d.date + ' ' + d.type, function (s) { s.meals = s.meals || []; s.meals.unshift(Object.assign({ img: img, date: d.date, type: d.type }, DR)); })) return say(m, FULL, 1); go(); say($('#f-m .msg'), DR.wait ? '승인 대기로 올렸습니다.' : OK); }); });
    on('#f-p', function (d, m, f) {
      if (stop(m, d.name)) return; var im = f.elements.img.files[0]; if (im && !d.agree) return say(m, '사진에 나온 분의 동의를 확인해 주세요. 사람이 없는 사진도 확인란을 눌러 주시면 됩니다.', 1);
      var fin = function (u) { if (im && !u) return say(m, '사진을 읽지 못했습니다. JPG나 PNG로 올려 주세요.', 1); if (!put('프로그램 올림: ' + d.name, function (s) { s.programs = s.programs || []; s.programs.unshift(Object.assign({ date: d.date, name: d.name, img: u || '' }, DR)); })) return say(m, FULL, 1); go(); say($('#f-p .msg'), DR.wait ? '승인 대기로 올렸습니다.' : OK); };
      if (im) shrink(im, fin); else fin('');
    });
    on('#f-q', function (d, m) { if (stop(m, d.q + ' ' + d.a)) return; put('질문 초안: ' + d.q, function (s) { s.drafts = s.drafts || []; s.drafts.unshift({ q: d.q, a: d.a }); }); go(); });
    each('[data-pshow]', function (b) { put('프로그램 보이기', function (s) { var x = s.programs[+b.dataset.pshow]; delete x.on; delete x.wait; }); go(); });
    each('[data-mshow]', function (b) { put('식단 사진 보이기', function (s) { var x = s.meals[+b.dataset.mshow]; delete x.on; delete x.wait; }); go(); });
    each('[data-pdel]', function (b) { put('프로그램 기록 내림', function (s) { s.programs.splice(+b.dataset.pdel, 1); }); go(); });
    each('[data-mdel]', function (b) { put('식단 사진 내림', function (s) { s.meals.splice(+b.dataset.mdel, 1); }); go(); });
    each('[data-qdel]', function (b) { if (!sure(b)) return; put('질문 초안 지움', function (s) { s.drafts.splice(+b.dataset.qdel, 1); }); go(); });
    each('[data-ok]', function (b) { put('질문 원장님 확인', function (s) { s.drafts[+b.dataset.ok].ok = true; }); go(); });
    // 분석
    on('#f-l', function (d, m) { if (stop(m, d.name)) return; put('홍보 링크 만듦: ' + d.name, function (s) { (s.links = s.links || []).unshift({ id: Date.now().toString(36), name: d.name.trim(), page: d.page, at: today() }); }); go(); say($('#cm'), '링크를 만들었습니다. 주소를 복사해 쓰시면 됩니다.'); });
    each('[data-lcopy]', function (b) { var x = load().links.filter(function (l) { return l.id === b.dataset.lcopy; })[0], u = linkUrl(x), no = function () { say($('#cm'), '복사하지 못했습니다. 표의 주소를 직접 복사해 주세요.', 1); }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { say($('#cm'), '주소를 복사했습니다.'); }, no); else no(); });
    each('[data-ldel]', function (b) { if (!sure(b)) return; put('홍보 링크 삭제', function (s) { s.links = s.links.filter(function (l) { return l.id !== b.dataset.ldel; }); }); go(); });
    // 홈페이지 설정
    each('[data-pged]', function (b) { ed = { k: 'pages', id: +b.dataset.pged }; go(); window.scrollTo(0, 0); });
    if (k === 'pages' && ed) {
      var x = SEED.clinic[ed.id], rm = function () { each('[data-qrm]', function (b) { b.closest('.qr').remove(); }); }; rm();
      $('[data-cancel]').onclick = function () { ed = null; go(); };
      each('[data-qadd]', function () { $('#qs').insertAdjacentHTML('beforeend', qrow()); rm(); all('[data-q]').pop().focus(); });
      each('[data-pgback]', function () { put('진료 페이지 처음 글로: ' + x.name, function (s) { delete s.pages[x.url]; }); ed = null; go(); say($('#cm'), '처음 글로 되돌렸습니다.'); });
      on('#f-pg', function (d, m) {
        var faq = all('.qr').map(function (q) { return [q.querySelector('[data-q]').value.trim(), q.querySelector('[data-a]').value.trim()]; }), e = { at: today() }; if (faq.some(function (q) { return !q[0] !== !q[1]; })) return say(m, '질문과 답을 모두 적어 주세요.', 1); faq = faq.filter(function (q) { return q[0]; });
        d.lead = d.lead.replace(/\r/g, '').trim(); if (stop(m, [d.h1, d.lead.replace(/\*\*/g, '')].concat(faq.map(function (q) { return q.join(' . '); })).join(' . '))) return;
        if (d.h1.trim() !== x.h1) e.h1 = d.h1.trim(); if (d.lead !== x.lead) e.lead = d.lead; if (JSON.stringify(faq) !== JSON.stringify(x.faq)) e.faq = faq;
        var same = !e.h1 && !e.lead && !e.faq, ok = put('진료 페이지 고침: ' + x.name, function (s) { s.pages = s.pages || {}; if (same) delete s.pages[x.url]; else s.pages[x.url] = e; }); if (!ok) return say(m, FULL, 1); ed = null; go(); say($('#cm'), same ? '바뀐 내용이 없습니다.' : OK);
      });
    }
    on('#f-h', function (d, m, f) {
      var note = d.note.trim(), more = all('[data-more]').map(function (r) { var o = {}; r.querySelectorAll('[data-h]').forEach(function (i) { o[i.dataset.h] = i.value.trim(); }); return o; }).filter(function (o) { return o.label || o.days || o.time || o.memo; }), h = { weekday: d.weekday.trim(), sat: d.sat.trim(), lunch: d.lunch.trim(), sun: d.sun.trim() }, okt = function (t) { return t === '휴진' || TIME.test(t); };
      if (Object.keys(h).some(function (n) { return !okt(h[n]); }) || more.some(function (o) { return !okt(o.time); })) return say(m, '시각은 09:00 – 18:00 처럼, 쉬는 날은 휴진이라고 적어 주세요.', 1); if (more.some(function (o) { return !o.label; })) return say(m, '추가한 줄의 표시 이름을 적어 주세요.', 1);
      if (stop(m, [note].concat(more.map(function (o) { return [o.label, o.days, o.memo].join(' . '); })).join(' . '))) return; f.elements.note.value = note; var tag = JSON.stringify([h, more, note]);
      if (f.dataset.sure !== tag) { f.dataset.sure = tag; return say(m, '평일 ' + h.weekday + ', 토요일 ' + h.sat + ', 점심시간 ' + h.lunch + ', 일요일 ' + h.sun + (more.length ? ', 추가한 줄 ' + more.length + '개' : '') + '. 맞으면 저장을 한 번 더 눌러 주세요.', 1); } f.dataset.sure = '';
      done(m, put('진료시간 변경', function (s) { s.hours = h; s.hoursMore = more; s.hoursNote = note; }));
    });
    var hr = function () { each('[data-hrm]', function (b) { b.closest('tr').remove(); }); }; hr(); each('[data-hadd]', function () { $('#hrs').insertAdjacentHTML('beforeend', hrow()); hr(); all('[data-h=label]').pop().focus(); });
    on('#f-n', function (d, m) { if (stop(m, d.text)) return; if (d.on && !d.text) return say(m, '내용을 적어 주세요.', 1); if (d.from && d.to && d.from > d.to) return say(m, '끝나는 날이 시작일보다 빠릅니다.', 1); done(m, put(d.on ? '한 줄 띠 올림: ' + d.text : '한 줄 띠 내림', function (s) { d.on = !!d.on; s.notice = d; })); });
    on('#f-f', function (d, m, f) { if (stop(m, d.name + ' . ' + d.addr)) return; if (!/^(0\d{1,2}-\d{3,4}-\d{4}|1\d{3}-\d{4})$/.test(d.tel)) return say(m, '전화번호는 1833-7773 처럼 적어 주세요.', 1); if (!/^\d{3}-\d{2}-\d{5}$/.test(d.biz)) return say(m, '사업자등록번호는 000-00-00000 처럼 적어 주세요.', 1); if (!twice(f, m, d.name + ', 전화 ' + d.tel + ', 사업자등록번호 ' + d.biz + '.')) return; done(m, put('푸터 변경', function (s) { s.foot = d; })); });
    on('#f-s', function (d) { tab.feeq = d.q.trim(); pgno.fees = 1; go(); $('#fs').focus(); });
    on('#f-fa', function (d, m) { d.n = d.n.trim(); d.v = d.v.trim(); if (stop(m, d.n)) return; if (!MONEY.test(d.v)) return say(m, '금액은 숫자로 적어 주세요.', 1); if (/^\d+$/.test(d.v)) d.v = num(d.v); if (feeRows(load()).some(function (r) { return r.k === key(d.n); })) return say(m, '이미 있는 항목입니다.', 1); put('비급여 항목 추가: ' + d.n, function (s) { (s.feeAdd = s.feeAdd || []).push(d); }); tab.fees = d.g; tab.feeq = ''; tab.feeadd = 1; go(); say($('#f-fa .msg'), OK); });
    each('[data-fdel]', function (b) { if (!sure(b)) return; put('비급여 항목 삭제', function (s) { s.feeAdd = s.feeAdd.filter(function (a) { return key(a.n) !== b.dataset.fdel; }); if (s.feeOff) delete s.feeOff[b.dataset.fdel]; }); go(); });
    on('#f-c', function (d, m, f) {
      var fin = function (csv) {
        var A = feeRows(load()), by = {}, miss = 0, n = 0, wrong = 0, ch = 0; A.forEach(function (r) { by[r.k] = r; });
        all('.ft tbody tr').forEach(function (tr) { var r = by[tr.dataset.k], v = tr.querySelector('[data-o]').value.trim(), off = !tr.querySelector('[data-show]').checked; if (!MONEY.test(v)) return wrong++; if (v !== r.v || off !== !!r.off) ch++; r.v = v; r.off = off; });
        (csv || '').replace(/^\ufeff/, '').split(/\r?\n/).forEach(function (l) { var c = (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map(function (x) { return x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"').trim(); }); if (!c[0] || !/\d/.test(c[1] || '')) return; var r = by[key(c[0])]; if (!r) return miss++; if (!MONEY.test(c[1])) return wrong++; var v = c[1].indexOf(',') < 0 ? c[1].replace(/\d+/g, function (z) { return num(z); }) : c[1]; if (v !== r.v) ch++; r.v = v; n++; });
        if (csv !== null && !n && !wrong) return say(m, '맞는 항목이 없어 저장하지 않았습니다. 파일의 항목 이름을 확인해 주세요.', 1);
        if (wrong) return say(m, '금액에 숫자가 아닌 값이 ' + wrong + '개 있습니다.', 1);
        var ok = put('비급여 저장, 기준일 ' + d.date + ', 바뀐 항목 ' + ch + '개', function (s) { s.fees = {}; s.feeOff = {}; A.forEach(function (r) { if (r.off) s.feeOff[r.k] = 1; if (r.add) s.feeAdd.forEach(function (a) { if (key(a.n) === r.k) a.v = r.v; }); else if (r.v !== r.o) s.fees[r.k] = r.v; }); s.feeDate = d.date; });
        go(); say($('#f-c .msg'), ok ? OK + (csv ? ' 파일에서 ' + n + '개를 맞췄고 ' + miss + '개는 표에 없는 이름입니다.' : '') : FULL, !ok);
      }, file = f.elements.csv.files[0];
      if (file) { var r = new FileReader(); r.onload = function () { var t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(r.result); } catch (e) { t = new TextDecoder('euc-kr').decode(r.result); } fin(t); }; r.readAsArrayBuffer(file); } else fin(null);
    });
  }
  // ---------- 메뉴와 들어가기 ----------
  var side = document.querySelector('.side'), mb = document.getElementById('mbtn');
  function fold(open) { side.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); mb.textContent = open ? '닫기' : '메뉴'; }
  function here() { return (location.hash || '#home').slice(1).split('/')[0]; }
  function allowed(k) { return !EDITOR() || MENU.some(function (m) { return m[0] === k && m[2]; }); }
  function menu(k) { var n = counts(); if (k === 'waiting' || k === 'review') k = 'home'; document.getElementById('menu').innerHTML = MENU.filter(function (m) { return !EDITOR() || m[2]; }).map(function (m) { return !m[0] ? '<b class="mg">' + m[1] + '</b>' : '<a href="#' + m[0] + '"' + (m[0] === k ? ' class="on" aria-current="page"' : '') + '>' + m[1] + (n[m[0]] ? '<em>' + n[m[0]] + '</em>' : '') + '</a>'; }).join(''); var on = document.querySelector('#menu .on'); if (on && innerWidth > 900 && (on.offsetTop + 40 > side.scrollTop + side.clientHeight || on.offsetTop < side.scrollTop)) side.scrollTop = on.offsetTop - side.clientHeight / 2; }
  function go() {
    var r = role(); document.getElementById('login').hidden = !!r; document.getElementById('app').hidden = !r; if (!r) { view.innerHTML = ''; return; }
    document.getElementById('who').textContent = r; var k = here(); if (!R[k]) k = 'home'; if (!allowed(k)) k = 'doctors'; if (ed && ed.k !== k) ed = null;
    view.innerHTML = R[k](load()); menu(k); bind(k); crudBind(k);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-role]'), function (b) { b.onclick = function () { sessionStorage.setItem(RK, b.dataset.role); go(); }; });
  document.getElementById('out').onclick = function () { sessionStorage.removeItem(RK); ed = null; fold(false); go(); window.scrollTo(0, 0); };
  mb.onclick = function () { fold(!side.classList.contains('open')); };
  window.addEventListener('hashchange', function () { fold(false); go(); window.scrollTo(0, 0); }); go();
})();
