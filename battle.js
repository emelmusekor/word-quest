/* 워드 퀘스트 — 대결 엔진(대결·보스·가게 손님·쉼터 복습·수수께끼·보물 자물쇠·끝없는 도전) + 자동 시험 */
(function () {
  'use strict';
  var W = window.WQ, $ = W.$, QG = W.QG, Art = window.Art, G = W.G;
  var B = null;
  var ABIL = { bunny: 'heal', robot: 'heal', squirrel: 'hint', alien: 'hint', owl: 'time', comet: 'time', dragon: 'fire', moon: 'fire' };
  var SPEED_SUB = { 4: ['meanW', 'pic', 'listenW'], 6: ['meanS', 'qa', 'meanW'] };
  var seen = {};
  var RECENT = [], recentFor = '';
  W.seenKinds = seen;

  function sh(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function comp() { var id = W.save.camp[B.g].act; return W.save.camp[B.g].comps.indexOf(id) >= 0 ? id : ''; }
  function abil() { return ABIL[comp()] || ''; }

  // ------------------------------------------------------------ 시작
  function start(o) {
    if (recentFor !== o.g + '-' + o.u) { RECENT = []; recentFor = o.g + '-' + o.u; }
    var g = o.g, u = o.u, def = o.def, mode = o.mode || (def.t === 'mid' || def.t === 'boss' || def.t === 'bonus' ? def.t : def.t);
    var hard = !!def.hard, help = (o.redo || 0) >= 2 ? 1 : 0;
    var bossy = def.t === 'mid' || def.t === 'boss';
    B = {
      mode: mode, g: g, u: u, def: def, run: o.run, onEnd: o.onEnd, layer: o.layer, redo: o.redo || 0, help: help, hard: hard,
      N: def.n || 8, qi: 0, kindI: 0, kinds: def.k || ['meanW'], bags: {}, retry: [], missed: {}, mixU: o.mixU || 0,
      combo: 0, bestCombo: 0, lost: 0, gold: 0, gems: 0, newMast: 0, right: 0, wrong: 0, served: 0, left: 0, success: 0,
      q: null, state: 'idle', t: 0, tmax: 1, rd: 0, el: 0, idle: 0, idleAcc: 0, quiet: 0, golden: false, tw: 0, pos: 0, chips: [], m: null, thinkT: 0, over: false, hintUsed: false,
      charge: 0, shield: 0, strike: false, sinceStrike: 0, phase: -1, phases: def.t === 'boss' ? 3 : def.t === 'mid' ? 2 : 1, wave: 0, healN: 0, mon: o.mon, bossIdx: o.bossIdx || 0, since: 0
    };
    var run = o.run;
    B.maxH = W.maxHearts(g) + (help ? 2 : 0);
    B.hearts = Math.min(B.maxH, (run ? run.hearts : B.maxH));
    if (mode === 'rest') { B.hearts = B.maxH; if (run) { run.potion = Math.min(3, (run.potion || 0) + 1); } }
    if (o.fresh || o.redo) B.hearts = B.maxH;
    var hpN = B.N * 16 * (hard ? 1.12 : 1) * (help ? .75 : (o.redo || 0) === 1 ? .9 : 1);
    if (mode === 'endless') { hpN = 8 * 16; B.N = 8; }
    B.max = B.hp = hpN;
    if (mode === 'rest' && run) { B.retry = (run.missed || []).slice(0, 4); run.missed = []; }
    G.screen = 'battle'; W.show('battle');
    buildArena();
    $('#qbody').innerHTML = ''; $('#qhead').innerHTML = '';
    setHud();
    W.clearLater();
    try { window.CL && CL.begin(); } catch (e) {}
    var intro = mode === 'serve' ? '손님이 왔어요!' : mode === 'rest' ? '쉼터에서 한숨!' : mode === 'riddle' ? '수수께끼!' : mode === 'treasure' ? '보물 상자 발견!' : mode === 'bonus' ? (g === 4 ? '황금 토끼 출현!' : '황금 별똥별 출현!') : def.t === 'boss' ? '마지막 보스!' : def.t === 'mid' ? '중간 보스!' : mode === 'endless' ? '끝없는 도전!' : '대결 시작!';
    banner(intro);
    B.state = 'intro';
    W.later(AUTO_FAST() ? .3 : 1.1, nextQ);
  }
  // 몬스터 성질: 단단함(빨리 맞혀야 뚫림) · 흡혈(틀리면 회복) · 분노(화나면 강타가 잦음)
  var TR_MON = ['', 'armor', 'leech', 'rage', 'armor', 'leech', 'rage', 'armor', 'leech', 'rage'];
  var TR_TXT = { armor: ['단단해요', '빨리 맞혀 뚫어요!'], leech: ['틀리면 회복', '틀리면 회복해요!'], rage: ['화나면 강해요', '화났다! 강타 조심!'] };
  function traitNow() {
    if (!B || B.def.easy) return '';
    var m = B.mode, ph = Math.max(0, B.phase);
    if (m === 'boss') return ['armor', 'leech', 'rage'][ph] || '';
    if (m === 'mid') return ['armor', 'rage'][ph] || '';
    if (m !== 'battle') return '';
    return TR_MON[B.mon != null ? B.mon : 0] || '';
  }
  function rageOn() { return B.tr === 'rage' && (B.mode !== 'battle' || B.hp <= B.max * .5); }
  function updateTrait() {
    var tr = traitNow(), e = $('#enemy'), chip = $('#eTrait');
    B.tr = tr;
    var on = tr === 'rage' ? rageOn() : !!tr;
    e.classList.toggle('t-armor', tr === 'armor'); e.classList.toggle('t-leech', tr === 'leech'); e.classList.toggle('t-rage', tr === 'rage' && on);
    if (chip) { chip.textContent = tr ? TR_TXT[tr][0] : ''; chip.className = tr ? 'on ' + tr + (on ? ' act' : '') : ''; }
    var key = tr + (on ? '1' : '0');
    if (tr && on && B.trShown !== key) { B.trShown = key; W.later(.35, function () { if (B && !B.over) { fl(TR_TXT[tr][1], tr === 'armor' ? 'praise' : 'bad', 60, 14); } }); }
  }
  function AUTO_FAST() { return W.AUTO !== null; }

  function buildArena() {
    var g = B.g, zone = B.mode === 'endless' ? (B.u % 3) : W.zoneOf(g, B.layer || 0);
    $('#arenaBg').innerHTML = Art.bg(g, zone);
    var sp;
    if (B.mode === 'serve' || B.mode === 'rest' || B.mode === 'riddle' || B.mode === 'treasure') {
      sp = B.mode === 'serve' ? Art.MON[g][(B.layer + 3) % 10] : null;
    }
    var main = B.def.t === 'boss' ? Art.BOSS[g][2] : B.def.t === 'mid' ? Art.BOSS[g][B.bossIdx] : B.mode === 'bonus' ? goldMon(g) : Art.MON[g][B.mon != null ? B.mon : 0];
    B.espec = main; B.ename = main.n;
    var showE = B.mode === 'battle' || B.mode === 'mid' || B.mode === 'boss' || B.mode === 'bonus' || B.mode === 'endless';
    $('#enemy').innerHTML = showE ? Art.mon(main) : (sp ? Art.mon(sp) : (B.mode === 'rest' ? Art.icon('rest') : B.mode === 'treasure' ? Art.icon('treasure') : Art.icon('riddle')));
    $('#enemy').className = 'enemy' + (B.def.t === 'boss' || B.def.t === 'mid' ? ' huge' : '') + (showE ? '' : ' prop');
    $('#eBar').style.display = showE ? '' : 'none';
    $('#eName').textContent = showE ? main.n : '';
    var sv = W.save.camp[g];
    $('#hero').innerHTML = Art.hero(g, { hat: sv.hat, color: sv.col });
    var c = comp();
    var cd = c ? Art.COMP[g].filter(function (x) { return x.id === c; })[0] : null;
    $('#comp').innerHTML = cd ? Art.mon(cd.sp) : '';
    $('#comp').style.display = cd ? '' : 'none';
    $('#bComp').style.display = (abil() === 'hint') ? '' : 'none';
    $('#bComp').innerHTML = cd ? Art.mon(cd.sp) : '';
    $('#nodeTag').textContent = B.mode === 'endless' ? '끝없는 도전 · ' + (B.wave + 1) : W.nodeLabel(g, B.def);
    $('#battle').className = 'screen show ' + W.WORLD[g].cls;
    $('#fxLayer').innerHTML = '';
    $('#enemy').classList.remove('charge', 'ko'); $('#enemyBox').classList.remove('kod'); skillUI();
    // 등장 연출: 일반은 옆에서 튀어 들어오고, 보스는 위에서 쿵 떨어지며 화면이 흔들림
    var huge = B.def.t === 'boss' || B.def.t === 'mid', en = $('#enemy'), ar = $('#arena');
    ar.classList.toggle('bossy', huge && showE);
    if (showE && !AUTO_FAST()) {
      en.classList.add('ent');
      setTimeout(function () { en.classList.remove('ent'); }, huge ? 950 : 750);
      if (huge) { setTimeout(function () { ar.classList.add('quake'); setTimeout(function () { ar.classList.remove('quake'); }, 480); }, 480); }
    }
  }
  function goldMon(g) { return g === 4 ? { n: '황금 토끼', c: '#ffe27a', c2: '#c9961a', b: 'round', e: 2, m: 'grin', f: ['longears', 'belly', 'crown'] } : { n: '황금 별똥별', c: '#ffe27a', c2: '#c9961a', b: 'blob', e: 2, m: 'grin', f: ['spikes', 'crown'] }; }

  // ------------------------------------------------------------ 문제 고르기
  function pickItem(kind) {
    var src = QG.src(kind); if (src === 'u') return null;
    var g = B.g, u = B.u, bag = B.bags[kind];
    if (!bag || !bag.length) {
      var list = [];
      if (B.mixU) { for (var k = 1; k <= B.mixU; k++) list = list.concat(QG.items(src, g, k)); }
      else list = QG.items(src, g, u);
      list = list.filter(function (it) { return QG.ok(kind, it, g); });
      if (list.length < 4 && !B.mixU) list = list.concat(QG.pool(src, g, u, true).filter(function (it) { return QG.ok(kind, it, g); }));
      if (!list.length) list = QG.pool(src, g, u, false).filter(function (it) { return QG.ok(kind, it, g); });
      bag = B.bags[kind] = sh(list);
    }
    // 같은 낱말·문장이 가까이서 또 나오지 않게: 최근에 낸 것과 가장 먼 것을 골라요
    var bi = bag.length - 1, best = -1;
    for (var j = bag.length - 1; j >= 0 && best < 99; j--) {
      var at = recentAt(itemKey(bag[j])); if (at > best) { best = at; bi = j; }
    }
    var it = bag.splice(bi, 1)[0]; noteRecent(it); return it;
  }
  // 조각 글자: 대문자·마침표로 자리를 알아채지 못하게 보여 주고, 놓이면 제 모습으로 바뀌어요
  function nz(x) { return String(x).replace(/[.,?!]+$/, '').toLowerCase(); }
  function same(a, b) { return nz(a) === nz(b); }
  function dispTile(q, t) {
    if (q.join === '') return t.toLowerCase();
    var d = t.replace(/[.,?!]+$/, '');
    if (t === q.sol[0] && !/^I($|')/.test(d)) d = d.charAt(0).toLowerCase() + d.slice(1);
    return d;
  }
  function itemKey(it) { return it ? (it.en || it.q || '') : ''; }
  function recentAt(k) { var i = RECENT.indexOf(k); return i < 0 ? 99 : RECENT.length - 1 - i; }
  function noteRecent(it) { var k = itemKey(it); if (!k) return; var i = RECENT.indexOf(k); if (i >= 0) RECENT.splice(i, 1); RECENT.push(k); if (RECENT.length > 8) RECENT.shift(); }
  function curKinds() {
    var ks = B.kinds, ph = B.phases;
    if (B.mode === 'endless') { var all = Object.keys(W.KIND[B.g]).filter(function (k) { return k.indexOf('match') !== 0 && k !== 'speed'; }); return all; }
    if (ph <= 1) return ks;
    var per = Math.ceil(ks.length / ph), p = Math.min(ph - 1, Math.max(0, B.phase));
    var r = ks.slice(p * per, p * per + per); return r.length ? r : ks;
  }
  function makeQ() {
    var g = B.g, u = B.u, kind, item, q;
    if (B.mode === 'treasure') { kind = B.kinds[0]; q = QG.make(kind, g, u, null); q.t0 = kind; return q; }
    if (B.retry.length && (B.qi % 3 === 2 || B.mode === 'rest') && B.mode !== 'riddle') {
      var r = B.retry.shift(); q = QG.make(r.kind, g, u, r.item); q.retry = true; q.rn = (r.n || 0) + 1; q.item = r.item; q.kind0 = r.kind; noteRecent(r.item); return q;
    }
    var ks = curKinds();
    kind = ks[B.kindI++ % ks.length];
    if (B.mode === 'endless') kind = ks[Math.floor(Math.random() * ks.length)];
    var speed = kind === 'speed' || (B.mode === 'bonus' && false);
    if (kind === 'speed') { var sub = SPEED_SUB[g]; kind = sub[(B.qi) % sub.length]; }
    item = pickItem(kind);
    var uu = B.mixU ? 1 + Math.floor(Math.random() * B.mixU) : u;
    q = QG.make(kind, g, uu, item); q.item = item; q.kind0 = kind; q.speed = speed || B.mode === 'bonus' || B.mode === 'serve';
    if (B.def.k.indexOf('speed') >= 0 && B.mode !== 'serve') q.speed = true;
    if (B.mode === 'riddle') addDecoy(q);
    return q;
  }
  function addDecoy(q) {
    if (q.fmt !== 'tiles') return;
    var g = B.g, cand = [], have = q.sol.map(nz);
    if (q.join === '') { cand = 'abcdefghijklmnoprstuwy'.split('').filter(function (x) { return have.indexOf(x) < 0; }); }
    else { W.C['g' + g].forEach(function (x, i) { if (i !== B.u - 1) x.sentences.forEach(function (s) { s.en.split(' ').forEach(function (t, ti) { if (have.indexOf(nz(t)) < 0 && /^[A-Za-z]{3,}[.?!]?$/.test(t)) cand.push(ti === 0 ? t.charAt(0).toLowerCase() + t.slice(1) : t); }); }); }); }
    if (!cand.length) return;
    var d = cand[Math.floor(Math.random() * cand.length)];
    if (q.join !== '' && !/[.?!]$/.test(d) === false) d = d.replace(/[.?!]$/, '');
    q.tiles = sh(q.tiles.concat([d])); q.decoy = d;
  }
  // 1초에 영어 다섯 글자를 읽는 학생이 문제와 보기를 끝까지 읽는 시간(60초까지)
  function readT(q) {
    var t = [(q.head || {}).big];
    if (q.fmt === 'choice') q.opts.forEach(function (o) { t.push(o.t); });
    else if (q.fmt === 'tiles') { if (q.join !== '') t.push(q.tiles.join(' ')); }
    else q.pairs.forEach(function (p) { t.push(p[0], p[1]); });
    return ENGR.extra(t, 5, 60);
  }
  function timeFor(q) {
    var g = B.g, t;
    if (q.fmt === 'choice') t = g === 4 ? 11 : 10;
    else if (q.fmt === 'tiles') t = (g === 4 ? 9 : 8) + q.sol.length * (q.join === '' ? 1.5 : 2.6) + (q.kind === 'dict' ? 3 : 0);
    else t = g === 4 ? 42 : 38;
    if (q.speed && q.fmt === 'choice') t = g === 4 ? 7 : 6.5;
    if (B.mode === 'riddle') t = 32;
    if (B.mode === 'rest') t = 14 + (q.fmt === 'tiles' ? q.sol.length : 0);
    if (B.mode === 'serve') t = (g === 4 ? 9 : 8) + (q.fmt === 'tiles' ? q.sol.length * 1.2 : 0);
    if (B.hard) t *= .9;
    if (B.def.t === 'boss' && B.phase >= 2) t *= .92;
    // 읽는 시간은 따로 더 줘요. 빨리 맞혔는지는 이 시간을 빼고 재요
    t += B.rd = readT(q);
    if (abil() === 'time') t *= 1.25;
    if (B.help) t *= 1.3;
    return t;
  }

  // ------------------------------------------------------------ 다음 문제
  function nextQ() {
    if (!B || B.over) return;
    var fighting = B.mode === 'battle' || B.mode === 'mid' || B.mode === 'boss' || B.mode === 'bonus' || B.mode === 'endless';
    if (fighting && B.hp <= 0) {
      if (B.mode === 'endless') { B.wave++; B.hp = B.max = 8 * 16 * (1 + B.wave * .05); B.hearts = Math.min(B.maxH, B.hearts + 1); var ms = Art.MON[B.g]; B.espec = ms[Math.floor(Math.random() * ms.length)]; $('#enemy').classList.remove('ko'); $('#enemy').innerHTML = Art.mon(B.espec); $('#eName').textContent = B.espec.n; $('#nodeTag').textContent = '끝없는 도전 · ' + (B.wave + 1); banner((B.wave + 1) + '번째 몬스터!'); setHud(); }
      else return win();
    }
    if (!fighting && B.qi >= B.N) return win();
    if (B.mode === 'treasure' && B.qi >= 1) return win();
    // 보스 단계 바뀜
    if (B.phases > 1) {
      var ph = Math.min(B.phases - 1, Math.floor((1 - B.hp / B.max) * B.phases));
      if (ph !== B.phase) { var first = B.phase < 0; B.phase = ph; if (!first) { banner(ph === B.phases - 1 && B.phases === 3 ? '보스가 화났어요!' : (ph + 1) + '단계!'); W.SFX.boom(); shake(); B.kindI = 0; if (B.hearts < B.maxH) { B.hearts = Math.min(B.maxH, B.hearts + 2); fl('♥ +2', 'heal', 22, 55); W.SFX.heal(); } } }
    } else B.phase = 0;
    var q;
    try { q = makeQ(); } catch (e) { W.err(e); return; }
    if (!q) { W.err('문제 없음 ' + B.kinds); return; }
    B.q = q; B.qi++; G.qN = (G.qN || 0) + 1; B.tw = 0; B.pos = 0; B.hintUsed = B.hintUsed; B.m = null;
    seen[B.g + ':' + q.kind] = 1; seen['*' + B.g + ':' + q.kind] = 1;
    var gp = B.hard ? .2 : .12;
    B.golden = fighting && B.mode !== 'bonus' && B.qi > 2 && !q.speed && Math.random() < gp && !(B.def.easy);
    if (B.mode === 'bonus') B.golden = false;
    else if (!B.golden && fighting && B.mode === 'battle' && !B.def.easy && !B.goldSeen && B.qi === 6 && !q.speed && B.N >= 10) B.golden = true;
    if (B.golden) B.goldSeen = 1;
    B.strike = false; $('#enemy').classList.remove('charge'); updateTrait();
    if (fighting && B.mode !== 'bonus' && !B.def.easy && !B.golden && !q.speed && q.fmt !== 'match' && B.qi >= 3) {
      B.sinceStrike++;
      if (B.sinceStrike >= (rageOn() ? 2 : B.phases > 1 ? 3 : 4) && (rageOn() || Math.random() < .7)) { B.strike = true; B.sinceStrike = 0; }
    }
    B.tmax = B.t = timeFor(q);
    B.state = 'ask'; B.thinkT = 0;
    showQ();
    if (B.strike) { $('#enemy').classList.add('charge'); fl('강타 준비!', 'bad', 62, 19); W.SFX.no(); }
    setHud();
  }

  // ------------------------------------------------------------ 문제 그리기
  function showQ() {
    var q = B.q, h = q.head || {}, g = B.g;
    var label = q.kind === 'matchPic' || q.kind === 'matchKo' || q.kind === 'matchQA' || q.kind === 'matchS' ? W.KIND[g][q.kind] : (q.speed && !(B.mode === 'serve') ? '스피드 연타' : W.KIND[g][q.kind] || '');
    if (B.mode === 'serve') label = '손님 ' + (B.qi) + '/' + B.N;
    if (B.mode === 'rest') label = '복습 ' + B.qi + '/' + B.N;
    if (B.mode === 'riddle') label = '수수께끼 ' + B.qi + '/' + B.N;
    var s = '<div class="qtag' + (B.golden ? ' gold' : B.strike ? ' hot' : '') + '">' + esc(label) + (q.retry ? ' · 다시!' : '') + (B.golden ? ' · 황금 문제 ✨' : '') + (B.strike ? ' · 강타 막기!' : '') + '</div>';
    if (q.fmt !== 'match') {
      var ear = h.ear && W.ttsOK() && !W.noEar, txt = h.big || '';
      if (h.ear && !ear) txt = h.fb || '';
      s += '<div class="qh">';
      if (h.emoji) s += '<div class="qe">' + h.emoji + '</div>';
      if (ear) s += '<button class="spk lg" data-say="' + esc(h.spk) + '" aria-label="다시 듣기">' + Art.ui('speaker') + '<span>다시 듣기</span></button><button class="nosnd">소리가 안 나요</button>';
      else if (h.spk && W.ttsOK()) s += '<button class="spk" data-say="' + esc(h.spk) + '" aria-label="듣기">' + Art.ui('speaker') + '</button>';
      if (txt) s += '<div class="qbig' + (txt.length > 34 ? ' xs' : txt.length > 20 ? ' sm' : '') + '">' + esc(txt) + '</div>';
      if (h.sub) s += '<div class="qsub">' + esc(h.sub) + '</div>';
      s += '</div>';
    }
    $('#qhead').innerHTML = s;
    var body = '';
    if (q.fmt === 'choice') {
      var lens = Math.max.apply(null, q.opts.map(function (o) { return (o.t || '').length; }));
      body = '<div class="opts' + (lens > 30 ? ' long' : lens > 16 ? ' mid' : '') + (q.opts.every(function (o) { return !o.t; }) ? ' emo' : '') + '">' + q.opts.map(function (o, i) {
        return '<button class="opt" data-i="' + i + '"><b class="no">' + (i + 1) + '</b>' + (o.e ? '<span class="oe">' + o.e + '</span>' : '') + (o.t ? '<span class="ot">' + esc(o.t) + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    } else if (q.fmt === 'tiles') {
      B.chips = q.tiles.map(function (t) { return { t: t, d: dispTile(q, t), used: false }; });
      body = '<div class="slots' + (q.join === '' ? ' letters' : '') + '">' + q.sol.map(function () { return '<i class="slot"></i>'; }).join('') + '</div><div class="pool' + (q.join === '' ? ' letters' : '') + '">' + B.chips.map(function (c, i) { return '<button class="chip" data-i="' + i + '">' + esc(c.d) + '</button>'; }).join('') + '</div>';
    } else {
      var L = sh(q.pairs.map(function (p, i) { return { t: p[0], i: i }; })), R = sh(q.pairs.map(function (p, i) { return { t: p[1], i: i }; }));
      B.m = { sel: null, done: 0, wrong: 0 };
      var cell = function (c, side) { var emo = q.emo && side === 'L'; return '<button class="mc ' + side + (emo ? ' emo' : '') + '" data-side="' + side + '" data-i="' + c.i + '">' + esc(c.t) + '</button>'; };
      body = '<div class="match"><div class="mcol">' + L.map(function (c) { return cell(c, 'L'); }).join('') + '</div><div class="mcol">' + R.map(function (c) { return cell(c, 'R'); }).join('') + '</div></div>';
    }
    $('#qbody').innerHTML = body;
    $('#qpanel').classList.toggle('golden', B.golden);
    if (h.spk) W.later(.15, function () { if (B && B.q === q) W.say(h.spk); });
    if (q.fmt === 'match') $('#qhead').innerHTML = s;
  }

  // ------------------------------------------------------------ 입력
  function touch() { if (B) { B.idle = 0; B.idleAcc = 0; B.quiet = 0; } }
  // 답한 뒤 영어를 온전히 보여 줘요(듣기·빈칸·철자·이상한 문장 — 읽고 소리와 이어지게)
  function revealAns() {
    var q = B.q, h = q.head || {}, full = h.full || (h.ear ? h.fb : ''); if (!full) return;
    var qh = document.querySelector('#qhead .qh'); if (!qh) return;
    var big = qh.querySelector('.qbig'); if (!big) { big = document.createElement('div'); qh.appendChild(big); }
    big.className = 'qbig rv' + (full.length > 34 ? ' xs' : full.length > 20 ? ' sm' : ''); big.textContent = full;
    var sub = qh.querySelector('.qsub'); if (sub && h.fsub) sub.textContent = h.fsub;
  }
  function pickOpt(i) {
    if (!B || B.state !== 'ask' || B.q.fmt !== 'choice') return;
    touch();
    var q = B.q, btns = W.$$('#qbody .opt');
    if (btns[i] && btns[i].classList.contains('gone')) return;
    B.state = 'fx';
    revealAns();
    if (i === q.ans) { btns[i].classList.add('right'); correct(); }
    else { btns[i].classList.add('wrong'); btns[q.ans].classList.add('right'); wrong('wrong'); }
  }
  // 뜻이 같은 다른 어순(twice a week 를 앞에 두기 등)도 맞게 받아요
  function paths() { if (!B.paths || B.pathQ !== B.q || !B.pos) { B.pathQ = B.q; B.paths = B.q.join === '' ? [{ t: B.q.sol, d: B.q.sol }] : ENGR.orders(B.q.sol); } return B.paths; }
  function tapChip(i) {
    if (!B || B.state !== 'ask' || B.q.fmt !== 'tiles') return;
    touch();
    var q = B.q, c = B.chips[i]; if (!c || c.used) return;
    var btns = W.$$('#qbody .chip'), slots = W.$$('#qbody .slot');
    var go = paths().filter(function (p) { return same(c.t, p.t[B.pos]); });
    if (go.length) {
      B.paths = go;
      c.used = true; btns[i].classList.add('used'); btns[i].classList.remove('hl'); for (var z = 0; z <= B.pos; z++) slots[z].textContent = go[0].d[z]; slots[B.pos].classList.add('on'); B.pos++; W.SFX.tap();
      if (B.pos === q.sol.length) { B.state = 'fx'; correct(); }
    } else {
      B.tw++; B.combo = 0; B.t = Math.max(.6, B.t - 2.5); btns[i].classList.add('shake'); setTimeout(function () { btns[i].classList.remove('shake'); }, 400); W.SFX.no(); setHud();
      if (B.tw >= 3) { B.state = 'fx'; W.$$('#qbody .slot').forEach(function (s, k) { s.textContent = q.sol[k]; s.classList.add('rev'); }); wrong('taps'); }
    }
  }
  function tapCell(el) {
    if (!B || B.state !== 'ask' || B.q.fmt !== 'match' || el.classList.contains('done')) return;
    touch();
    var m = B.m, side = el.dataset.side, i = +el.dataset.i;
    if (!m.sel) { m.sel = el; el.classList.add('sel'); W.SFX.tap(); return; }
    if (m.sel === el) { el.classList.remove('sel'); m.sel = null; return; }
    if (m.sel.dataset.side === side) { m.sel.classList.remove('sel'); m.sel = el; el.classList.add('sel'); return; }
    var a = m.sel; a.classList.remove('sel'); m.sel = null;
    if (+a.dataset.i === i) {
      a.classList.add('done'); el.classList.add('done'); m.done++; W.SFX.ok();
      if (m.done === B.q.pairs.length) { B.state = 'fx'; correct(); }
    } else {
      m.wrong++; B.t = Math.max(.6, B.t - 4); W.SFX.no(); [a, el].forEach(function (x) { x.classList.add('shake'); setTimeout(function () { x.classList.remove('shake'); }, 400); }); setHud();
    }
  }

  // ------------------------------------------------------------ 정답/오답
  function markKeys(ok) {
    var q = B.q; if (!q.keys) return;
    q.keys.forEach(function (k) {
      if (ok) { if (q.retry && q.item && B.mlist) delete B.mlist[q.item.en || q.item.q]; if ((!B.missed[k] || q.retry) && W.addMast(B.g, B.u, k)) B.newMast++; if (q.retry) B.retryFixed = (B.retryFixed || 0) + 1; }
      else B.missed[k] = 1;
    });
  }
  // 한 칸이 4분 가까이 걸릴 것 같으면 공격이 그만큼 세져요(긴 글을 천천히 읽는 학생도 끝까지 갈 수 있게)
  function pushMul(dmg) {
    if (B.mode === 'endless' || B.right < 2) return 1;
    var n = B.right + B.wrong, hits = Math.max(1, (225 - B.el) / (B.el / n)) * B.right / n;
    return Math.max(1, Math.min(B.el > 225 ? 99 : 4, B.hp / dmg / hits));
  }
  function correct() {
    var q = B.q, g = B.g;
    markKeys(true); B.right++; B.combo++; if (B.combo > B.bestCombo) B.bestCombo = B.combo;
    B.since++;
    W.SFX.ok(B.combo - 1);
    var tf = Math.max(0, Math.min(1, B.t / (B.tmax - B.rd)));
    var mode = B.mode;
    if (mode === 'battle' || mode === 'mid' || mode === 'boss' || mode === 'bonus' || mode === 'endless') {
      var dmg = 12 * W.atk(g) * (.8 + .6 * Math.min(.8, tf));
      var tag = '';
      if (q.fmt === 'match') dmg = 24;
      if (B.golden) { dmg *= 2; B.gold += 5; }
      if (B.strike) { dmg *= rageOn() ? 1.8 : 1.5; tag = '막았다!'; W.SFX.crit(); $('#enemy').classList.remove('charge'); }
      else if (B.tr === 'armor' && q.fmt === 'choice' && !B.golden && !q.speed) { if (tf > .55) { dmg *= 1.25; tag = '관통!'; W.SFX.crit(); } else { dmg *= .65; tag = '딱딱해요'; W.SFX.hit(); } }
      else if (tf > .6) { dmg *= 1.1; tag = '빨라요!'; W.SFX.hit(); } else W.SFX.hit();
      var skill = false;
      if (B.charge < 4) { B.charge++; if (B.charge === 4) { W.later(.5, function () { if (B) { fl('기술 준비!', 'skill', 50, 19); W.SFX.heal(); } }); } skillUI(); }
      if (B.help) dmg *= 1.15;
      var pm = pushMul(dmg); dmg *= pm;
      if (pm > 1.2 && !B.pushed) { B.pushed = 1; tag = '힘이 모였어요!'; }
      dmg = Math.round(dmg);
      B.hp = Math.max(0, B.hp - dmg);
      var coinGain = mode === 'bonus' ? 2 + Math.min(B.combo, 6) : 1; B.gold += coinGain; if (mode === 'bonus') W.SFX.coin();
      attackFx(dmg, skill, tag, q);
      if (abil() === 'heal' && B.since % 5 === 0 && B.hearts < B.maxH) { B.hearts++; fl('♥ +1', 'heal', 22, 55); W.SFX.heal(); }
      if (q.retry) fl('다시 맞혔어요!', 'praise', 62, 27);
    } else if (mode === 'serve') {
      var gg = B.golden ? 8 : (3 + (tf > .5 ? 2 : 0)); B.gold += gg; B.served++; fl('+' + gg, 'gold', 60, 27); W.SFX.coin();
    } else if (mode === 'rest') { B.gems++; fl('+1 보석', 'gold', 60, 27); W.SFX.coin(); }
    else if (mode === 'riddle') { B.success++; B.gold += 8; fl('+8', 'gold', 60, 27); W.SFX.coin(); }
    else if (mode === 'treasure') { fl('열렸다!', 'praise', 60, 27); }
    setHud();
    var ko = B.hp <= 0 && mode !== 'endless' && mode !== 'bonus' ? (AUTO_FAST() ? 0 : .5) : 0;
    W.later((mode === 'treasure' ? .6 : (q.fmt === 'tiles' ? .8 : .85)) + ko, nextQ);
  }
  function wrong(why) {
    var q = B.q, mode = B.mode;
    markKeys(false); B.wrong++; B.combo = 0;
    if (q.item && q.keys && q.keys.length) { var mi = q.item, men = mi.en || mi.q; if (men && mi.ko) { B.mlist = B.mlist || {}; B.mlist[men] = { en: men, ko: mi.ko }; } }
    if (q.item && !q.retry && q.keys && q.keys.length && B.retry.length < 4) B.retry.push({ kind: q.kind0, item: q.item });
    else if (q.item && q.retry && B.retry.length < 4 && q.rn < 2) B.retry.push({ kind: q.kind0, item: q.item, n: q.rn });
    if (q.fmt === 'choice') { var r = W.$$('#qbody .opt')[q.ans]; if (r) r.classList.add('right'); }
    W.SFX.no();
    if (q.fmt === 'tiles' && why === 'time') W.$$('#qbody .slot').forEach(function (s, k) { s.textContent = q.sol[k]; s.classList.add('rev'); });
    if (mode === 'battle' || mode === 'mid' || mode === 'boss' || mode === 'bonus' || mode === 'endless') {
      var n = (B.golden || B.strike) ? 2 : 1;
      if (B.tr === 'leech' && B.hp > 0 && B.mode !== 'bonus') { var lh = Math.round(B.max * .12); B.hp = Math.min(B.max, B.hp + lh); fl('+' + lh + ' 회복', 'bad', 68, 30); }
      W.later(.4, function () { enemyAttack(n); });
      W.later(q.fmt === 'tiles' ? 1.7 : 1.35, nextQ);
    } else if (mode === 'serve') { B.left++; fl('손님이 갔어요', 'bad', 60, 27); W.later(1.2, nextQ); }
    else if (mode === 'rest') { W.later(1.2, nextQ); }
    else if (mode === 'riddle') { W.later(1.4, nextQ); }
    else if (mode === 'treasure') { B.fail = true; W.later(.9, function () { B.over = true; finish({ win: true, stars: 0 }); }); }
    setHud();
  }
  function enemyAttack(n) {
    if (!B || B.over || (B.hp <= 0 && B.mode !== 'bonus')) return; // 이미 쓰러뜨린 몬스터는 때리지 못해요
    var arena = $('#arena');
    $('#enemy').classList.add('atk'); setTimeout(function () { $('#enemy').classList.remove('atk'); }, 500);
    $('#enemy').classList.remove('charge');
    if (B.shield > 0) { B.shield--; fl('얼음 방패!', 'praise', 25, 45); W.SFX.heal(); skillUI(); return; }
    if (B.run && B.run.charm > 0) { B.run.charm--; fl('방패 부적!', 'praise', 25, 45); W.SFX.heal(); setHud(); return; }
    B.hearts = Math.max(0, B.hearts - n); B.lost += n;
    arena.classList.add('hurt'); setTimeout(function () { arena.classList.remove('hurt'); }, 420);
    $('#hero').classList.add('ouch'); setTimeout(function () { $('#hero').classList.remove('ouch'); }, 500);
    fl('-' + n + ' ♥', 'bad', 24, 50); W.SFX.hurt(); setHud();
    if (B.hearts <= 0) { B.state = 'dead'; W.clearLater(); W.later(.9, lose); }
  }
  function timeout() {
    if (B.state !== 'ask') return;
    B.state = 'fx';
    // 읽다가 한 번 늦은 것은 손을 뗀 것으로 치지 않아요. 두 문제를 내리 그냥 보내면 그때부터 하트가 깎여요
    if (++B.quiet < 2) { B.idle = 0; B.idleAcc = 0; }
    var q = B.q;
    if (q.fmt === 'match') { var left = q.pairs.length - B.m.done; wrong('time'); return; }
    wrong('time');
  }

  // ------------------------------------------------------------ 효과
  var flLive = [];
  function fl(text, cls, x, y) {
    // 같은 자리에 떠 있는 글자가 있으면 그 위로 쌓아 겹쳐 읽기 어렵지 않게
    var now = Date.now(); flLive = flLive.filter(function (o) { return now - o.t < 1200; });
    var cand = [[0, 0], [0, 12], [-26, 0], [26, 0], [0, -12], [-26, 12], [26, 12], [0, 24], [-26, 24], [26, 24], [-26, -12], [26, -12], [0, 36], [-26, 36], [26, 36]];
    var ww = String(text).length * (cls === 'crit' ? 5.2 : 3.6) + 4, bx = x, by = y, bn = 99;
    for (var ci = 0; ci < cand.length && bn > 0; ci++) {
      var cx = Math.max(ww / 2 + 3, Math.min(97 - ww / 2, x + cand[ci][0])), cy = Math.max(10, Math.min(42, y + cand[ci][1]));
      var nn = flLive.filter(function (o) { return Math.abs(o.y - cy) < 11 && Math.abs(o.x - cx) < (o.w + ww) / 2; }).length;
      if (nn < bn) { bn = nn; bx = cx; by = cy; }
    }
    x = bx; y = by;
    flLive.push({ t: now, x: x, y: y, w: ww });
    var d = document.createElement('div'); d.className = 'fl ' + (cls || ''); d.textContent = text; d.style.left = x + '%'; d.style.top = y + '%';
    var FL = $('#fxLayer'); FL.appendChild(d);
    // 실제 글자 폭을 재서(가장 커지는 순간 1.15배) 화면 좌우 밖으로 나가지 않게 한다
    var lw = FL.clientWidth, half = d.offsetWidth * 1.15 / 2 + 6;
    if (lw > 0) { var px = x / 100 * lw; px = half * 2 >= lw ? lw / 2 : Math.max(half, Math.min(lw - half, px)); d.style.left = Math.round(px) + 'px'; }
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1200);
  }
  function banner(t) { var b = $('#banner'); b.textContent = t; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
  // 맞는 자리에서 튀는 조각들(별·불꽃)과 쓰러질 때 연출
  function burst(n, hot) {
    var L = $('#fxLayer'), cols = hot ? ['#ff8a3a', '#ffd84a', '#ff5a2a'] : ['#ffe14d', '#fff', '#9af0ff'];
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i'); p.className = 'pt'; var a = Math.random() * 6.283, r = 40 + Math.random() * 70;
      p.style.left = '65%'; p.style.top = '56%'; p.style.background = cols[i % cols.length];
      p.style.setProperty('--dx', Math.round(Math.cos(a) * r) + 'px'); p.style.setProperty('--dy', Math.round(Math.sin(a) * r - 20) + 'px');
      L.appendChild(p); (function (x) { setTimeout(function () { if (x.parentNode) x.parentNode.removeChild(x); }, 800); })(p);
    }
  }
  function koFx() {
    if (!B || B.koDone || B.mode === 'serve') return; B.koDone = 1;
    var big = B.def.t === 'boss' || B.def.t === 'mid';
    $('#enemy').classList.add('ko'); $('#enemyBox').classList.add('kod'); burst(big ? 30 : 20, 1); shake(); W.SFX.boom && W.SFX.boom();
    var h = $('#heroBox'); h.classList.add('cheer'); setTimeout(function () { h.classList.remove('cheer'); }, 900);
    if (B.mode === 'battle' || B.mode === 'mid' || B.mode === 'boss') fl(big ? '대승리!' : '쓰러뜨렸다!', 'crit', 50, 19);
    if (B.mode === 'endless') setTimeout(function () { if (B) B.koDone = 0; }, 900);
  }
  function shake() { var a = $('#arena'); a.classList.add('quake'); setTimeout(function () { a.classList.remove('quake'); }, 500); }
  function attackFx(dmg, skill, tag, q) {
    var h = $('#heroBox'); h.classList.add('atk'); setTimeout(function () { h.classList.remove('atk'); }, 420);
    var cb = B.combo >= 3 && !skill;
    var s = document.createElement('div'); s.className = 'shot' + (skill ? ' huge' : cb ? ' bigshot' : ''); s.innerHTML = Art.ui('star');
    $('#fxLayer').appendChild(s); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 700);
    var e = $('#enemy'); setTimeout(function () { e.classList.add('hit'); setTimeout(function () { e.classList.remove('hit'); }, 350); }, 250);
    fl('-' + dmg, skill || dmg >= 20 ? 'crit' : 'dmg', 70, 37);
    setTimeout(function () { if (!B) return; burst(skill ? 14 : 6 + Math.min(B.combo, 6) * 2, skill ? 1 : 0); if (skill || B.combo >= 5) shake(); if (B.hp <= 0) koFx(); }, 300);
    var nm = tag || '';
    if (nm && B.hp > 0) fl(nm, skill ? 'skill' : 'praise', 50, 19);
    if (B.combo >= 2) { var cc = $('#combo'); cc.textContent = B.combo + '연속!'; cc.classList.remove('pop'); void cc.offsetWidth; cc.classList.add('pop'); }
  }

  // ------------------------------------------------------------ 표시줄
  function setHud() {
    if (!B) return;
    var h = '';
    for (var i = 0; i < B.maxH; i++) h += Art.ui(i < B.hearts ? 'heart' : 'heartx');
    $('#hearts').innerHTML = h;
    $('#hearts').style.display = (B.mode === 'serve' || B.mode === 'treasure' || B.mode === 'riddle') ? 'none' : '';
    var run = B.run || { gold: 0, potion: 0, charm: 0 };
    $('#goldN').textContent = (run.gold || 0) + B.gold;
    $('#bPotion').innerHTML = Art.ui('potion') + '<b>' + (run.potion || 0) + '</b>';
    $('#bPotion').classList.toggle('dim', !(run.potion > 0 && B.hearts < B.maxH));
    $('#bPotion').style.display = (B.mode === 'serve' || B.mode === 'treasure' || B.mode === 'rest' || B.mode === 'riddle') ? 'none' : '';
    $('#charmN').innerHTML = run.charm > 0 ? Art.ui('shield') + '<b>' + run.charm + '</b>' : '';
    var showE = B.mode === 'battle' || B.mode === 'mid' || B.mode === 'boss' || B.mode === 'bonus' || B.mode === 'endless';
    $('#eHp').style.width = (showE ? Math.max(0, B.hp / B.max * 100) : 0) + '%';
    $('#comboChip').textContent = B.combo >= 2 ? B.combo + '연속' : '';
    $('#comboChip').classList.toggle('on', B.combo >= 2);
    $('#bComp').classList.toggle('dim', B.hintUsed);
    var p = B.state === 'ask' ? Math.max(0, B.t / B.tmax) : (B.state === 'fx' ? Math.max(0, B.t / B.tmax) : 1);
    var tb = $('#timeI'); tb.style.width = (p * 100) + '%'; tb.className = p < .25 ? 'low' : p < .55 ? 'mid' : '';
    skillUI();
  }
  function skillUI() {
    var bar = $('#skillBar'); if (!bar || !B) return;
    var fighting = B.mode === 'battle' || B.mode === 'mid' || B.mode === 'boss' || B.mode === 'bonus' || B.mode === 'endless';
    bar.style.display = fighting ? '' : 'none';
    var ready = B.charge >= 4;
    bar.className = ready ? 'ready' : '';
    var pips = ''; for (var i = 0; i < 4; i++) pips += '<i class="' + (i < B.charge ? 'on' : '') + '"></i>';
    $('#skPips').innerHTML = pips + (B.shield > 0 ? '<em>🧊' + B.shield + '</em>' : '');
    var heal = bar.querySelector('[data-sk="heal"]'); if (heal) heal.classList.toggle('dim', B.hearts >= B.maxH);
  }
  function useSkill(kind) {
    if (!B || B.over || B.charge < 4 || (B.state !== 'ask' && B.state !== 'fx') || B.hp <= 0) return;
    if (kind === 'heal' && B.hearts >= B.maxH) return;
    touch(); B.charge = 0;
    if (kind === 'fire') {
      var dmg = Math.round(12 * W.atk(B.g) * W.skillMul(B.g) * .65);
      B.hp = Math.max(0, B.hp - dmg); W.SFX.crit(); attackFx(dmg, true, '불꽃!', B.q || {});
      if (B.hp <= 0 && B.state === 'ask') { B.state = 'fx'; W.later(AUTO_FAST() || B.mode === 'endless' || B.mode === 'bonus' ? .8 : 1.3, nextQ); }
    } else if (kind === 'heal') {
      B.hearts = Math.min(B.maxH, B.hearts + 2); fl('♥ +2', 'heal', 22, 55); fl('회복!', 'skill', 50, 19); W.SFX.heal();
    } else {
      B.shield = 2; fl('얼음 방패!', 'praise', 25, 45); W.SFX.heal();
    }
    skillUI(); setHud();
  }
  function usePotion() {
    if (!B || B.over || !B.run || !(B.run.potion > 0) || B.hearts >= B.maxH || B.state === 'dead' || B.state === 'intro') return;
    touch(); B.run.potion--; B.hearts = Math.min(B.maxH, B.hearts + 2); fl('♥ +2', 'heal', 22, 55); W.SFX.heal(); setHud();
  }
  function useHint() {
    if (!B || B.state !== 'ask' || B.hintUsed || abil() !== 'hint') return;
    touch(); var q = B.q; B.hintUsed = true;
    if (q.fmt === 'choice') {
      var wr = []; q.opts.forEach(function (o, i) { if (i !== q.ans) wr.push(i); }); wr = sh(wr).slice(0, 2);
      var bs = W.$$('#qbody .opt'); wr.forEach(function (i) { bs[i].classList.add('gone'); });
    } else if (q.fmt === 'tiles') {
      var exp = paths()[0].t[B.pos]; var bs2 = W.$$('#qbody .chip');
      for (var i = 0; i < B.chips.length; i++) if (!B.chips[i].used && same(B.chips[i].t, exp)) { bs2[i].classList.add('hl'); break; }
    } else {
      var m = B.m, cells = W.$$('#qbody .mc:not(.done)');
      if (cells.length) { var id = cells[0].dataset.i; cells.filter(function (c) { return c.dataset.i === id; }).forEach(function (c) { c.classList.add('hl'); }); }
    }
    W.SFX.heal(); setHud();
  }

  // ------------------------------------------------------------ 끝
  function win() {
    if (B.over) return; B.over = true; B.state = 'over';
    var mode = B.mode, stars = 1, lost = B.lost;
    if (mode === 'endless') return finish({ win: false, endless: true, wave: B.wave });
    if (mode === 'battle' || mode === 'mid' || mode === 'boss' || mode === 'bonus') { stars = lost <= 1 ? 3 : lost <= 3 ? 2 : 1; if (B.redo > 0) stars = Math.min(stars, 2); }
    else if (mode === 'serve') stars = B.served >= 6 ? 3 : B.served >= 4 ? 2 : 1;
    else if (mode === 'rest') stars = B.gems >= 4 ? 3 : B.gems >= 3 ? 2 : 1;
    else if (mode === 'riddle') stars = B.success >= 3 ? 3 : B.success >= 2 ? 2 : 1;
    else if (mode === 'treasure') { var f = (B.t - B.rd) / (B.tmax - B.rd); stars = f > .5 ? 3 : f > .2 ? 2 : 1; }
    W.SFX.win();
    finish({ win: true, stars: stars });
  }
  function lose() {
    if (!B || B.over) return; B.over = true; B.state = 'over'; W.SFX.lose();
    if (B.mode === 'endless') return finish({ win: false, endless: true, wave: B.wave });
    finish({ win: false });
  }
  function finish(res) {
    var b = B;
    res.mode = b.mode; res.gold = b.gold; res.gems = b.gems; res.newMast = b.newMast; res.lost = b.lost; res.redo = b.redo; res.hearts = b.hearts; res.served = b.served;
    res.best = b.bestCombo; res.right = b.right; res.wrong = b.wrong; res.def = b.def; res.wave = b.wave; res.retryFixed = b.retryFixed || 0; res.leftover = b.retry; res.review = Object.keys(b.mlist || {}).slice(-3).map(function (k) { return b.mlist[k]; });
    res.ename = b.ename; res.egrade = b.g; res.layer = b.layer;
    try { speechSynthesis.cancel(); } catch (e) {}
    W.clearLater();
    var cb = b.onEnd; B = null; $('#qbody').innerHTML = '';
    if (cb) cb(res);
  }
  function quit() { if (B) { B.over = true; B = null; } W.clearLater(); try { speechSynthesis.cancel(); } catch (e) {} }

  // ------------------------------------------------------------ 시간 흐름
  var paused = false;
  function pause(on) { if (!B || B.over) return; paused = on; $('#pauseBox').classList.toggle('show', on); if (on) { try { speechSynthesis.cancel(); } catch (e) {} } }
  function tick(dt) {
    W.runTasks(dt);
    if (!B || B.over || paused) return;
    G.playT += dt;
    var fighting = B.mode === 'battle' || B.mode === 'mid' || B.mode === 'boss' || B.mode === 'bonus' || B.mode === 'endless';
    if (fighting && (B.state === 'ask' || B.state === 'fx')) {
      B.idle += dt; B.el += dt;
      // 손을 떼면: 읽는 시간이 지나고 10초쯤 뒤부터 1.5초마다 하트가 깎여요
      if (B.idle > (B.q && B.q.fmt === 'choice' ? Math.max(10, B.tmax) : Math.max(15, 10 + B.rd))) { B.idleAcc += dt; if (B.idleAcc >= 1.5) { B.idleAcc = 0; enemyAttackIdle(); } }
    }
    if (B && B.state === 'ask') {
      B.t -= dt;
      if (B.t <= 0) timeout();
      if (W.AUTO !== null && B) autoStep(dt);
    }
    if (B) { var p = Math.max(0, B.t / B.tmax); var tb = $('#timeI'); tb.style.width = (B.state === 'ask' ? p * 100 : 100) + '%'; var cl = p < .25 ? 'low' : p < .55 ? 'mid' : ''; if (tb.className !== cl) tb.className = cl; }
  }
  function enemyAttackIdle() {
    if (B.hp <= 0) return;
    if (B.run && B.run.charm > 0) { B.run.charm--; setHud(); return; }
    B.hearts = Math.max(0, B.hearts - 1); B.lost += 1; fl('-1 ♥ (졸지 마요!)', 'bad', 24, 50); $('#arena').classList.add('hurt'); setTimeout(function () { $('#arena').classList.remove('hurt'); }, 300); W.SFX.hurt(); setHud();
    if (B.hearts <= 0) { B.state = 'dead'; W.clearLater(); W.later(.9, lose); }
  }

  // ------------------------------------------------------------ 자동 시험 봇
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function autoStep(dt) {
    var mode = W.AUTO; if (mode === 'idle') return;
    if (B.run && B.run.potion > 0 && B.hearts <= 1 && B.hearts < B.maxH && B.mode !== 'serve') usePotion();
    if (B.charge >= 4 && mode !== 'bad') useSkill(B.hearts <= B.maxH - 2 ? 'heal' : 'fire');
    B.thinkT += dt;
    var q = B.q, mid = mode === 'mid';
    // 평범한 학생: 생각하는 시간이 길고 정답률 75% 쯤
    if (mid && B.planQ !== q) { B.planQ = q; B.plan = { ok: Math.random() < .75, think: rnd(2.5, 6.5) + (q.head && q.head.ear ? 1 : 0), tileBad: .08 }; if (q.speed) B.plan.think = rnd(1.8, 4); }
    if (q.fmt === 'choice') {
      if (B.thinkT < (mid ? B.plan.think : (B.q.speed ? 2.0 : 4.0))) return;
      var okc = mode === 'bad' ? false : mid ? B.plan.ok : mode === 'mix' ? Math.random() < .8 : true;
      var i = q.ans; if (!okc) { do { i = Math.floor(Math.random() * 4); } while (i === q.ans); }
      pickOpt(i);
    } else if (q.fmt === 'tiles') {
      if (B.thinkT < (mid ? (B.pos === 0 ? B.plan.think + 1 : rnd(1, 2.4)) : (B.pos === 0 ? 3.0 : 1.2))) return; B.thinkT = 0;
      var exp = q.sol[B.pos], idx = -1;
      var bad = mode === 'bad' || (mode === 'mix' && Math.random() < .12) || (mid && Math.random() < .09);
      for (var k = 0; k < B.chips.length; k++) { if (B.chips[k].used) continue; if (bad ? !same(B.chips[k].t, exp) : same(B.chips[k].t, exp)) { idx = k; break; } }
      if (idx < 0) for (var k2 = 0; k2 < B.chips.length; k2++) if (!B.chips[k2].used) { idx = k2; break; }
      if (idx >= 0) tapChip(idx);
    } else {
      if (B.thinkT < (mid ? rnd(2.5, 4.5) : 2.2)) return; B.thinkT = 0;
      var left = W.$$('#qbody .mc.L:not(.done)')[0]; if (!left) return;
      var id = left.dataset.i, right = W.$$('#qbody .mc.R:not(.done)').filter(function (c) { return c.dataset.i === id; })[0];
      if (mode === 'bad' || (mid && Math.random() < .15)) { var other = W.$$('#qbody .mc.R:not(.done)').filter(function (c) { return c.dataset.i !== id; })[0]; if (other) { tapCell(left); tapCell(other); return; } }
      tapCell(left); tapCell(right);
    }
  }

  // ------------------------------------------------------------ 이벤트 연결
  document.addEventListener('click', function (e) {
    var t = e.target;
    var ns = t.closest && t.closest('.nosnd'); if (ns) { showText(); touch(); return; }
    var spk = t.closest && t.closest('[data-say]'); if (spk) { W.say(spk.dataset.say); touch(); return; }
    if (!B) return;
    var sk = t.closest('.skb'); if (sk) { useSkill(sk.dataset.sk); return; }
    var opt = t.closest('.opt'); if (opt) { pickOpt(+opt.dataset.i); return; }
    var chip = t.closest('.chip'); if (chip) { tapChip(+chip.dataset.i); return; }
    var mc = t.closest('.mc'); if (mc) { tapCell(mc); return; }
  });
  // 소리가 안 나는 기기: 들을 말 대신 글자를 보여 줘요
  function showText() { W.noEar = true; var hd = $('#qhead'); if (B && B.q && B.state === 'ask' && hd.querySelector('.nosnd')) { var qq = B.q, hh = qq.head || {}; var tg = hd.querySelector('.qtag'); hd.innerHTML = (tg ? tg.outerHTML : '') + '<div class="qh"><div class="qbig' + ((hh.fb || '').length > 34 ? ' xs' : (hh.fb || '').length > 20 ? ' sm' : '') + '">' + esc(hh.fb || '') + '</div></div>'; } }
  W.onSilent = showText;
  document.addEventListener('keydown', function (e) {
    if (!B || paused) return;
    var k = e.key;
    if (B.q && B.q.fmt === 'choice' && /^[1-4]$/.test(k)) { pickOpt(+k - 1); e.preventDefault(); return; }
    if (B.q && B.q.fmt === 'tiles' && B.state === 'ask' && B.q.join === '' && /^[a-zA-Z]$/.test(k)) {
      var exp = B.q.sol[B.pos], lk = k;
      var idx = -1;
      for (var i = 0; i < B.chips.length; i++) if (!B.chips[i].used && B.chips[i].t.toLowerCase() === lk.toLowerCase()) { if (same(B.chips[i].t, exp) || idx < 0) idx = i; if (same(B.chips[i].t, exp)) break; }
      if (idx >= 0) tapChip(idx);
    }
    if (k === '5') useSkill('fire'); if (k === '6') useSkill('heal'); if (k === '7') useSkill('ice');
    if (k === 'p' || k === 'P') usePotion();
  });
  $('#bPotion').onclick = usePotion; $('#bComp').onclick = useHint;
  $('#bPause').onclick = function () { W.SFX.tap(); pause(true); };
  $('#pResume').onclick = function () { pause(false); };
  $('#pSound').onclick = function () { W.toggleSnd(); $('#pSound').textContent = '소리 ' + (W.sndOn() ? '켬' : '끔'); };
  $('#pQuit').onclick = function () { pause(false); var cb = W.onQuit; quit(); if (cb) cb(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && B && !B.over && W.AUTO === null) pause(true); });

  W.battle = { start: start, tick: tick, quit: quit, state: function () { return B; }, pause: pause };
})();
