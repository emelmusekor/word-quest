/* 워드 퀘스트 — 화면: 시작·지도·결과·캠프·끝없는 도전, 시작 연결, 자동 시험 */
(function () {
  'use strict';
  var W = window.WQ, $ = W.$, $$ = W.$$, Art = window.Art, G = W.G, save = W.save, Q = W.Q;
  var screens = ['title', 'map', 'battle', 'camp'];
  var campBack = 'title', campTab = 'up';
  function show(id) { screens.forEach(function (s) { $('#' + s).classList.toggle('show', s === id); }); G.screen = id; $('#sheet').classList.remove('show'); $('#result').classList.remove('show'); }
  W.show = show;
  function theme(g) { document.body.className = W.WORLD[g].cls; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function starsHtml(n, big) { var s = '<span class="stars' + (big ? ' lg' : '') + '">'; for (var i = 0; i < 3; i++) s += Art.ui(i < n ? 'star' : 'starx'); return s + '</span>'; }
  function medal(g, u) {
    var p = W.prog(g, u); if (!p.clear) return 0;
    var f = W.starSum(g, u) / (3 * W.MAPS[g].length); return f >= .85 ? 3 : f >= .65 ? 2 : 1;
  }
  function medalSvg(m) { var c = ['', '#d08a4a', '#c8d2e0', '#ffd84a'][m]; return '<svg viewBox="0 0 40 40" class="medal"><path d="M12 2 L20 16 L28 2Z" fill="#ff6b8b"/><circle cx="20" cy="24" r="13" fill="' + c + '" stroke="#2a2340" stroke-width="2.5"/><text x="20" y="29" text-anchor="middle" font-size="14" font-weight="900" fill="#2a2340">' + m + '</text></svg>'; }

  // ------------------------------------------------------------ 시작 화면
  function renderTitle() {
    var g = G.grade; theme(g);
    $$('#title .gb').forEach(function (b) { b.classList.toggle('on', +b.dataset.g === g); });
    var wd = W.WORLD[g], sv = save.camp[g];
    $('#title .tbg').innerHTML = Art.bg(g, 0) + '<div class="tart"><div class="th">' + Art.hero(g, { hat: sv.hat, color: sv.col }) + '</div><div class="tm">' + Art.mon(Art.MON[g][g === 4 ? 0 : 1]) + '</div><div class="tm b">' + Art.mon(Art.BOSS[g][g === 4 ? 0 : 0]) + '</div></div>';
    var h = '';
    for (var u = 1; u <= 12; u++) {
      var d = W.unitData(g, u), p = W.prog(g, u), m = medal(g, u), n = W.MAPS[g].length;
      var prog = p.clear ? n : (p.run ? p.run.layer : 0);
      h += '<button class="ucard' + (p.clear ? ' clear' : '') + '" data-u="' + u + '"><b class="un">' + u + '</b><span class="ut">' + esc(d.title) + '</span><span class="uk">' + esc(d.titleKo) + '</span><span class="ub"><i style="width:' + Math.round(prog / n * 100) + '%"></i></span><span class="um">' + (m ? medalSvg(m) : '') + '<em>🌟 ' + W.mastCount(g, u) + '/' + W.unitTotal(g, u) + '</em></span></button>';
    }
    $('#unitGrid').innerHTML = h;
    $('#bSound').innerHTML = Art.ui(W.sndOn() ? 'speaker' : 'mute');
  }
  $$('#title .gb').forEach(function (b) { b.onclick = function () { W.SFX.tap(); G.grade = +b.dataset.g; save.sel.g = G.grade; W.persist(); renderTitle(); }; });
  $('#unitGrid').onclick = function (e) { var c = e.target.closest('.ucard'); if (!c) return; W.SFX.tap(); openMap(G.grade, +c.dataset.u); };
  $('#bSound').onclick = function () { W.toggleSnd(); $('#bSound').innerHTML = Art.ui(W.sndOn() ? 'speaker' : 'mute'); };
  $('#bCamp').onclick = function () { W.SFX.tap(); openCamp('title'); };

  // ------------------------------------------------------------ 지도
  function newRun(g, u) {
    var P = W.prog(g, u);
    P.run = { layer: 0, hearts: W.maxHearts(g), gold: 10, potion: 1, charm: 0, picks: [], missed: [], redo: {} }; P.runs++;
    W.persist(); return P.run;
  }
  function openMap(g, u) {
    G.grade = g; G.unit = u; save.sel = { g: g, u: u }; W.persist(); theme(g);
    var P = W.prog(g, u);
    if (!P.run && !P.clear) newRun(g, u);
    try { CL.open({ grade: g, unit: u, done: W.doneCount(g, u), starSum: W.starSum(g, u), learned: W.mastCount(g, u), total: W.unitTotal(g, u) }); } catch (e) {}
    show('map'); renderMap(true);
  }
  // 천천히 읽는 학생도 한 시간에 모험을 마치게: 문제를 푼 시간이 28분을 넘으면 마지막 보스로 가는 지름길이 열려요
  var SHORT_AT = 28 * 60;
  function addTime(run) { if (run && G.t0 != null) run.t = (run.t || 0) + Math.max(0, G.playT - G.t0); G.t0 = null; }
  function shortOpen() {
    var M = W.MAPS[G.grade], run = W.prog(G.grade, G.unit).run;
    return !!run && (run.t || 0) >= SHORT_AT && run.layer < M.length - 1 && M.slice(0, run.layer).some(function (row) { return row[0].t === 'mid'; });
  }
  function goShort() { var run = W.prog(G.grade, G.unit).run; run.layer = W.MAPS[G.grade].length - 1; run.hearts = W.maxHearts(G.grade); W.persist(); renderMap(true); }
  function openShort() {
    $('#sheetCard').innerHTML = '<div class="sart">' + Art.mon(Art.BOSS[G.grade][2]) + '</div><h2>지름길이 열렸어요</h2><div class="sdiff">마지막 보스에게 바로 갈 수 있어요.<br>건너뛴 칸은 다음 모험에서 만나요.</div><div class="srow"><button class="pill" id="sBack">가던 길로</button><button class="big" id="sGo">지름길로!</button></div>';
    $('#sheet').classList.add('show');
    $('#sBack').onclick = function () { W.SFX.tap(); $('#sheet').classList.remove('show'); };
    $('#sGo').onclick = function () { W.SFX.tap(); $('#sheet').classList.remove('show'); goShort(); };
  }
  function monIdx(g, u, L, opt) { return (u * 3 + L * 7 + opt * 4) % 10; }
  function bossIdxOf(g, L) { var n = 0; W.MAPS[g].forEach(function (row, i) { if (i < L && row[0].t === 'mid') n++; }); return n; }
  function renderMap(scroll) {
    var g = G.grade, u = G.unit, P = W.prog(g, u), run = P.run, M = W.MAPS[g], wd = W.WORLD[g];
    var cur = run ? run.layer : M.length, picks = run ? run.picks : (P.picks || []);
    $('#mTitle').innerHTML = '<span class="mu">' + u + '단원</span> ' + esc(W.unitData(g, u).title);
    $('#mGold').innerHTML = run ? '<i class="gi"></i><b>' + run.gold + '</b>' : '';
    $('#mPotion').innerHTML = run ? Art.ui('potion') + '<b>' + run.potion + '</b>' + (run.charm ? Art.ui('shield') + '<b>' + run.charm + '</b>' : '') : '';
    var bar = '<span class="mw">' + wd.name + '</span><span class="mm">🌟 ' + W.mastCount(g, u) + '/' + W.unitTotal(g, u) + '</span>';
    if (!run) bar += '<button class="pill hot" id="mAgain">별 3개 다시 모험</button><button class="pill hot2" id="mEndless">끝없는 도전' + (save.endless[g + '-' + u] ? ' · ' + save.endless[g + '-' + u] : '') + '</button>';
    var sc = shortOpen(); if (sc) bar += '<button class="pill hot" id="mShort">지름길로 마지막 보스에게</button>';
    $('#mBar').innerHTML = bar;
    if (sc) { $('#mShort').onclick = function () { W.SFX.tap(); openShort(); }; if (!run.sc && W.AUTO === null) { run.sc = 1; W.persist(); openShort(); } }
    var h = '';
    for (var L = M.length - 1; L >= 0; L--) {
      var row = M[L], st = L < cur ? 'done' : L === cur ? 'cur' : 'lock', ch = picks[L] != null ? picks[L] : 0;
      h += '<div class="mrow ' + st + (row.length > 1 ? ' fork' : '') + (row[0].t === 'boss' ? ' final' : '') + '">';
      if (L === cur) h += '<div class="mhero">' + Art.hero(g, { hat: save.camp[g].hat, color: save.camp[g].col }) + '</div>';
      row.forEach(function (d, i) {
        var picked = st === 'done' && i === ch && P.stars[L] != null, skipped = st === 'done' && !picked;
        var cls = 'mnode ' + d.t + (d.hard ? ' hard' : '') + (st === 'cur' ? ' go' : '') + (skipped ? ' skip' : '') + (picked ? ' picked' : '');
        var lab = st === 'lock' && row.length > 1 ? '?' : W.nodeLabel(g, d);
        h += '<button class="' + cls + '" data-l="' + L + '" data-o="' + i + '"' + (st === 'cur' ? '' : ' tabindex="-1"') + '>' + (st === 'lock' && row.length > 1 ? Art.ui('lock') : Art.icon(W.iconOf(d))) + '<em>' + esc(lab) + '</em>' + (d.hard && st !== 'done' ? '<u>도전</u>' : (row.length > 1 && st === 'cur' && row.some(function (x) { return x.hard; }) ? '<u class="ez">쉬움</u>' : '')) + (picked ? starsHtml(P.stars[L] || 0) : '') + '</button>';
      });
      h += '</div>';
      if (W.zoneStart(g, L)) h += '<div class="zone z' + W.zoneOf(g, L) + '"><span>' + wd.zones[W.zoneOf(g, L)] + '</span></div>';
    }
    $('#mTrack').innerHTML = h;
    $('#mTrack').className = 'z' + W.zoneOf(g, Math.min(cur, M.length - 1));
    if (scroll) { var el = $('#mTrack .mrow.cur') || $('#mTrack .mrow'); setTimeout(function () { if (el) el.scrollIntoView({ block: 'center' }); }, 30); }
    var a = $('#mAgain'); if (a) a.onclick = function () { W.SFX.tap(); newRun(g, u); renderMap(true); };
    var en = $('#mEndless'); if (en) en.onclick = function () { W.SFX.tap(); startEndless(); };
  }
  $('#mTrack').onclick = function (e) {
    var n = e.target.closest('.mnode.go'); if (!n) return; W.SFX.tap(); openSheet(+n.dataset.l, +n.dataset.o);
  };
  $('#mBack').onclick = function () { W.SFX.tap(); renderTitle(); show('title'); };
  $('#mCamp').onclick = function () { W.SFX.tap(); openCamp('map'); };
  W.onQuit = function () { addTime(W.prog(G.grade, G.unit).run); W.persist(); if (G.screen === 'battle') { show('map'); renderMap(); } };

  function M0(g, L) { return W.MAPS[g][L]; }
  function openSheet(L, opt) {
    var g = G.grade, u = G.unit, d = W.MAPS[g][L][opt], P = W.prog(g, u), run = P.run;
    var boss = d.t === 'mid' || d.t === 'boss';
    var mi = monIdx(g, u, L, opt), art = boss ? Art.mon(d.t === 'boss' ? Art.BOSS[g][2] : Art.BOSS[g][bossIdxOf(g, L)]) : (d.t === 'battle' ? Art.mon(Art.MON[g][mi]) : d.t === 'bonus' ? Art.mon(g === 4 ? { c: '#ffe27a', c2: '#c9961a', b: 'round', e: 2, m: 'grin', f: ['longears', 'belly', 'crown'] } : { c: '#ffe27a', c2: '#c9961a', b: 'blob', e: 2, m: 'grin', f: ['spikes', 'crown'] }) : Art.icon(W.iconOf(d)));
    var ename = boss ? (d.t === 'boss' ? Art.BOSS[g][2].n : Art.BOSS[g][bossIdxOf(g, L)].n) : (d.t === 'battle' ? Art.MON[g][mi].n : '');
    var kinds = d.t === 'battle' || boss || d.t === 'bonus' ? d.k.map(function (k) { return W.KIND[g][k]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 4).join(' · ') : '';
    var fk = M0(g, L).length > 1 && M0(g, L).some(function (x) { return x.hard; });
    var tip = d.hard ? '<div class="sdiff hard">도전 길! 금화 두 배 · 보석 +1</div>' : fk && d.t === 'battle' ? '<div class="sdiff">쉬운 길 · 편하게 가요</div>' : d.easy ? '<div class="sdiff">처음이라 쉬워요</div>' : d.t === 'treasure' ? '<div class="sdiff">짝을 맞춰 열어요</div>' : d.t === 'shop' ? '<div class="sdiff">물약·부적을 살 수 있어요</div>' : d.t === 'rest' ? '<div class="sdiff">하트 회복 + 복습</div>' : d.t === 'riddle' ? '<div class="sdiff">글자 조각을 맞춰요</div>' : d.t === 'bonus' ? '<div class="sdiff gold">금화가 와르르!</div>' : boss ? '<div class="sdiff hard">' + (d.t === 'boss' ? '마지막 대결' : '여기가 고비!') + '</div>' : '';
    var hp = run ? '<div class="shp">' + Array.apply(null, Array(W.maxHearts(g))).map(function (_, i) { return Art.ui(i < run.hearts ? 'heart' : 'heartx'); }).join('') + '</div>' : '';
    $('#sheetCard').innerHTML = '<div class="sart">' + art + '</div><h2>' + esc(W.nodeLabel(g, d)) + '</h2>' + (ename ? '<div class="sname">' + esc(ename) + '</div>' : '') + (kinds && kinds !== W.nodeLabel(g, d) ? '<div class="skinds">' + esc(kinds) + '</div>' : '') + tip + hp + '<div class="srow"><button class="pill" id="sBack">뒤로</button><button class="big" id="sGo">출발!</button></div>';
    $('#sheet').classList.add('show');
    $('#sBack').onclick = function () { W.SFX.tap(); $('#sheet').classList.remove('show'); };
    $('#sGo').onclick = function () { W.SFX.tap(); $('#sheet').classList.remove('show'); startNode(L, opt); };
  }

  // ------------------------------------------------------------ 노드 시작
  function startNode(L, opt) {
    var g = G.grade, u = G.unit, M = W.MAPS[g], d = M[L][opt], P = W.prog(g, u), run = P.run;
    if (!run) return;
    run.redo = run.redo || {}; var redo = run.redo[L] || 0;
    if (d.t === 'shop') return openShop(L, opt, d, redo);
    launch(L, opt, d, redo);
  }
  function launch(L, opt, d, redo) {
    var g = G.grade, u = G.unit, P = W.prog(g, u), run = P.run;
    var mode = d.t === 'shop' ? 'serve' : d.t;
    var mon = monIdx(g, u, L, opt), bi = bossIdxOf(g, L);
    var dk = d.t === 'mid' ? 10 + bi : d.t === 'boss' ? 12 : d.t === 'battle' ? mon : null;
    if (dk != null) { var k = g + ':' + dk; if (!save.dex[k]) save.dex[k] = 1; }
    G.t0 = G.playT;
    W.battle.start({ g: g, u: u, layer: L, opt: opt, def: d, mode: mode, run: run, mon: mon, bossIdx: bi, redo: redo, fresh: false, onEnd: function (res) { onNodeEnd(L, opt, d, res, dk); } });
  }

  // 가게
  function openShop(L, opt, d, redo) {
    var g = G.grade, u = G.unit, run = W.prog(g, u).run;
    function draw() {
      var items = [{ id: 'potion', n: '물약', d: '하트 2개 회복', c: 12, have: run.potion, max: 3, ic: 'potion' }, { id: 'charm', n: '방패 부적', d: '다음 공격 한 번 막기', c: 18, have: run.charm, max: 2, ic: 'shield' }];
      $('#sheetCard').innerHTML = '<div class="sart sm">' + Art.icon('shop') + '</div><h2>가게</h2><div class="shopgold"><i class="gi"></i><b>' + run.gold + '</b></div><div class="shopitems">' + items.map(function (it) {
        var can = run.gold >= it.c && it.have < it.max;
        return '<div class="sitem"><span class="sic">' + Art.ui(it.ic) + '</span><div><b>' + it.n + '</b><small>' + it.d + '</small></div><span class="have">' + it.have + '/' + it.max + '</span><button class="pill buy" data-id="' + it.id + '"' + (can ? '' : ' disabled') + '><i class="gi"></i>' + it.c + '</button></div>';
      }).join('') + '</div><div class="srow"><button class="pill" id="sBack">뒤로</button><button class="big" id="sGo">손님 맞이!</button></div>';
      $$('#sheetCard .buy').forEach(function (b) {
        b.onclick = function () { var it = items.filter(function (x) { return x.id === b.dataset.id; })[0]; if (run.gold < it.c || run[it.id] >= it.max) return; run.gold -= it.c; run[it.id]++; W.SFX.coin(); W.persist(); draw(); };
      });
      $('#sBack').onclick = function () { W.SFX.tap(); $('#sheet').classList.remove('show'); renderMap(); };
      $('#sGo').onclick = function () { W.SFX.tap(); $('#sheet').classList.remove('show'); launch(L, opt, d, redo); };
    }
    show('map'); draw(); $('#sheet').classList.add('show');
  }

  // ------------------------------------------------------------ 노드 끝
  var logs = [];
  function onNodeEnd(L, opt, d, res, dk) {
    var g = G.grade, u = G.unit, P = W.prog(g, u), run = P.run, M = W.MAPS[g], wd = W.WORLD[g];
    var maxH = W.maxHearts(g);
    window.__log = logs; addTime(run);
    if (!res.win) {
      run.redo[L] = (run.redo[L] || 0) + 1; run.hearts = maxH; run.gold += Math.floor(res.gold / 2);
      W.persist();
      logs.push('L' + (L + 1) + ' lose'); G.loses = (G.loses || 0) + 1;
      var h = '<div class="rtop lose"><div class="rhero">' + Art.hero(g, { hat: save.camp[g].hat, color: save.camp[g].col }) + '</div><h2>앗, 힘이 다했어요!</h2></div><div class="rsub">바로 다시 도전해요' + (run.redo[L] >= 2 ? ' · 이번엔 도움이 켜져요' : '') + '</div>' + reviewHtml(res) + '<div class="srow"><button class="pill" id="rMap">지도로</button><button class="big" id="rGo" data-auto="1">다시 도전!</button></div>';
      showResult(h);
      $('#rGo').onclick = function () { W.SFX.tap(); $('#result').classList.remove('show'); startNode(L, opt); };
      $('#rMap').onclick = function () { W.SFX.tap(); show('map'); renderMap(); };
      if (W.AUTO === 'bad' || W.AUTO === 'idle') endTitle('END lose g' + g + ' u' + u + ' L' + (L + 1) + ' ' + d.t);
      return;
    }
    var stars = res.stars, gems = 0, goldB = 0;
    var retryable = (d.t === 'treasure' || d.t === 'riddle') && stars === 0;
    if (!retryable) {
      goldB = (d.t === 'battle' || d.t === 'mid' || d.t === 'boss' || d.t === 'bonus') ? 6 + 4 * stars : d.t === 'treasure' ? 10 + 6 * stars : d.t === 'rest' ? 2 : 0;
      if (d.hard) goldB = Math.round(goldB * 2);
      gems = stars + (d.hard ? 1 : 0) + (d.t === 'mid' ? 3 : d.t === 'boss' ? 6 : 0) + res.gems;
      if (d.t === 'treasure' && stars === 3) gems += 2;
      run.gold += res.gold + goldB; save.camp[g].gems += gems;
      run.hearts = Math.min(maxH, d.t === 'rest' ? maxH : res.hearts + 1);
      run.missed = (run.missed || []).concat(res.leftover || []).slice(-6);
      run.picks[L] = opt; P.picks = run.picks.slice();
      P.stars[L] = Math.max(P.stars[L] || 0, stars);
      if (dk != null && save.dex[g + ':' + dk] < 2) save.dex[g + ':' + dk] = 2;
      W.persist();
      logs.push('L' + (L + 1) + ' ' + d.t + ' ' + stars + '★');
      try { CL.round({ grade: g, unit: u, round: L + 1, stars: stars, done: W.doneCount(g, u), starSum: W.starSum(g, u), learned: W.mastCount(g, u), total: W.unitTotal(g, u), redo: run.redo[L] || 0 }); } catch (e) {}
    }
    var title = retryable ? (d.t === 'treasure' ? '자물쇠가 안 열렸어요' : '조금만 더!') : (d.t === 'battle' || d.t === 'mid' || d.t === 'boss' || d.t === 'bonus') ? '이겼어요!' : d.t === 'shop' ? '손님 ' + res.served + '명 도왔어요' : d.t === 'rest' ? '기운이 났어요' : d.t === 'riddle' ? '수수께끼 끝!' : '보물 상자 열기 성공!';
    var h2 = '<div class="rtop' + (retryable ? ' lose' : '') + '"><div class="rhero">' + Art.hero(g, { hat: save.camp[g].hat, color: save.camp[g].col }) + '</div><h2>' + esc(title) + '</h2>' + (retryable ? '' : starsHtml(stars, true)) + '</div>';
    var chips = '';
    if (!retryable) {
      chips += '<span class="rc"><i class="gi"></i>+' + (res.gold + goldB) + '</span><span class="rc">' + Art.ui('gem') + '+' + gems + '</span>';
      if (res.newMast) chips += '<span class="rc ok">🌟 새로 익힘 +' + res.newMast + '</span>';
      if (res.retryFixed) chips += '<span class="rc ok">다시 맞혔어요!</span>';
      if (res.best >= 4) chips += '<span class="rc">🔥 ' + res.best + '연속</span>';
    }
    h2 += '<div class="rchips">' + chips + '</div>';
    h2 += reviewHtml(res);
    var last = L + 1 >= M.length;
    if (retryable) h2 += '<div class="srow"><button class="pill" id="rNext">넘어가기</button><button class="big" id="rGo" data-auto="1">다시 열기</button></div>';
    else h2 += '<div class="srow"><button class="big" id="rNext" data-auto="1">' + (last ? '모험 끝!' : '다음 칸으로') + '</button></div>';
    showResult(h2);
    if (d.t === 'boss' || d.t === 'mid') W.SFX.win();
    var adv = function () {
      $('#result').classList.remove('show');
      run.redo[L] = 0;
      if (retryable) { P.stars[L] = Math.max(P.stars[L] || 0, 0); run.picks[L] = opt; }
      run.layer = L + 1; W.persist();
      if (run.layer >= M.length) return unitClear();
      show('map'); renderMap(true);
    };
    $('#rNext').onclick = function () { W.SFX.tap(); if (retryable) { try { CL.round({ grade: g, unit: u, round: L + 1, stars: 0, done: W.doneCount(g, u), starSum: W.starSum(g, u), learned: W.mastCount(g, u), total: W.unitTotal(g, u), redo: run.redo[L] || 0 }); } catch (e) {} } adv(); };
    if (retryable) $('#rGo').onclick = function () { W.SFX.tap(); run.redo[L] = (run.redo[L] || 0) + 1; $('#result').classList.remove('show'); startNode(L, opt); };
  }
  function reviewHtml(res) {
    if (!res.review || !res.review.length) return '';
    return '<div class="rev"><b>다시 볼 말</b>' + res.review.map(function (r) { return '<button class="rvi" data-say="' + esc(r.en).replace(/"/g, '&quot;') + '"><span>' + esc(r.en) + '</span><small>' + esc(r.ko) + '</small></button>'; }).join('') + '</div>';
  }
  function showResult(html) { $('#resCard').innerHTML = html; $('#result').classList.add('show'); }

  // ------------------------------------------------------------ 단원 클리어
  function unitClear() {
    var g = G.grade, u = G.unit, P = W.prog(g, u), wd = W.WORLD[g];
    var first = !P.clear; P.clear = true; P.run = null;
    var m = medal(g, u), gems = first ? 12 : 4; save.camp[g].gems += gems;
    var cnt = W.cleared(g), sv = save.camp[g], newC = null;
    for (var i = 0; i < W.COMP_AT.length; i++) { var cd = Art.COMP[g][i]; if (cnt >= W.COMP_AT[i] && sv.comps.indexOf(cd.id) < 0) { sv.comps.push(cd.id); if (!sv.act) sv.act = cd.id; newC = newC || cd; } }
    W.persist();
    var h = '<div class="rtop win"><h2>' + u + '단원 모험 끝!</h2>' + medalSvg(m).replace('class="medal"', 'class="medal bigm"') + '<div class="rsub">' + esc(wd.name) + '을 지켰어요</div></div><div class="rchips"><span class="rc">' + Art.ui('gem') + '+' + gems + '</span><span class="rc ok">🌟 ' + W.mastCount(g, u) + '/' + W.unitTotal(g, u) + '</span></div>';
    if (newC) h += '<div class="newc">' + Art.mon(newC.sp) + '<b>새 동료! ' + esc(newC.n) + '</b></div>';
    h += '<div class="srow col"><button class="big" id="rEnd" data-auto="1">끝없는 도전</button><button class="pill" id="rAgain">별 3개 다시 모험</button><button class="pill" id="rMap">단원 고르기</button></div>';
    showResult(h);
    W.SFX.win();
    logs.push('CLEAR'); window.__log = logs;
    $('#rEnd').onclick = function () { W.SFX.tap(); startEndless(); };
    $('#rAgain').onclick = function () { W.SFX.tap(); $('#result').classList.remove('show'); newRun(g, u); show('map'); renderMap(true); };
    $('#rMap').onclick = function () { W.SFX.tap(); renderTitle(); show('title'); };
    if (W.AUTO !== null) endTitle('END win g' + g + ' u' + u + ' nodes=' + W.MAPS[g].length + ' stars=' + W.starSum(g, u) + ' loses=' + (G.loses || 0) + ' q=' + (G.qN || 0) + ' t=' + Math.round(G.playT) + 's kinds=' + Object.keys(W.seenKinds).filter(function (k) { return k[0] !== '*'; }).length);
  }

  // ------------------------------------------------------------ 끝없는 도전
  function startEndless() {
    var g = G.grade, u = G.unit;
    $('#result').classList.remove('show');
    W.battle.start({ g: g, u: u, layer: 0, opt: 0, def: { t: 'battle', k: [], n: 6 }, mode: 'endless', run: { gold: 0, potion: 2, charm: 0, hearts: W.maxHearts(g) }, mon: 0, fresh: true, mixU: u, onEnd: function (res) {
      var key = g + '-' + u, best = save.endless[key] || 0, n = res.wave, rec = n > best; if (rec) save.endless[key] = n;
      var gems = n * 2; save.camp[g].gems += gems; W.persist();
      var h = '<div class="rtop"><div class="rhero">' + Art.hero(g, { hat: save.camp[g].hat, color: save.camp[g].col }) + '</div><h2>' + n + '마리 쓰러뜨렸어요!</h2><div class="rsub">' + (rec ? '새 기록!' : '내 기록 ' + best + '마리') + '</div></div><div class="rchips"><span class="rc">' + Art.ui('gem') + '+' + gems + '</span><span class="rc">🔥 ' + res.best + '연속</span></div><div class="srow"><button class="pill" id="rMap">지도로</button><button class="big" id="rGo" data-auto="1">또 도전!</button></div>';
      showResult(h);
      $('#rGo').onclick = function () { W.SFX.tap(); startEndless(); };
      $('#rMap').onclick = function () { W.SFX.tap(); openMap(g, u); };
      if (W.AUTO !== null) endTitle('END endless g' + g + ' u' + u + ' wave=' + n);
    } });
  }
  var ended = false;
  function endTitle(t) { if (ended) return; ended = true; if (W.AUTO !== null) document.title = t; window.__end = t; }

  // ------------------------------------------------------------ 캠프
  function openCamp(from) { campBack = from; theme(G.grade); show('camp'); renderCamp(campTab); }
  $('#cBack').onclick = function () { W.SFX.tap(); if (campBack === 'map') { show('map'); renderMap(); } else { renderTitle(); show('title'); } };
  $$('#camp .gb').forEach(function (b) { b.onclick = function () { W.SFX.tap(); renderCamp(b.dataset.t); }; });
  function renderCamp(tab) {
    campTab = tab; var g = G.grade, sv = save.camp[g], body = '';
    $$('#camp .gb').forEach(function (b) { b.classList.toggle('on', b.dataset.t === tab); });
    $('#cGem').innerHTML = Art.ui('gem') + '<b>' + sv.gems + '</b>';
    var hero = '<div class="chero">' + Art.hero(g, { hat: sv.hat, color: sv.col }) + '</div>';
    if (tab === 'up') {
      body = '<div class="cwrap">' + hero + '<div class="cups">' + ['wl', 'sl', 'kl'].map(function (k) {
        var up = W.UP[k], lv = sv[k], mx = k === 'sl' ? W.maxShield(g) : up.max, cost = up.cost[lv], can = lv < mx && sv.gems >= cost;
        var pips = ''; for (var i = 0; i < mx; i++) pips += '<i class="' + (i < lv ? 'on' : '') + '"></i>';
        return '<div class="cup"><div><b>' + up.n + '</b><small>' + up.d + '</small><div class="pips">' + pips + '</div></div>' + (lv >= mx ? '<span class="max">최고!</span>' : '<button class="pill buy" data-k="' + k + '"' + (can ? '' : ' disabled') + '>' + Art.ui('gem') + cost + '</button>') + '</div>';
      }).join('') + '</div></div>';
    } else if (tab === 'co') {
      body = '<div class="cgrid">' + Art.COMP[g].map(function (c, i) {
        var own = sv.comps.indexOf(c.id) >= 0, on = sv.act === c.id;
        return '<div class="ccard' + (own ? '' : ' lock') + (on ? ' on' : '') + '"><div class="cart">' + Art.mon(c.sp) + '</div><b>' + (own ? esc(c.n) : '???') + '</b><small>' + (own ? esc(c.d) : '단원 ' + W.COMP_AT[i] + '개를 깨면 만나요') + '</small>' + (own ? '<button class="pill pick" data-id="' + c.id + '">' + (on ? '함께하는 중' : '함께 가기') + '</button>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (tab === 'dr') {
      var ts = W.totalStars(g);
      body = '<div class="cwrap">' + hero + '<div class="cdr"><div class="hats">' + W.HAT_AT.map(function (h) {
        var ok = ts >= h[1], on = sv.hat === h[0];
        return '<button class="hatb' + (on ? ' on' : '') + (ok ? '' : ' lock') + '" data-h="' + h[0] + '"' + (ok ? '' : ' disabled') + '><span>' + W.HAT_NAME[h[0]] + '</span>' + (ok ? '' : '<em>★' + h[1] + '</em>') + '</button>';
      }).join('') + '</div><div class="cols">' + Object.keys(Art.COLORS).map(function (c) { return '<button class="colb' + (sv.col === c ? ' on' : '') + '" data-c="' + c + '" style="background:' + Art.COLORS[c] + '" aria-label="옷 색"></button>'; }).join('') + '</div><div class="rsub">모은 별 ★' + ts + '</div></div></div>';
    } else {
      var all = Art.MON[g].concat(Art.BOSS[g]);
      body = '<div class="dgrid">' + all.map(function (m, i) {
        var v = save.dex[g + ':' + i] || 0;
        return '<div class="dcard' + (v ? '' : ' lock') + (v === 2 ? ' beat' : '') + '"><div class="dart">' + Art.mon(m) + '</div><b>' + (v ? esc(m.n) : '???') + '</b>' + (v === 2 ? '<em>쓰러뜨림</em>' : '') + '</div>';
      }).join('') + '</div>';
    }
    $('#campBody').innerHTML = body;
    $$('#campBody .buy').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, up = W.UP[k], c = up.cost[sv[k]]; if (sv.gems < c) return; sv.gems -= c; sv[k]++; W.SFX.coin(); W.persist(); renderCamp('up'); }; });
    $$('#campBody .pick').forEach(function (b) { b.onclick = function () { W.SFX.tap(); sv.act = sv.act === b.dataset.id ? '' : b.dataset.id; W.persist(); renderCamp('co'); }; });
    $$('#campBody .hatb').forEach(function (b) { b.onclick = function () { W.SFX.tap(); sv.hat = b.dataset.h; W.persist(); renderCamp('dr'); }; });
    $$('#campBody .colb').forEach(function (b) { b.onclick = function () { W.SFX.tap(); sv.col = b.dataset.c; W.persist(); renderCamp('dr'); }; });
  }

  // ------------------------------------------------------------ 자동 시험
  var autoT = 0;
  function autoDriver(dt) {
    if (W.AUTO === null || ended) return;
    autoT += dt; if (autoT < .35) return; autoT = 0;
    var mode = W.AUTO;
    if (G.screen === 'map' && !$('#result').classList.contains('show')) {
      if (Q.has('endless')) return;
      if ($('#sheet').classList.contains('show')) { var go = $('#sGo'); if (go) go.click(); return; }
      var g = G.grade, u = G.unit, P = W.prog(g, u);
      if (!P.run) { newRun(g, u); renderMap(); }
      var L = P.run.layer, row = W.MAPS[g][L]; if (!row) return;
      var opt = (Q.get('route') === 'b' && row.length > 1) ? 1 : (Q.get('route') === 'x' && row.length > 1 ? (L % 2) : 0);
      startNode(L, opt);
    } else if ($('#result').classList.contains('show')) {
      var b = $('#resCard [data-auto]'); if (b) { if ((G.loses || 0) > 30) { endTitle('END lose g' + G.grade + ' u' + G.unit + ' (too many)'); return; } b.click(); }
    }
  }

  // ------------------------------------------------------------ 시작
  function loop() {
    var last = performance.now();
    function frame(now) { var dt = Math.min(.1, (now - last) / 1000); last = now; W.G.clock += dt; W.battle.tick(dt); requestAnimationFrame(frame); }
    if (W.AUTO === null) requestAnimationFrame(frame);
    else {
      var speed = +(Q.get('speed') || 8);
      setInterval(function () { for (var i = 0; i < speed; i++) { W.battle.tick(.033); autoDriver(.033); } }, 33);
    }
  }
  function boot() {
    $('#bPause').innerHTML = Art.ui('pause'); $('#pSound').textContent = '소리 ' + (W.sndOn() ? '켬' : '끔');
    var g = +Q.get('g'); if (g === 4 || g === 6) G.grade = g; else G.grade = save.sel.g === 6 ? 6 : 4;
    G.unit = save.sel.u || 1;
    renderTitle(); show('title');
    try { CL.mount($('#clHost')); CL.ready(function (i) { if (i.grade && !Q.get('g') && W.AUTO === null && G.screen === 'title') { G.grade = i.grade; save.sel.g = G.grade; renderTitle(); } });
      CL.back(function () { // 태블릿의 뒤로 가기는 한 화면씩 돌아가요
        if ($('#sheet').classList.contains('show')) { $('#sheet').classList.remove('show'); return true; }
        if (G.screen === 'title') return false;
        if (G.screen === 'battle') { if (W.battle.state()) W.battle.pause(!$('#pauseBox').classList.contains('show')); else openMap(G.grade, G.unit); return true; }
        if (G.screen === 'camp') { $('#cBack').onclick(); return true; }
        renderTitle(); show('title'); return true;
      }); } catch (e) {}
    var u = +Q.get('u');
    if (u >= 1 && u <= 12) openMap(G.grade, u);
    else if (W.AUTO !== null) openMap(G.grade, 1);
    if (W.AUTO !== null && Q.has('endless')) { setTimeout(startEndless, 200); }
    window.__wq = { W: W, G: G, nodeEnd: onNodeEnd, clear: unitClear, openSheet: openSheet, shortOpen: shortOpen, goShort: goShort };
    loop();
  }
  boot();
})();
