// 자연삶한방병원 관리자 시안 — 저장은 이 브라우저(localStorage)에만. 운영 때 서버 저장·로그인으로 바꾼다.
(function () {
  var KEY = 'jayeonsarm.v1', SEED = JSON.parse(document.getElementById('seed').textContent), view = document.getElementById('view'), root = document.body.dataset.root;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function put(what, fn) { var s = load(); fn(s); s.log = s.log || []; s.log.unshift({ at: new Date().toLocaleString('ko-KR'), what: what }); s.log = s.log.slice(0, 200); return save(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(q) { return view.querySelector(q); }
  function all(q) { return Array.prototype.slice.call(view.querySelectorAll(q)); }
  function key(n) { return n.toLowerCase().replace(/\s/g, ''); }
  function head(h, t) { return '<h1>' + h + '</h1><p class="sub">' + t + '</p>'; }
  // 의료광고 금칙어: 걸리면 저장하지 않는다
  function bad(t) { var out = []; SEED.rules.forEach(function (r) { r.patterns.forEach(function (p) { try { var m = new RegExp(p).exec(t || ''); if (m && out.indexOf(m[0]) < 0) out.push(m[0]); } catch (e) {} }); }); return out; }
  function say(el, t, no) { el.textContent = t; el.className = 'msg' + (no ? ' bad' : ''); }
  function data(f) { var o = {}; new FormData(f).forEach(function (v, k) { o[k] = v; }); return o; }
  function stop(m, t) { var b = bad(t); if (b.length) say(m, '의료광고에 걸릴 수 있는 말이 있습니다: ' + b.join(', ') + (b.indexOf('이벤트') < 0 ? '' : '. 이벤트는 행사로 바꿔 적어 주세요.'), 1); return b.length; }
  var OK = '저장했습니다. 이 브라우저에서 홈페이지를 새로 열면 보입니다.', FULL = '저장하지 못했습니다. 저장 공간을 확인해 주세요.';

  var MENU = [['', '오늘'], ['home', '오늘 할 일'], ['inbox', '문의함'], ['members', '회원 확인'], ['', '화면'], ['banners', '메인 배너'], ['popups', '팝업'], ['hours', '진료시간·공지'], ['', '내용'], ['doctors', '의료진'], ['notice', '공지사항'], ['stories', '호전사례'], ['tv', '자연삶TV'], ['programs', '힐링 프로그램'], ['meals', '식단 사진'], ['fees', '비급여 표'], ['faq', '자주 묻는 질문'], ['', '기록'], ['log', '변경 기록'], ['monitor', '모니터']];
  var T = window.GXT, ed = null; // ed: 지금 고치는 항목 {k, id}
  function U(x) { return /^\//.test(x) ? root + x.slice(1) : x; }
  // 목록 화면 하나로 배너·팝업·의료진·게시판을 다룬다. f: [칸, 이름, 종류, 선택지/안내]
  var IMG = ['img', '사진', 'img'], ON = ['on', '홈페이지에 보이기', 'ck'];
  var C = {
    banners: { store: 'banners', h: '메인 배너', sub: '첫 화면의 영상과 문구, 글꼴, 순서를 바꿉니다. 영상이 없으면 사진이 보입니다.', add: '배너 추가', order: 1, name: function (x) { return x.title.replace(/\n/g, ' '); }, thumb: 1, note: function (x) { return x.file ? '올린 영상' : x.yt ? '유튜브 영상' : '사진'; },
      f: [['title', '큰 글', 'area', '줄을 바꾸면 화면에서도 줄이 바뀝니다.', 1], ['text', '설명', 'area'], ['font', '글꼴', 'sel', [['gothic', '고딕'], ['serif', '명조']]], ['size', '글자 크기', 'sel', [['s', '작게'], ['m', '보통'], ['l', '크게']]], ['weight', '글자 굵기', 'sel', [['500', '보통'], ['700', '굵게'], ['800', '더 굵게']]], ['btn', '버튼 글자', 'text'], ['link', '버튼 주소', 'text', '예: /doctors/ 또는 https://'], ['yt', '유튜브 주소', 'text', '영상 파일을 올리면 파일이 먼저 나옵니다.'], ['file', '영상 파일(MP4, 100MB까지)', 'file'], IMG, ON], blank: { title: '', text: '', font: 'gothic', size: 'm', weight: '800', btn: '', link: '', yt: '', file: '', img: '', on: true } },
    popups: { store: 'popups', h: '팝업', sub: '첫 화면에 뜨는 안내창입니다. 그림만 올려도 되고 글만 적어도 됩니다. 한 번에 세 개까지 보입니다.', add: '팝업 추가', order: 1, name: function (x) { return (x.title || '그림 팝업').replace(/\n/g, ' '); }, thumb: 1, note: function (x) { return (x.from || '시작일 없음') + ' ~ ' + (x.to || '끝나는 날 없음'); },
      f: [['title', '제목', 'area'], ['text', '내용', 'area'], ['link', '누르면 열리는 주소', 'text', '예: /news/ 또는 https://'], IMG, ['from', '시작일', 'date'], ['to', '끝나는 날', 'date'], ON], blank: { title: '', text: '', link: '', img: '', from: '', to: '', on: true } },
    doctors: { store: 'doctors', h: '의료진', sub: '사진, 직함, 약력, 진료 요일을 바꾸면 첫 화면과 의료진 쪽이 바뀝니다. 약력은 증빙이 있는 내용만 적습니다. 다른 쪽 소개 문장에 적힌 이름은 저절로 바뀌지 않습니다.', add: '의료진 추가', order: 1, name: function (x) { return x.name + ' ' + x.role; }, thumb: 1, note: function (x) { return x.days || '진료 요일 적기 전'; },
      f: [['name', '이름', 'text', '', 1], ['role', '직함', 'text', '', 1], ['kind', '면허·전문 분야', 'text', '예: 한의사'], ['part', '담당 검사', 'text'], ['days', '진료 요일', 'text', '예: 월·수·금 오전, 토요일'], ['career', '약력', 'lines', '한 줄에 하나씩 적습니다.'], IMG, ON], blank: { name: '', role: '', kind: '', part: '', days: '', career: [], img: '', on: true } },
    notice: { store: 'posts', h: '공지사항', sub: '병원 소식을 올립니다. 첫 화면에는 위에서부터 세 개가 보입니다.', add: '글쓰기', order: 1, name: function (x) { return x.title; }, note: function (x) { return x.date; }, page: '/news/',
      f: [['title', '제목', 'text', '', 1], ['date', '날짜', 'date', '', 1], ['text', '내용', 'area'], IMG, ['yt', '유튜브 주소', 'text'], ON], blank: { title: '', text: '', img: '', yt: '', on: true } },
    tv: { store: 'posts', h: '자연삶TV', sub: '유튜브 주소를 붙이거나 영상 파일을 올립니다. 제목에도 의료광고 기준이 적용됩니다.', add: '영상 올리기', order: 1, name: function (x) { return x.title; }, note: function (x) { return x.date; }, thumb: 1, page: '/tv/',
      f: [['title', '제목', 'text', '', 1], ['date', '날짜', 'date', '', 1], ['yt', '유튜브 주소', 'text'], ['file', '영상 파일(MP4, 100MB까지)', 'file'], ['img', '표지 사진', 'img', '유튜브 영상은 비워 두면 유튜브 표지를 씁니다.'], ON], blank: { title: '', yt: '', file: '', img: '', on: true } },
    stories: { store: 'posts', h: '호전사례', sub: '병원이 확인한 회원에게만 보입니다. 회원 전용이어도 의료광고로 볼 수 있어 심의와 환자 동의를 확인한 글만 저장됩니다.', add: '글쓰기', order: 1, name: function (x) { return x.title; }, note: function (x) { return x.date; }, page: '/stories/',
      f: [['title', '제목', 'text', '', 1], ['date', '날짜', 'date', '', 1], ['text', '내용', 'area'], IMG, ['ad', '의료광고 심의 또는 법률 확인을 마쳤습니다', 'ck'], ['agree', '환자의 서면 동의를 받았고 이름과 얼굴을 가렸습니다', 'ck'], ON], blank: { title: '', text: '', img: '', ad: false, agree: false, on: true } }
  };
  function listOf(c, k, s) { s = s || load(); var L = s[c.store] || SEED[c.store]; return c.store === 'posts' ? L.filter(function (x) { return x.board === k; }) : L; }
  function crud(k) {
    return function (s) {
      var c = C[k], L = listOf(c, k, s), x = ed && ed.k === k ? (ed.id ? L.filter(function (y) { return y.id === ed.id; })[0] : Object.assign({ date: SEED.today }, c.blank)) : null;
      return head(c.h, c.sub + (c.page ? ' <a href="' + U(c.page) + 'index.html">홈페이지에서 보기</a>' : '')) + (x ? form(c, x) : '<p><button class="btn btn-p" data-new>' + c.add + '</button></p>') + '<p class="msg" role="status" id="cm"></p>' +
        '<ul class="cl">' + L.map(function (y, i) { var im = c.thumb && (y.img ? (/^data:/.test(y.img) ? y.img : U('/img/' + y.img)) : T.ytid(y.yt) ? 'https://i.ytimg.com/vi/' + T.ytid(y.yt) + '/mqdefault.jpg' : ''); return '<li' + (y.on === false ? ' class="off"' : '') + '>' + (c.thumb ? (im ? '<img src="' + esc(im) + '" alt="">' : '<span class="noimg">사진 없음</span>') : '') + '<div><b>' + esc(c.name(y)) + '</b><span>' + esc(c.note(y)) + (y.on === false ? ', 숨김' : '') + '</span></div><p><button class="linkish" data-up="' + esc(y.id) + '"' + (i ? '' : ' disabled') + '>위로</button><button class="linkish" data-dn="' + esc(y.id) + '"' + (i < L.length - 1 ? '' : ' disabled') + '>아래로</button><button class="linkish" data-hide="' + esc(y.id) + '">' + (y.on === false ? '보이기' : '숨기기') + '</button><button class="linkish" data-ed="' + esc(y.id) + '">고치기</button><button class="linkish" data-rm="' + esc(y.id) + '">삭제</button></p></li>'; }).join('') + '</ul>' + (L.length ? '' : '<p class="todo">올라온 내용이 없습니다.</p>');
    };
  }
  function form(c, x) {
    return '<form class="fm" id="f-e"><h2>' + (ed.id ? '고치기' : c.add) + '</h2>' + c.f.map(function (f) {
      var n = f[0], v = n === 'on' && x.on === undefined ? true : x[n], t = f[1], h = typeof f[3] === 'string' && f[3] ? '<span class="hint">' + f[3] + '</span>' : '', q = f[4] ? ' required' : '';
      if (f[2] === 'area') return '<label class="wide">' + t + '<textarea name="' + n + '" rows="3"' + q + '>' + esc(v) + '</textarea>' + h + '</label>';
      if (f[2] === 'lines') return '<label class="wide">' + t + '<textarea name="' + n + '" rows="8">' + esc((v || []).join('\n')) + '</textarea>' + h + '</label>';
      if (f[2] === 'sel') return '<label>' + t + '<select name="' + n + '">' + f[3].map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
      if (f[2] === 'ck') return '<label class="ck wide"><input type="checkbox" name="' + n + '"' + (v ? ' checked' : '') + '> ' + t + '</label>';
      if (f[2] === 'img') return '<label>' + t + '<input type="file" name="' + n + '" accept="image/*">' + h + (v ? '<span class="hint">지금 사진이 있습니다. 새로 고르면 바뀝니다.</span>' : '') + '</label>' + (v ? '<label class="ck"><input type="checkbox" name="noimg"> 사진 빼기</label>' : '');
      if (f[2] === 'file') return '<label>' + t + '<input type="file" name="' + n + '" accept="video/mp4,video/webm">' + (v ? '<span class="hint">올린 영상이 있습니다.</span>' : '') + '</label>' + (v ? '<label class="ck"><input type="checkbox" name="nofile"> 올린 영상 빼기</label>' : '');
      return '<label>' + t + '<input type="' + (f[2] === 'date' ? 'date' : 'text') + '" name="' + n + '" value="' + esc(v) + '"' + q + ' maxlength="200">' + h + '</label>';
    }).join('') + '<p class="wide acts"><button class="btn btn-p">저장</button><button class="btn btn-o" type="button" data-cancel>취소</button></p><p class="msg" role="status"></p></form>';
  }
  function edit(k, what, fn) { var c = C[k]; return put(c.h + ' ' + what, function (s) { var all = s[c.store] || JSON.parse(JSON.stringify(SEED[c.store])); s[c.store] = fn(all, all.filter(function (x) { return c.store !== 'posts' || x.board === k; })) || all; }); }
  function crudBind(k) {
    var c = C[k]; if (!c) return;
    function by(L, id) { return L.filter(function (x) { return x.id === id; })[0]; }
    var ONE = '배너는 한 장 이상 보여야 합니다.'; function last(x) { return k === 'banners' && x && x.on !== false && listOf(c, k).filter(function (y) { return y.on !== false; }).length < 2; }
    function re(t, no) { go(); say($('#cm'), t || OK, no); }
    var nb = $('[data-new]'); if (nb) nb.onclick = function () { ed = { k: k }; go(); $('#f-e input,#f-e textarea').focus(); };
    var cb = $('[data-cancel]'); if (cb) cb.onclick = function () { ed = null; go(); };
    all('[data-ed]').forEach(function (b) { b.onclick = function () { ed = { k: k, id: b.dataset.ed }; go(); window.scrollTo(0, 0); $('#f-e input,#f-e textarea').focus(); }; });
    all('[data-hide]').forEach(function (b) { b.onclick = function () { var h = by(listOf(c, k), b.dataset.hide); if (last(h)) return say($('#cm'), ONE, 1); if (k === 'stories' && h.on === false && !(h.ad && h.agree)) return say($('#cm'), '심의와 환자 동의를 모두 확인해야 보이게 할 수 있습니다.', 1); var ok = edit(k, '보이기 바꿈', function (L) { var x = by(L, b.dataset.hide); x.on = x.on === false; }); re(ok ? '' : FULL, !ok); }; });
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
      if (d.noimg) x.img = ''; if (d.nofile) x.file = '';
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
  var R = {
    home: function (s) {
      var n = (s.inbox || []).filter(function (x) { return x.st === '새 문의'; }).length, mn = (s.members || []).filter(function (x) { return !x.ok; }).length, last = s.meals && s.meals[0] ? s.meals[0].date : SEED.meals[0][1];
      return head('오늘 할 일', '확인할 일만 모았습니다.') + '<ul class="todo-l"><li><span>새 상담 요청 ' + n + '건</span><a href="#inbox">문의함 열기</a></li><li><span>확인할 회원 ' + mn + '명</span><a href="#members">회원 확인하기</a></li><li><span>마지막 식단 사진 ' + esc(last) + '</span><a href="#meals">식단 올리기</a></li><li><span>비급여 기준일 ' + esc(s.feeDate || SEED.feeDate) + '</span><a href="#fees">비급여 표 열기</a></li></ul>' +
        '<h2>병원에 확인할 내용 ' + SEED.pending.length + '가지</h2><p class="hint">답을 받으면 홈페이지의 빨간 칸을 지웁니다.</p><div class="scroll"><table class="t"><thead><tr><th>구분</th><th>내용</th></tr></thead><tbody>' + SEED.pending.map(function (p) { return '<tr><td>' + esc(p[0]) + '</td><td>' + esc(p[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    },
    inbox: function (s) {
      var L = s.inbox || [];
      return head('문의함', '홈페이지의 상담 전화 요청이 여기에 쌓입니다. 병명과 검사 결과는 받지 않습니다.') + (L.length ? '<div class="scroll"><table class="t"><thead><tr><th>받은 시각</th><th>이름</th><th>연락처</th><th>상담 내용</th><th>통화 시간</th><th>상태</th><th></th></tr></thead><tbody>' + L.map(function (x) { return '<tr><td>' + esc(x.at) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.tel) + '</td><td>' + esc(x.topic) + '</td><td>' + esc(x.time) + '</td><td><select aria-label="상태" data-st="' + x.no + '">' + ['새 문의', '통화함', '예약함', '종결'].map(function (o) { return '<option' + (o === x.st ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></td><td><button class="linkish" data-del="' + x.no + '">삭제</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="todo">받은 요청이 없습니다.</p><p class="hint">입원 안내 쪽에서 시험으로 한 건 남겨 보실 수 있습니다.</p>');
    },
    hours: function (s) {
      var h = Object.assign({}, SEED.hours, s.hours), n = s.notice || {};
      return head('진료시간·공지', '진료시간과 휴진 공지를 바꿉니다. 검색엔진용 진료시간 정보는 다시 게시할 때 바뀝니다.') + '<form class="fm" id="f-h"><h2>진료시간</h2>' + [['weekday', '평일'], ['sat', '토요일'], ['lunch', '점심시간'], ['sun', '일요일·공휴일']].map(function (k) { return '<label>' + k[1] + '<input name="' + k[0] + '" value="' + esc(h[k[0]]) + '" required></label>'; }).join('') + '<button class="btn btn-p">진료시간 저장</button><p class="msg" role="status"></p></form>' +
        '<form class="fm" id="f-n"><h2>휴진·공지 한 줄</h2><label class="wide">내용<input name="text" maxlength="60" value="' + esc(n.text) + '" placeholder="예: 1월 1일은 휴진입니다"></label><label>시작일<input type="date" name="from" value="' + esc(n.from) + '"></label><label>끝나는 날<input type="date" name="to" value="' + esc(n.to) + '"></label><label class="ck wide"><input type="checkbox" name="on"' + (n.on ? ' checked' : '') + '> 홈페이지에 보이기</label><button class="btn btn-p">공지 저장</button><p class="msg" role="status"></p></form>';
    },
    members: function (s) {
      var L = s.members || [];
      return head('회원 확인', '호전사례를 볼 회원을 확인합니다. 확인한 회원만 글을 볼 수 있습니다.') + (L.length ? '<div class="scroll"><table class="t"><thead><tr><th>신청한 시각</th><th>이름</th><th>이메일</th><th>상태</th><th></th></tr></thead><tbody>' + L.map(function (x) { return '<tr><td>' + esc(x.at) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.email) + '</td><td>' + (x.ok ? '확인함' : '확인 전') + '</td><td><button class="linkish" data-mok="' + esc(x.email) + '">' + (x.ok ? '확인 취소' : '확인하기') + '</button> <button class="linkish" data-mrm="' + esc(x.email) + '">삭제</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="todo">가입 신청이 없습니다.</p><p class="hint">호전사례 쪽에서 시험으로 신청해 보실 수 있습니다.</p>');
    },
    banners: crud('banners'), popups: crud('popups'), doctors: crud('doctors'), notice: crud('notice'), tv: crud('tv'), stories: crud('stories'),
    fees: function (s) {
      return head('비급여 표', '표에서 금액을 직접 고치거나 엑셀에서 저장한 CSV 파일을 올립니다. CSV는 첫 칸에 항목 이름, 둘째 칸에 금액을 넣습니다. 미슬토처럼 여러 제품을 묶어 적은 금액과 검색엔진용 정보는 다시 게시할 때 바뀝니다.') + '<form class="fm" id="f-c"><label>기준일<input type="date" name="date" value="' + esc(s.feeDate || SEED.feeDate) + '" required></label><label>CSV 파일<input type="file" name="csv" accept=".csv,text/csv"></label><button class="btn btn-p">저장</button><p class="msg" role="status"></p></form><p><label for="fs">항목 찾기 </label><input id="fs" type="search"></p><div class="scroll"><table class="t" id="ft"><thead><tr><th>분류</th><th>항목</th><th>금액(원)</th></tr></thead><tbody>' + SEED.fees.map(function (g) { return g.rows.map(function (r) { return '<tr data-k="' + esc(key(r[0])) + '"><td>' + esc(g.name) + '</td><td>' + esc(r[0]) + '</td><td><input aria-label="' + esc(r[0]) + ' 금액" data-o="' + esc(r[1]) + '" value="' + esc((s.fees || {})[key(r[0])] || r[1]) + '"></td></tr>'; }).join(''); }).join('') + '</tbody></table></div>';
    },
    meals: function (s) {
      return head('식단 사진', '사진 한 장과 날짜만 있으면 됩니다. 휴대폰에서 찍은 사진도 자동으로 크기를 줄입니다.') + '<form class="fm" id="f-m"><label>사진<input type="file" name="img" accept="image/*" required></label><label>날짜<input type="date" name="date" value="' + SEED.today + '" required></label><label>식사<select name="type"><option>조식</option><option selected>중식</option><option>석식</option></select></label><button class="btn btn-p">식단 올리기</button><p class="msg" role="status"></p></form><h2>올린 식단</h2><div class="mthumb">' + (s.meals || []).map(function (m, i) { return '<div><img src="' + esc(m.img) + '" alt=""><span>' + esc(m.date + ' ' + m.type) + '</span> <button class="linkish" data-mdel="' + i + '">내리기</button></div>'; }).join('') + SEED.meals.map(function (m) { return '<div><img src="' + root + 'img/meal-' + m[0] + '.jpg" alt=""><span>' + m[1] + ' ' + m[2] + '</span></div>'; }).join('') + '</div>';
    },
    programs: function (s) {
      var L = (s.programs || []).concat(SEED.programs.map(function (p) { return { date: p[1], name: p[2] }; }));
      return head('힐링 프로그램', '수업 이름과 날짜, 사진을 올립니다. 환자 얼굴이 보이는 사진은 동의를 받은 뒤 올립니다.') + '<form class="fm" id="f-p"><label>날짜<input type="date" name="date" value="' + SEED.today + '" required></label><label>수업 이름<input name="name" maxlength="40" required></label><label>사진<input type="file" name="img" accept="image/*"></label><label class="ck"><input type="checkbox" name="agree"> 사진에 나온 분의 동의를 받았습니다</label><button class="btn btn-p">수업 올리기</button><p class="msg" role="status"></p></form><h2>지난 수업</h2><table class="t"><tbody>' + L.map(function (p, i) { return '<tr><td>' + esc(p.date) + '</td><td>' + esc(p.name) + '</td><td>' + (i < (s.programs || []).length ? '<button class="linkish" data-pdel="' + i + '">내리기</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table>';
    },
    faq: function (s) {
      return head('자주 묻는 질문', '새 질문과 답을 초안으로 저장합니다. 원장님 확인함으로 바꾸면 자주 묻는 질문 쪽에 나옵니다.') + '<form class="fm" id="f-q"><label class="wide">질문<input name="q" required maxlength="80"></label><label class="wide">답<textarea name="a" rows="4" required></textarea></label><button class="btn btn-p">초안 저장</button><p class="msg" role="status"></p></form>' + (s.drafts || []).map(function (d, i) { return '<div class="card"><p class="q">' + esc(d.q) + '<span class="st' + (d.ok ? ' ok' : '') + '">' + (d.ok ? '원장님 확인함' : '확인 전') + '</span></p><p>' + esc(d.a) + '</p>' + (d.ok ? '' : '<button class="btn btn-o" data-ok="' + i + '">원장님 확인함으로 바꾸기</button> ') + '<button class="linkish" data-qdel="' + i + '">지우기</button></div>'; }).join('') +
        '<h2>올라간 질문</h2><table class="t"><tbody>' + SEED.faq.map(function (g) { return g.items.map(function (x) { return '<tr><td>' + esc(g.h) + '</td><td>' + esc(x[0]) + '</td></tr>'; }).join(''); }).join('') + '</tbody></table>';
    },
    log: function (s) { var L = s.log || []; return head('변경 기록', '관리자에서 바꾼 내용이 최근 순서로 남습니다.') + (L.length ? '<table class="t"><thead><tr><th>시각</th><th>내용</th></tr></thead><tbody>' + L.map(function (x) { return '<tr><td>' + esc(x.at) + '</td><td>' + esc(x.what) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="todo">아직 바꾼 내용이 없습니다.</p>'); },
    monitor: function (s) {
      var m = example(), ev = s.events || [], cnt = function (t) { return ev.filter(function (e) { return e.t === t; }).length; }, ex = ' <small class="ex">예시</small>';
      function d(a, b) { if (!b) return '<span class="dl">비교 값 없음</span>'; var p = Math.round((a - b) / b * 100); return '<span class="dl ' + (p > 0 ? 'up' : p < 0 ? 'dn' : '') + '">' + (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + Math.abs(p) + '%</span>'; }
      function k(t, a, b, u) { return '<div><span>' + t + '</span><b>' + a.toLocaleString() + (u || '') + '</b><em>그 전 7일 ' + b.toLocaleString() + ' ' + d(a, b) + '</em></div>'; }
      function no(t, w) { return '<div class="nm"><span>' + t + '</span><b>미측정</b><em>' + w + '</em></div>'; }
      var max = Math.max.apply(null, m.days);
      return head('모니터', '최근 7일과 그 전 7일을 비교합니다. 재지 않은 칸은 0이 아니라 미측정으로 표시합니다.') +
        '<p class="todo">방문과 접수 숫자는 화면을 보여 드리기 위한 예시 값입니다. 이 브라우저의 실제 기록은 쪽 보기 ' + cnt('view') + '번, 전화 누름 ' + cnt('tel') + '번, 카카오톡 누름 ' + cnt('kakao') + '번입니다.</p>' +
        '<h2>최근 7일' + ex + '</h2><div class="kpis mon-k">' + k('방문', m.w[0], m.p[0]) + k('조회수', m.w[1], m.p[1]) + k('상담 접수', m.w[2], m.p[2], '건') + k('전화 누름', m.w[3], m.p[3], '번') + k('카카오톡 누름', m.w[4], m.p[4], '번') + no('검색에 등록된 쪽', '홈페이지를 연 뒤 매주 월요일 09:00 집계') + '</div>' +
        '<h2>들어온 경로' + ex + '</h2><div class="scroll"><table class="t mon-t"><thead><tr><th>경로</th><th>최근 7일</th><th>그 전 7일</th><th>변화</th></tr></thead><tbody>' + m.src.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + d(r[1], r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<h2>30일 방문' + ex + '</h2><div class="bars" role="img" aria-label="30일 방문 추이 예시, 최근 7일 ' + m.w[0] + '회">' + m.days.map(function (v, i) { return '<i class="' + (i < 23 ? 'o' : '') + '" style="height:' + Math.round(v / max * 100) + '%"></i>'; }).join('') + '</div><p class="barx"><span>30일 전</span><span>진한 막대가 최근 7일</span><span>오늘</span></p>' +
        '<h2>많이 본 쪽' + ex + '</h2><table class="t mon-t"><thead><tr><th>쪽</th><th>조회</th></tr></thead><tbody>' + m.top.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<h2>AI 답</h2><div class="scroll"><table class="t mon-t"><thead><tr><th>질문 묶음</th><th>ChatGPT</th><th>Gemini</th><th>Claude</th></tr></thead><tbody>' + ['서대문구 입원 한방병원', '암 치료 중 관리', '척추·관절과 교통사고', '자연삶한방병원 이름'].map(function (n) { return '<tr><td>' + n + '</td><td class="nmc">미측정</td><td class="nmc">미측정</td><td class="nmc">미측정</td></tr>'; }).join('') + '</tbody></table></div><p class="hint">홈페이지를 연 뒤 첫 월요일 09:00에 처음 측정합니다. 인용은 답에 홈페이지 링크가 붙은 경우, 언급은 병원 이름이 나온 경우입니다.</p>' +
        '<h2>AI가 읽을 준비</h2><table class="t"><tbody><tr><td>글자로 읽히는 쪽</td><td>' + SEED.pages.length + '쪽 모두 준비</td></tr><tr><td>질문과 답 구조 정보</td><td>준비</td></tr><tr><td>사이트맵과 llms.txt</td><td>준비, 열 때 적용</td></tr><tr><td>검색 로봇 허용</td><td>시안이라 막아 둠, 열 때 허용</td></tr><tr><td>병원 확인이 남은 내용</td><td>' + SEED.pending.length + '가지</td></tr></tbody></table>' +
        '<h2>영업 관리 연결</h2><p class="hint">통계 창구는 운영 서버를 붙일 때 엽니다. 지금은 시안이라 열려 있지 않습니다.</p>';
    }
  };
  function example() { // 씨앗을 고정해 열 때마다 같은 예시 값
    var x = 749950; function r() { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }
    var days = []; for (var i = 0; i < 30; i++) days.push(Math.round((i % 7 === 5 ? 14 : 34) + r() * 18));
    var sum = function (a, b) { return days.slice(a, b).reduce(function (t, v) { return t + v; }, 0); }, w = sum(23, 30), p = sum(16, 23);
    return { days: days, w: [w, Math.round(w * 2.6), 6, Math.round(w * .11), Math.round(w * .05)], p: [p, Math.round(p * 2.5), 4, Math.round(p * .12), Math.round(p * .04)],
      src: [['네이버 검색', .44, .47], ['구글 검색', .16, .15], ['AI 답변', .05, .03], ['기타(빙·다음·SNS·광고)', .13, .13], ['직접·앱·내부', .22, .22]].map(function (z) { return [z[0], Math.round(w * z[1]), Math.round(p * z[2])]; }),
      top: [['홈', .27], ['입원 안내', .15], ['암 치료 중 관리', .13], ['비급여 진료비', .11], ['의료진', .09]].map(function (z) { return [z[0], Math.round(w * 2.6 * z[1])]; }) };
  }

  function shrink(file, cb) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { var k = Math.min(1, 1000 / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); cb(c.toDataURL('image/jpeg', .8)); }; im.onerror = function () { cb(null); }; im.src = u; }
  function on(id, fn) { var f = $(id); if (f) f.addEventListener('submit', function (e) { e.preventDefault(); fn(data(f), f.querySelector('.msg'), f); }); }
  function done(m, ok) { say(m, ok ? OK : FULL, !ok); }
  function bind() {
    on('#f-h', function (d, m) { var t = /^([01]\d|2[0-3]):[0-5]\d ?[–~-] ?([01]\d|2[0-3]):[0-5]\d$/; if (Object.keys(d).some(function (k) { return d[k] !== '휴진' && !t.test(d[k].trim()); })) return say(m, '시각은 09:00 – 18:00 처럼, 쉬는 날은 휴진이라고 적어 주세요.', 1); done(m, put('진료시간 변경', function (s) { s.hours = d; })); });
    on('#f-n', function (d, m) { if (stop(m, d.text)) return; if (d.on && !d.text) return say(m, '내용을 적어 주세요.', 1); if (d.from && d.to && d.from > d.to) return say(m, '끝나는 날이 시작일보다 빠릅니다.', 1); done(m, put(d.on ? '공지 올림: ' + d.text : '공지 내림', function (s) { d.on = !!d.on; s.notice = d; })); });
    on('#f-m', function (d, m, f) { shrink(f.elements.img.files[0], function (img) { if (!img) return say(m, '사진을 읽지 못했습니다. JPG나 PNG로 올려 주세요.', 1); if (!put('식단 사진 올림: ' + d.date + ' ' + d.type, function (s) { s.meals = s.meals || []; s.meals.unshift({ img: img, date: d.date, type: d.type }); })) return say(m, FULL, 1); go(); say($('#f-m .msg'), OK); }); });
    on('#f-p', function (d, m, f) {
      if (stop(m, d.name)) return; var im = f.elements.img.files[0]; if (im && !d.agree) return say(m, '사진에 나온 분의 동의를 확인해 주세요. 사람이 없는 사진도 확인란을 눌러 주시면 됩니다.', 1);
      var fin = function (u) { if (im && !u) return say(m, '사진을 읽지 못했습니다. JPG나 PNG로 올려 주세요.', 1); if (!put('프로그램 올림: ' + d.name, function (s) { s.programs = s.programs || []; s.programs.unshift({ date: d.date, name: d.name, img: u || '' }); })) return say(m, FULL, 1); go(); say($('#f-p .msg'), OK); };
      if (im) shrink(im, fin); else fin('');
    });
    all('[data-mok]').forEach(function (b) { b.onclick = function () { put('회원 확인 바꿈', function (s) { s.members.forEach(function (x) { if (x.email === b.dataset.mok) x.ok = !x.ok; }); }); go(); }; });
    all('[data-mrm]').forEach(function (b) { b.onclick = function () { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 삭제'; return; } put('회원 삭제', function (s) { s.members = s.members.filter(function (x) { return x.email !== b.dataset.mrm; }); }); go(); }; });
    on('#f-q', function (d, m) { var b = bad(d.q + ' ' + d.a); if (b.length) return say(m, '의료광고에 걸릴 수 있는 말이 있습니다: ' + b.join(', '), 1); put('질문 초안: ' + d.q, function (s) { s.drafts = s.drafts || []; s.drafts.unshift({ q: d.q, a: d.a }); }); go(); });
    all('[data-pdel]').forEach(function (b) { b.onclick = function () { put('프로그램 기록 내림', function (s) { s.programs.splice(+b.dataset.pdel, 1); }); go(); }; });
    all('[data-qdel]').forEach(function (b) { b.onclick = function () { put('질문 초안 지움', function (s) { s.drafts.splice(+b.dataset.qdel, 1); }); go(); }; });
    all('[data-ok]').forEach(function (b) { b.onclick = function () { put('질문 원장님 확인', function (s) { s.drafts[+b.dataset.ok].ok = true; }); go(); }; });
    all('[data-mdel]').forEach(function (b) { b.onclick = function () { put('식단 사진 내림', function (s) { s.meals.splice(+b.dataset.mdel, 1); }); go(); }; });
    all('[data-st]').forEach(function (e) { e.onchange = function () { put('문의 상태: ' + e.value, function (s) { s.inbox.forEach(function (x) { if (x.no == e.dataset.st) x.st = e.value; }); }); menu(); }; });
    all('[data-del]').forEach(function (b) { b.onclick = function () { if (b.dataset.sure) { put('문의 한 건 삭제', function (s) { s.inbox = s.inbox.filter(function (x) { return x.no != b.dataset.del; }); }); go(); } else { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 삭제'; } }; });
    var fs = $('#fs'); if (fs) fs.oninput = function () { var t = key(fs.value); all('#ft tbody tr').forEach(function (tr) { tr.hidden = t && tr.dataset.k.indexOf(t) < 0; }); };
    on('#f-c', function (d, m, f) {
      var fin = function (csv) {
        var by = {}, miss = 0, n = 0; all('#ft tbody tr').forEach(function (tr) { by[tr.dataset.k] = tr.querySelector('input'); });
        (csv || '').replace(/^\ufeff/, '').split(/\r?\n/).forEach(function (l) { var c = (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map(function (x) { return x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"').trim(); }); if (!c[0] || !/\d/.test(c[1] || '')) return; if (by[key(c[0])]) { by[key(c[0])].value = c[1].replace(/\B(?=(\d{3})+(?!\d))/g, c[1].indexOf(',') < 0 ? ',' : ''); n++; } else miss++; });
        var o = {}, wrong = 0; Object.keys(by).forEach(function (k) { var i = by[k]; if (!/^[\d,]+( ?~ ?[\d,]+)?$/.test(i.value.trim())) wrong++; else if (i.value !== i.dataset.o) o[k] = i.value.trim(); });
        if (csv !== null && !n) return say(m, '맞는 항목이 없어 저장하지 않았습니다. 파일의 항목 이름을 확인해 주세요.', 1);
        if (wrong) return say(m, '금액에 숫자가 아닌 값이 ' + wrong + '개 있습니다.', 1);
        var ok = put('비급여 표 저장, 기준일 ' + d.date + ', 바뀐 항목 ' + Object.keys(o).length + '개', function (s) { s.fees = o; s.feeDate = d.date; });
        say(m, ok ? OK + (csv ? ' 파일에서 ' + n + '개를 맞췄고 ' + miss + '개는 표에 없는 이름입니다.' : '') : FULL, !ok);
      }, file = f.elements.csv.files[0];
      if (file) { var r = new FileReader(); r.onload = function () { var t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(r.result); } catch (e) { t = new TextDecoder('euc-kr').decode(r.result); } fin(t); }; r.readAsArrayBuffer(file); } else fin(null);
    });
  }
  function menu() { var k = (location.hash || '#home').slice(1), n = (load().inbox || []).filter(function (x) { return x.st === '새 문의'; }).length; document.getElementById('menu').innerHTML = MENU.map(function (m) { return !m[0] ? '<b class="mg">' + m[1] + '</b>' : '<a href="#' + m[0] + '"' + (m[0] === k ? ' class="on" aria-current="page"' : '') + '>' + m[1] + (m[0] === 'inbox' && n ? '<em>' + n + '</em>' : '') + '</a>'; }).join(''); var on = document.querySelector('#menu .on'); if (on && innerWidth < 861) on.parentNode.scrollLeft = on.offsetLeft - 20; }
  function go() { var k = (location.hash || '#home').slice(1); if (!R[k]) k = 'home'; if (ed && ed.k !== k) ed = null; view.innerHTML = R[k](load()); menu(); bind(); crudBind(k); }
  window.addEventListener('hashchange', function () { go(); window.scrollTo(0, 0); }); go();
})();
