// 자연삶한방병원 — 화면 동작. 관리자 시안에서 저장한 값(이 브라우저)을 화면에 얹는다.
(function () {
  var KEY = 'jayeonsarm.v1', $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  var T = window.GXT;
  // 화면용 주소: /img/… 은 그대로 붙이고, 쪽 주소는 파일로 바로 열어도 열리게 index.html 을 붙인다
  function U(x) { if (!/^\//.test(x)) return x; var m = /^\/([^#?]*)(.*)$/.exec(x), q = m[1]; return root + (/\.\w+$/.test(q) ? q : q + (q && !/\/$/.test(q) ? '/' : '') + 'index.html') + m[2]; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var s = load(), root = document.body.dataset.root || './', page = document.body.dataset.page;
  // 들어온 경로는 방문마다 한 번만 적는다. 개인정보는 넣지 않는다
  function from() { var h = ''; try { h = document.referrer && new URL(document.referrer).hostname; } catch (e) {} return !h || h === location.hostname ? '직접·앱' : /(^|\.)naver\./.test(h) ? '네이버' : /(chatgpt|openai|perplexity|claude|gemini|copilot)\./.test(h) ? 'AI 답변' : /(^|\.)google\./.test(h) ? '구글' : '기타'; }
  var LK = 'jayeonsarm.link', VS = 'jayeonsarm.visit', visit = null;
  function log(t, k) { var x = load(); x.events = (x.events || []).slice(-999); x.events.push({ t: t, k: k || '', p: page, s: visit && visit.src, at: Date.now() }); save(x); }
  try { visit = JSON.parse(sessionStorage.getItem(VS)); } catch (e) {}
  if (!visit) visit = { src: from() };
  // 홍보 링크(?l=…)로 들어오면 30일 동안 기억했다가 상담 신청에 붙인다
  var lid = (/[?&]l=([a-z0-9]{4,12})(?:&|$)/.exec(location.search) || [])[1];
  if (lid && (s.links || []).some(function (l) { return l.id === lid; })) { try { localStorage.setItem(LK, JSON.stringify({ id: lid, at: Date.now() })); } catch (e) {} if (visit.link !== lid) { visit.link = lid; log('visit', lid); } }
  try { sessionStorage.setItem(VS, JSON.stringify(visit)); } catch (e) {}
  function linkId() { try { var l = JSON.parse(localStorage.getItem(LK)); return l && Date.now() - l.at < 30 * 864e5 ? l.id : ''; } catch (e) { return ''; } }
  log('view');

  var mb = $('.menu-btn'), gnb = $('#gnb');
  if (mb) mb.addEventListener('click', function () { var on = gnb.classList.toggle('is-open'); mb.setAttribute('aria-expanded', on); mb.textContent = on ? '닫기' : '메뉴'; document.body.classList.toggle('menu-on', on); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (gnb.classList.contains('is-open')) { mb.click(); mb.focus(); return; } var k = $('.gi.kb', gnb), pp = $('.pop'); if (k) { k.classList.remove('kb'); $('.gt', k).focus(); } else if (pp && !$('.gi:hover', gnb)) $('[data-pop-close]', pp).click(); else gnb.classList.add('shut'); });
  // 펼침 메뉴는 아래 화살표로 연다(탭으로는 큰 메뉴만 지나간다)
  gnb.addEventListener('keydown', function (e) { var t = e.target.closest('.gt'); if (e.key !== 'ArrowDown' || !t || innerWidth < 981) return; e.preventDefault(); t.parentNode.classList.add('kb'); $('.sub a', t.parentNode).focus(); });
  gnb.addEventListener('mouseover', function () { gnb.classList.remove('shut'); }); gnb.addEventListener('focusout', function (e) { var k = $('.gi.kb', gnb); if (k && !k.contains(e.relatedTarget)) k.classList.remove('kb'); if (!gnb.contains(e.relatedTarget)) gnb.classList.remove('shut'); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-track]'); if (a) log(a.dataset.track);
    var c = e.target.closest('[data-copy]');
    if (c) { var done = function (ok) { c.textContent = ok ? '복사했습니다' : c.dataset.copy; }; if (navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(function () { done(true); }, function () { done(false); }); else done(false); }
  });

  // 공지: 시작일~끝일 사이에만 보임
  var n = s.notice, today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), box = $('[data-notice]');
  if (box && n && n.on && n.text && (!n.from || n.from <= today) && (!n.to || today <= n.to)) { box.firstElementChild.textContent = n.text; box.hidden = false; }
  if (s.hours) $$('[data-hours]').forEach(function (el) { if (s.hours[el.dataset.hours]) el.textContent = s.hours[el.dataset.hours]; });
  // 진료시간에 더한 줄과 휴진 안내
  $$('.hours').forEach(function (t) { (s.hoursMore || []).forEach(function (h) { t.tBodies[0].insertAdjacentHTML('beforeend', '<tr><th scope="row">' + esc(h.label) + (h.days ? ' (' + esc(h.days) + ')' : '') + '</th><td>' + esc(h.time) + (h.memo ? ' <small>' + esc(h.memo) + '</small>' : '') + '</td></tr>'); }); if (s.hoursNote) t.insertAdjacentHTML('afterend', '<p class="note">' + esc(s.hoursNote) + '</p>'); });
  // 진료 페이지: 관리자에서 고친 제목, 첫 문단, 질문
  var PG = s.pages && s.pages[page];
  if (PG) {
    var h1 = $('main h1'), an = $('main .answer'), fb = $('main .faq');
    if (PG.h1 && h1) h1.textContent = PG.h1;
    if (PG.lead && an) an.innerHTML = esc(PG.lead).replace(/\*\*(.+?)\*\*/g, '<strong class="em-b">$1</strong>').replace(/\n/g, '<br>');
    if (PG.faq) {
      if (!fb && PG.faq.length) { var bn = $('main .band'), hs = '<section class="sec"><div class="wrap"><h2>자주 묻는 질문</h2><div class="faq"></div></div></section>'; if (bn) bn.insertAdjacentHTML('beforebegin', hs); else $('main').insertAdjacentHTML('beforeend', hs); fb = $('main .faq'); }
      if (fb) { fb.innerHTML = PG.faq.map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]).replace(/\n/g, '<br>') + '</p></details>'; }).join(''); fb.closest('section').hidden = !PG.faq.length; }
    }
  }
  // 푸터: 전화번호는 버튼과 문장 속까지 같이 바꾼다
  if (s.foot) {
    var F = s.foot, was = $('[data-ft=tel]').textContent; $$('[data-ft]').forEach(function (e) { if (F[e.dataset.ft]) e.textContent = F[e.dataset.ft]; });
    if (F.tel && F.tel !== was) { $$('a[href^="tel:"]').forEach(function (a) { a.href = 'tel:' + F.tel.replace(/-/g, ''); }); var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nd; while ((nd = w.nextNode())) if (nd.data.indexOf(was) >= 0 && !/^(SCRIPT|STYLE)$/.test(nd.parentNode.nodeName)) nd.data = nd.data.split(was).join(F.tel); }
  }
  // 의료진: 관리자에서 저장한 목록으로 다시 그린다
  if (s.doctors) {
    var D = s.doctors.filter(function (d) { return d.on !== false; }), a = $('[data-drs]'), b = $('[data-drfull]'), j = $('[data-drjump]');
    if (a) a.innerHTML = D.map(function (d) { return T.drCard(d, U); }).join('');
    if (b) b.innerHTML = D.map(function (d) { return T.drFull(d, U, $('.preview-bar') ? { days: '<span class="pending">확인 필요</span>', kind: d.ask ? ' <span class="pending">확인 필요</span>' : '' } : {}); }).join('');
    if (j) j.innerHTML = D.map(function (d) { return '<a href="#' + esc(d.id) + '">' + esc(d.name) + '</a>'; }).join('');
  }
  // 식단과 힐링 프로그램: 관리자에서 저장한 목록으로 다시 그린다
  if (s.menus) $$('[data-meals]').forEach(function (el) { el.innerHTML = s.menus.filter(function (m) { return m.on !== false; }).slice(0, +el.dataset.meals).map(function (m) { return T.meal(m, U); }).join(''); });
  var pg = $('[data-progs]');
  if (pg) {
    var PL = (s.progs || JSON.parse($('[data-pv]').dataset.list)).filter(function (p) { return p.on !== false; }), PC = PL.filter(function (p) { return p.img || p.text; }), PT = PL.filter(function (p) { return !p.img && !p.text; }), pv = $('[data-pv]'), pl = $('[data-pl]');
    if (s.progs) { pg.innerHTML = PC.map(function (p) { return T.prog(p, U); }).join(''); var pm = $('[data-progs-more]'); pm.innerHTML = PT.map(function (p) { return '<li><time datetime="' + esc(p.date) + '">' + esc(p.date.replace(/-/g, '.')) + '</time>' + esc(p.name) + '</li>'; }).join(''); pm.closest('.pg-old').hidden = !PT.length; }
    var more = $('[data-pgmore]'), lim = 9, cut = function () { Array.prototype.forEach.call(pg.children, function (e, i) { e.hidden = i >= lim; }); more.hidden = pg.children.length <= lim; }; more.onclick = function () { lim += 9; cut(); }; cut();
    var turn = function (first) { var id = location.hash.slice(1), i = -1; PC.forEach(function (p, k) { if (p.id === id) i = k; }); pv.hidden = i < 0; pl.hidden = i >= 0; pv.innerHTML = i < 0 ? '' : T.progView(PC[i], U, PC[i + 1], PC[i - 1]); if (i >= 0) { pv.scrollIntoView(); $('h2', pv).focus({ preventScroll: true }); } else if (!first && id === 'list') pl.scrollIntoView(); };
    addEventListener('hashchange', function () { turn(); }); turn(true);
  }

  if (s.fees) $$('[data-fee]').forEach(function (el) { var v = s.fees[el.dataset.fee]; if (v) el.textContent = v; });
  if (s.feeDate) $$('[data-feedate]').forEach(function (el) { el.textContent = s.feeDate; });
  var fx = $('[data-faq-extra]'), ok = (s.drafts || []).filter(function (d) { return d.ok; }); if (fx && ok.length) { fx.hidden = false; $('.faq', fx).innerHTML = ok.map(function (d) { return '<details><summary>' + esc(d.q) + '</summary><p>' + esc(d.a) + '</p></details>'; }).join(''); }

  // 메인 배너
  var M = $('[data-main]');
  if (M) {
    var box2 = $('[data-slides]', M), B = s.banners && s.banners.filter(function (x) { return x.on !== false; });
    if (B && B.length) {
      box2.innerHTML = B.map(function (x, i) { return T.slide(x, i, U, box2.dataset.sub); }).join('');
      if (B.some(function (x) { return x.font === 'serif'; })) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;700;900&display=swap">');
    }
    var sl = Array.prototype.slice.call(box2.children), cur = 0, tm, still = matchMedia('(prefers-reduced-motion: reduce)').matches, paused = still, pb = $('[data-pause]', M), ready = false;
    var video = function () { // 지금 배너의 영상만 불러온다. 사진이 먼저 보이고 영상은 뒤에 얹는다
      sl.forEach(function (e, i) { var v = $('.sl-v', e); if (v && (i !== cur || paused)) { if (v._u) URL.revokeObjectURL(v._u); v.remove(); } });
      var e = sl[cur]; if (paused || !ready || $('.sl-v', e) || (navigator.connection && navigator.connection.saveData)) return; // 휴대폰은 사진만(데이터·속도), 올린 영상 파일은 재생
      if (e.dataset.file) T.getFile(e.dataset.file).then(function (f) { if (!f || sl[cur] !== e || $('.sl-v', e)) return; var v = document.createElement('video'); v.className = 'sl-v'; v.muted = v.loop = v.autoplay = v.playsInline = true; v._u = v.src = URL.createObjectURL(f); $('.sl-in', e).insertAdjacentElement('beforebegin', v); }, function () {});
      else if (e.dataset.yt && innerWidth >= 720 && /^http/.test(location.protocol)) { var f = document.createElement('iframe'), y = e.dataset.yt; f.className = 'sl-v'; f.title = '배경 영상'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.allow = 'autoplay; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.src = 'https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&mute=1&loop=1&playlist=' + y + '&controls=0&playsinline=1&rel=0&disablekb=1'; f.onload = function () { setTimeout(function () { f.classList.add('on'); }, 4500); }; $('.sl-in', e).insertAdjacentElement('beforebegin', f); }
    };
    var show = function (n) { sl[cur].hidden = true; cur = (n + sl.length) % sl.length; sl[cur].hidden = false; $('[data-count]', M).textContent = (cur + 1) + ' / ' + sl.length; video(); next(); };
    var next = function () { clearTimeout(tm); if (!paused && sl.length > 1) tm = setTimeout(function () { if (document.hidden || M.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) next(); else show(cur + 1); }, 9000); };
    $('[data-prev]', M).onclick = function () { show(cur - 1); }; $('[data-next]', M).onclick = function () { show(cur + 1); };
    pb.onclick = function () { paused = !paused; pb.textContent = paused ? '재생' : '멈춤'; pb.classList.toggle('is-off', paused); video(); next(); };
    if (paused) { pb.textContent = '재생'; pb.classList.add('is-off'); } $('[data-count]', M).textContent = '1 / ' + sl.length; $('[data-ctl]', M).hidden = sl.length < 2 && !sl[0].dataset.yt && !sl[0].dataset.file;
    var x0; M.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true }); M.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
    var start = function () { setTimeout(function () { ready = true; video(); next(); }, 1200); }; if (document.readyState === 'complete') start(); else addEventListener('load', start);
  }

  // 팝업: 첫 화면에만, 기간 안에서, 오늘 닫은 것은 빼고
  var PB = $('[data-popups]');
  if (PB) {
    var off = {}; try { off = JSON.parse(localStorage.getItem('jayeonsarm.pop')) || {}; } catch (e) {}
    PB.innerHTML = (s.popups || JSON.parse(document.getElementById('popups').textContent)).filter(function (p) { return p.on !== false && (!p.from || p.from <= today) && (!p.to || today <= p.to) && off[p.id] !== today; }).slice(0, 3).map(function (p) { return T.popup(p, U); }).join('');
    PB.addEventListener('click', function (e) { var d = e.target.closest('[data-pop-day]'), c = d || e.target.closest('[data-pop-close]'); if (!c) return; var w = c.closest('.pop'); if (d) { off[w.dataset.pop] = today; try { localStorage.setItem('jayeonsarm.pop', JSON.stringify(off)); } catch (x) {} } w.remove(); });
  }

  // 게시판
  function board(k) { return (s.posts || []).filter(function (p) { return p.board === k && p.on !== false && (k !== 'stories' || p.ad && p.agree); }); }
  var bd = $('[data-board="notice"]'), bt = $('[data-board="tv"]'), nw = $('[data-news]');
  if (s.posts) {
    var rel = $('[data-tvrel]'); if (rel) { var RL = board('tv').filter(function (p) { return rel.dataset.tvrel.split(',').indexOf(p.id) >= 0; }); rel.innerHTML = RL.map(function (p) { return T.tv(p, U); }).join(''); rel.closest('section').hidden = !RL.length; }
    if (bd) bd.innerHTML = board('notice').map(function (p) { return T.post(p, U); }).join('') || '<p class="lead">올라온 글이 없습니다.</p>';
    if (bt) bt.innerHTML = board('tv').map(function (p) { return T.tv(p, U); }).join('') || '<li>올라온 영상이 없습니다.</li>';
    if (nw) nw.innerHTML = board('notice').slice(0, +nw.dataset.news).map(function (p) { return '<li><a href="' + U('/news/#' + p.id) + '"><time datetime="' + esc(p.date) + '">' + esc(p.date.replace(/-/g, '.')) + '</time><b>' + esc(p.title) + '</b></a></li>'; }).join('');
  }
  function files(r) { r.querySelectorAll('[data-video]').forEach(function (e) { if (e.dataset.video) T.getFile(e.dataset.video).then(function (f) { if (!f) return; var v = document.createElement('video'); v.controls = true; v.playsInline = true; v.src = URL.createObjectURL(f); e.replaceChildren(v); }, function () {}); }); }
  files(document);
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-play]'); if (!b) return; if (!/^http/.test(location.protocol)) { window.open('https://youtu.be/' + b.dataset.play); return; } var f = document.createElement('iframe'); f.className = 'yt-f'; f.title = b.getAttribute('aria-label') || '영상'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.play + '?autoplay=1&rel=0'; b.replaceWith(f); f.focus(); log('video', b.dataset.play); });

  // 호전사례: 병원이 확인한 회원만 (시안 — 운영 때는 서버가 로그인을 확인한 뒤에만 글을 보낸다)
  var gate = $('[data-gate]');
  if (gate) {
    var mem = $('[data-member]'), MK = 'jayeonsarm.member', find = function (m) { return (load().members || []).filter(function (x) { return x.email === m; })[0]; };
    var open = function () { var m = find(sessionStorage.getItem(MK)); var on = !!(m && m.ok); gate.hidden = on; mem.hidden = !on; var L = on ? board('stories') : []; $('[data-board]', mem).innerHTML = L.length ? L.map(function (p) { return T.post(p, U); }).join('') : '<p class="lead">올라온 글이 없습니다.</p>'; if (on) files(mem); };
    $('[data-join]').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target, d = Object.fromEntries(new FormData(f)), m = d.email.trim().toLowerCase(), g = $('.form-msg', f); if (find(m)) { g.textContent = '이미 신청하신 이메일입니다.'; return; } var x = load(); x.members = x.members || []; x.members.unshift({ name: d.name, email: m, at: new Date().toLocaleString('ko-KR'), ok: false }); g.textContent = save(x) ? '신청했습니다. 병원에서 확인하면 로그인하실 수 있습니다.' : '저장하지 못했습니다.'; f.reset(); });
    $('[data-login]').addEventListener('submit', function (e) { e.preventDefault(); var f = e.target, m = f.elements.email.value.trim().toLowerCase(), u = find(m), g = $('.form-msg', f); if (!u) { g.textContent = '가입하지 않은 이메일입니다. 가입을 먼저 신청해 주세요.'; return; } if (!u.ok) { g.textContent = '병원에서 확인하고 있습니다. 확인이 끝나면 로그인하실 수 있습니다.'; return; } sessionStorage.setItem(MK, m); g.textContent = ''; open(); });
    $('[data-logout]').onclick = function () { sessionStorage.removeItem(MK); open(); }; open();
  }

  // 비급여 찾기
  var fq = $('#fq');
  if (fq) {
    if (s.fees) $$('tr[data-n]').forEach(function (tr) { var v = s.fees[tr.dataset.n]; if (v) tr.lastElementChild.textContent = v; });
    $$('.fee-g').forEach(function (g) { // 관리자에서 더하거나 공개를 끈 항목
      var c = $('summary span', g), nm = g.querySelector('summary').firstChild.data.trim(), tb = $('tbody', g);
      (s.feeAdd || []).forEach(function (a) { if (a.g === nm) tb.insertAdjacentHTML('beforeend', '<tr data-n="' + esc(a.n.toLowerCase().replace(/\s/g, '')) + '"><td>' + esc(a.n) + '</td><td>' + esc(a.v) + '</td></tr>'); });
      Array.prototype.slice.call(tb.rows).forEach(function (tr) { if ((s.feeOff || {})[tr.dataset.n]) tr.remove(); });
      if (s.feeAdd || s.feeOff) c.textContent = tb.rows.length + '개';
    });
    var mt; fq.addEventListener('input', function () { clearTimeout(mt); mt = setTimeout(function () { var t = fq.value.trim().replace(/\d{3,}/g, '').slice(0, 20); if (t.length > 1 && /^찾는 항목이 없/.test($('#fq-n').textContent)) log('miss', t); }, 1500); });
    var gs = $$('.fee-g'), init = gs.map(function (g) { return g.open; });
    fq.addEventListener('input', function () {
      var t = fq.value.toLowerCase().replace(/\s/g, ''), hit = 0;
      gs.forEach(function (g, i) { var c = 0; g.querySelectorAll('tr[data-n]').forEach(function (tr) { var ok = !t || tr.dataset.n.indexOf(t) >= 0; tr.hidden = !ok; if (ok) c++; }); g.hidden = !!t && !c; g.open = t ? c > 0 : init[i]; hit += c; });
      $('#fq-n').textContent = t ? (hit ? hit + '개 항목을 찾았습니다.' : '찾는 항목이 없습니다. 전화로 문의해 주세요.') : '';
    });
    $$('.jump a').forEach(function (a) { a.addEventListener('click', function () { var d = document.getElementById(a.getAttribute('href').slice(1)); if (d) d.open = true; }); });
  }

  // 옆으로 넘기는 목록: 단추와 진행 막대. 휴대폰에서는 손으로 민다
  $$('[data-roll]').forEach(function (R) {
    var L = R.firstElementChild, bar = $('.roll-b i', R), b = R.querySelectorAll('[data-r]');
    function at() { var w = L.scrollWidth, m = w - L.clientWidth; R.classList.toggle('fit', m < 4); bar.style.width = L.clientWidth / w * 100 + '%'; bar.style.left = L.scrollLeft / w * 100 + '%'; b[0].disabled = L.scrollLeft < 4; b[1].disabled = L.scrollLeft > m - 4; }
    b.forEach(function (x) { x.addEventListener('click', function () { var c = L.children, step = c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : L.clientWidth; L.scrollBy({ left: step * x.dataset.r, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); });
    L.addEventListener('scroll', at, { passive: true }); addEventListener('resize', at); addEventListener('load', at); at();
  });
  // 사진 크게 보기: 같은 묶음([data-gal]) 안에서 이전·다음으로 넘긴다. 식단은 메뉴도 함께 보인다
  var vw, vL, vi; function view(i) {
    vi = (i + vL.length) % vL.length; var b = vL[vi], im = $('img', b), m = (b.dataset.menu || '').split('/').filter(Boolean);
    $('.vw-p', vw).innerHTML = '<img src="' + esc(im.currentSrc || im.src) + '" alt="' + esc(im.alt) + '">'; $('.vw-t', vw).innerHTML = '<h2>' + esc(b.dataset.cap) + '</h2>' + (m.length ? '<ul>' + m.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '');
    vw.classList.toggle('has-menu', !!m.length); $('.vw-n', vw).textContent = (vi + 1) + ' / ' + vL.length; $$('.vw [data-v]').forEach(function (x) { x.hidden = vL.length < 2; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-zoom]'); if (!b) return;
    if (!vw) { vw = document.createElement('dialog'); vw.className = 'vw'; vw.setAttribute('aria-label', '사진 크게 보기'); vw.innerHTML = '<div class="vw-in"><div class="vw-p"></div><div class="vw-t"></div></div><div class="vw-c"><button type="button" data-v="-1">이전</button><span class="vw-n"></span><button type="button" data-v="1">다음</button><button type="button" data-vx>닫기</button></div>'; document.body.appendChild(vw);
      vw.addEventListener('click', function (q) { var v = q.target.closest('[data-v]'); if (v) view(vi + +v.dataset.v); else if (q.target === vw || q.target.closest('[data-vx]')) vw.close(); }); vw.addEventListener('keydown', function (q) { if (q.key === 'ArrowLeft') view(vi - 1); if (q.key === 'ArrowRight') view(vi + 1); });
      var sx; vw.addEventListener('touchstart', function (q) { sx = q.touches[0].clientX; }, { passive: true }); vw.addEventListener('touchend', function (q) { var dx = q.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) view(vi + (dx < 0 ? 1 : -1)); }, { passive: true }); }
    vL = Array.prototype.slice.call((b.closest('[data-gal]') || b.parentNode).querySelectorAll('[data-zoom]')); view(vL.indexOf(b)); vw.showModal();
  });
  // 병실 사진 바꿔 보기
  $$('[data-tabs]').forEach(function (B) { var b = B.querySelectorAll('.st-b button'), g = B.querySelectorAll('.st-r figure'); b.forEach(function (x, i) { x.addEventListener('click', function () { b.forEach(function (y, k) { y.setAttribute('aria-pressed', k === i); g[k].hidden = k !== i; }); }); }); });
  $$('[data-top]').forEach(function (x) { x.addEventListener('click', function () { scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); });
  // 현재 위치 줄: 하나를 열면 다른 하나는 닫는다
  document.addEventListener('click', function (e) { $$('.tr-d[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
  // 상담 칸: 넓은 화면은 처음부터 보이고, 닫으면 이번 방문 동안 접어 둔다. 휴대폰은 눌렀을 때만 연다
  var qa = $('[data-qa]');
  if (qa) {
    var QK = 'jayeonsarm.qa', op = $$('[data-qa-open]'), sh = function (on, go) { document.body.classList.toggle('qa-on', on); op.forEach(function (o) { if (o.closest('.qk')) o.hidden = on; else o.setAttribute('aria-expanded', on); }); if (go && on) $('[name=name]', qa).focus(); };
    var shut = false; try { shut = sessionStorage.getItem(QK) === '0'; } catch (e) {}
    sh(innerWidth > 980 && !shut);
    // 첫 화면 맨 위에서는 상담 칸을 크게 보여 준다
    if (page === '/') { var lg = function () { document.body.classList.toggle('qa-lg', scrollY < 80); }; addEventListener('scroll', lg, { passive: true }); lg();
      // 한 줄 띠가 켜져도 배너가 화면 아래 끝에 맞게 높이를 잰다
      var mv = $('.main-v'), fit = function () { mv.style.removeProperty('--hh'); if (innerWidth > 980) mv.style.setProperty('--hh', Math.round(innerHeight - mv.getBoundingClientRect().top - scrollY) + 'px'); }; addEventListener('resize', fit); addEventListener('load', fit); fit(); }
    op.forEach(function (o) { o.addEventListener('click', function () { sh(!document.body.classList.contains('qa-on'), true); }); });
    $('[data-qa-x]').addEventListener('click', function () { sh(false); try { sessionStorage.setItem(QK, '0'); } catch (e) {} });
  }

  // 상담 전화 요청
  $$('[data-ask]').forEach(function (f) { f.addEventListener('submit', function (e) {
    e.preventDefault(); var d = Object.fromEntries(new FormData(f)), msg = $('.form-msg', f);
    if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(d.tel.replace(/\s/g, ''))) { msg.textContent = '연락처를 다시 확인해 주세요.'; f.elements.tel.focus(); return; }
    if (f.dataset.endpoint) { fetch(f.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) { if (!r.ok) throw 0; msg.textContent = '접수했습니다. 진료시간에 전화드리겠습니다.'; f.reset(); }).catch(function () { msg.textContent = '접수하지 못했습니다. 전화 1833-7773으로 문의해 주세요.'; }); return; }
    var x = load(); x.inbox = x.inbox || []; x.inbox.unshift({ no: Date.now(), at: new Date().toLocaleString('ko-KR'), name: d.name, tel: d.tel, topic: d.topic, time: d.time, where: $('main h1').textContent, src: visit.src, link: linkId(), st: '신규' });
    var al = x.alert || {}, mk = function (t) { return String(t || '').replace(/^(\d{2,4})-?\d{3,4}-?(\d{4})$/, '$1-****-$2'); }; [[al.sk, '담당자 알림', '카카오 알림톡', al.to], [al.ss, '담당자 알림', '문자', al.to], [al.gk, '신청자 안내', '카카오 알림톡', d.tel], [al.gs, '신청자 안내', '문자', d.tel]].forEach(function (z) { if (z[0]) (x.sent = x.sent || []).unshift({ at: new Date().toLocaleString('ko-KR'), kind: z[1], ch: z[2], to: mk(z[3]), res: '시안이라 보내지 않음' }); });
    msg.textContent = save(x) ? '시안이라 병원에는 전달되지 않습니다. 관리자의 상담 신청에서 확인하실 수 있습니다.' : '저장하지 못했습니다.'; f.reset(); log('ask', d.topic);
  }); });
})();
