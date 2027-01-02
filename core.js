/* 워드 퀘스트 — 공통: 저장·소리·읽어 주기·지도 자료 */
(function () {
  'use strict';
  var WQ = window.WQ = {};
  var Qs = new URLSearchParams(location.search);
  WQ.Q = Qs;
  WQ.AUTO = Qs.has('auto') ? (Qs.get('auto') || 'good') : null;
  WQ.$ = function (s, r) { return (r || document).querySelector(s); };
  WQ.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  WQ.C = window.ENG_CONTENT;
  WQ.QG = window.QG(WQ.C);
  WQ.G = { screen: 'title', grade: 4, unit: 1, clock: 0, playT: 0 };

  // ---- 저장 (키 접두사 word-quest) ----
  var KEY = 'word-quest.save';
  function freshCamp(g) { return { gems: 0, wl: 0, sl: 0, kl: 0, comps: [], act: '', hat: 'none', col: '', clears: 0 }; }
  var save = null;
  try { save = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!save || typeof save !== 'object') save = {};
  save.sel = save.sel || { g: 4, u: 1 };
  save.snd = save.snd !== false;
  save.prog = save.prog || {}; save.mast = save.mast || {}; save.dex = save.dex || {}; save.endless = save.endless || {};
  save.camp = save.camp || {};
  [4, 6].forEach(function (g) { save.camp[g] = Object.assign(freshCamp(g), save.camp[g] || {}); });
  WQ.save = save;
  WQ.persist = function () { if (WQ.AUTO !== null) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

  WQ.unitKey = function (g, u) { return g + '-' + u; };
  WQ.prog = function (g, u) {
    var k = g + '-' + u;
    if (!save.prog[k]) save.prog[k] = { stars: [], clear: false, runs: 0, run: null, picks: [] };
    return save.prog[k];
  };
  WQ.unitData = function (g, u) { return WQ.C['g' + g][u - 1]; };
  WQ.unitTotal = function (g, u) { var x = WQ.unitData(g, u); return x.words.length + x.sentences.length; };
  WQ.mastCount = function (g, u) { var m = save.mast[g + '-' + u]; return m ? Object.keys(m).length : 0; };
  WQ.unitKeys = function (g, u) {
    var x = WQ.unitData(g, u), o = {};
    x.words.forEach(function (w) { o['w:' + w.en] = 1; }); x.sentences.forEach(function (s) { o['s:' + s.en] = 1; });
    return o;
  };
  WQ.addMast = function (g, u, k) {
    if (!WQ.unitKeys(g, u)[k]) return false;
    var m = save.mast[g + '-' + u] = save.mast[g + '-' + u] || {};
    if (m[k]) return false; m[k] = 1; return true;
  };
  WQ.starSum = function (g, u) { var p = WQ.prog(g, u); return p.stars.reduce(function (a, b) { return a + (b || 0); }, 0); };
  WQ.doneCount = function (g, u) { var p = WQ.prog(g, u); return p.stars.filter(function (s) { return s > 0; }).length; };
  WQ.totalStars = function (g) { var t = 0; for (var u = 1; u <= 12; u++) t += WQ.starSum(g, u); return t; };
  WQ.cleared = function (g) { var n = 0; for (var u = 1; u <= 12; u++) if (WQ.prog(g, u).clear) n++; return n; };

  // ---- 성장 값 ----
  WQ.baseHearts = function (g) { return g === 4 ? 7 : 6; };
  WQ.maxShield = function (g) { return 3; };
  WQ.maxHearts = function (g) { return WQ.baseHearts(g) + Math.min(save.camp[g].sl, WQ.maxShield(g)); };
  WQ.atk = function (g) { return 1 + .09 * save.camp[g].wl; };
  WQ.skillMul = function (g) { return 2 + .3 * save.camp[g].kl + (save.camp[g].act === 'dragon' || save.camp[g].act === 'moon' ? .8 : 0); };
  WQ.UP = {
    wl: { n: '무기', d: '공격이 세져요', max: 4, cost: [20, 40, 70, 110] },
    sl: { n: '방패', d: '하트가 늘어요', max: 3, cost: [25, 50, 90] },
    kl: { n: '불꽃', d: '불꽃 기술이 세져요', max: 3, cost: [25, 50, 90] }
  };
  WQ.HAT_AT = [['none', 0], ['leaf', 3], ['flower', 10], ['bow', 22], ['star', 40], ['party', 60], ['wizard', 90], ['crown', 120]];
  WQ.HAT_NAME = { none: '없음', leaf: '새싹', flower: '꽃', bow: '리본', star: '별', party: '고깔', wizard: '마법사', crown: '왕관' };
  WQ.COMP_AT = [1, 3, 5, 8];

  // ---- 소리 ----
  var actx = null, snd = save.snd;
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
  function tone(f, d, type, v, slide, delay) {
    if (!snd || WQ.AUTO !== null) return; var a = ac(); if (!a) return;
    try {
      var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + d);
      g.gain.setValueAtTime(v || .12, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + .02);
    } catch (e) {}
  }
  WQ.SFX = {
    tap: function () { tone(520, .06, 'triangle', .08); },
    ok: function (n) { var k = Math.pow(2, Math.min(n || 0, 7) / 12); tone(660 * k, .1, 'triangle', .12); tone(880 * k, .14, 'triangle', .12, 0, .07); },
    hit: function () { tone(220, .16, 'sawtooth', .1, 90); },
    crit: function () { tone(440, .12, 'square', .09, 880); tone(660, .12, 'square', .09, 1320, .08); tone(990, .2, 'triangle', .12, 0, .16); },
    no: function () { tone(200, .18, 'square', .08, 110); },
    hurt: function () { tone(160, .25, 'sawtooth', .12, 60); },
    coin: function () { tone(1200, .08, 'square', .06); tone(1600, .1, 'square', .06, 0, .06); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, .2, 'triangle', .13, 0, i * .12); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, .28, 'sine', .12, 0, i * .18); }); },
    boom: function () { tone(120, .4, 'sawtooth', .16, 40); },
    heal: function () { tone(700, .12, 'sine', .1); tone(950, .18, 'sine', .1, 0, .09); }
  };
  WQ.sndOn = function () { return snd; };
  WQ.toggleSnd = function () { snd = !snd; save.snd = snd; WQ.persist(); if (!snd) { try { speechSynthesis.cancel(); } catch (e) {} } return snd; };
  document.addEventListener('pointerdown', function () { if (WQ.AUTO === null) ac(); }, { passive: true });

  // ---- 영어 읽어 주기 ----
  var voice = null, tts = 'unknown';
  function pick() {
    if (!window.speechSynthesis) { tts = 'none'; return; }
    var v = speechSynthesis.getVoices(); if (!v.length) return;
    var en = v.filter(function (x) { return /^en[-_]/i.test(x.lang); });
    if (!en.length) { tts = 'none'; return; }
    voice = en.filter(function (x) { return /en[-_]US/i.test(x.lang) && /(Google|Samantha|Aria|Jenny|Zira|Natural)/i.test(x.name); })[0] || en.filter(function (x) { return /en[-_]US/i.test(x.lang); })[0] || en[0];
    tts = 'ok';
  }
  if (window.speechSynthesis) { pick(); speechSynthesis.onvoiceschanged = pick; setTimeout(pick, 1200); setTimeout(function () { if (tts === 'unknown' && !speechSynthesis.getVoices().length) tts = 'none'; }, 3200); } else tts = 'none';
  var unhear = null; WQ.noEar = false;
  WQ.ttsOK = function () { return tts !== 'none' && snd; };
  WQ.say = function (text) {
    if (!snd || tts === 'none' || !text || WQ.AUTO !== null) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/\bTV\b/g, 'T V'));
      u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = WQ.G.grade === 6 ? .9 : .78; u.pitch = 1.05;
      if (unhear) unhear();
      unhear = ENGR.hear(u, function () { if (WQ.onSilent) WQ.onSilent(); }); // 3초 안에 소리가 시작되지 않으면 글자로
      speechSynthesis.speak(u);
    } catch (e) {}
  };

  // ---- 게임 시간 예약 (애니메이션이 아니라 게임 시간으로 흘러서 자동 시험도 빨라요) ----
  var tasks = [];
  WQ.later = function (sec, fn) { tasks.push({ t: sec, fn: fn }); };
  WQ.clearLater = function () { tasks = []; };
  WQ.runTasks = function (dt) {
    for (var i = 0; i < tasks.length; i++) tasks[i].t -= dt;
    var due = tasks.filter(function (x) { return x.t <= 0; });
    if (!due.length) return;
    tasks = tasks.filter(function (x) { return x.t > 0; });
    due.forEach(function (x) { try { x.fn(); } catch (e) { WQ.err(e); } });
  };
  WQ.err = function (e) { try { if (WQ.AUTO !== null) document.title = 'ERR ' + (e && e.message ? e.message : e); console.error(e); } catch (x) {} };
  window.addEventListener('error', function (e) { WQ.err(e.error || e.message); });

  // ---- 이름표 ----
  WQ.KIND = {
    4: { meanW: '뜻 맞히기', pic: '그림 방패', listenW: '귀 쫑긋 공격', init: '첫 글자 열쇠', fake: '가짜 낱말 약점', spell: '철자 필살기', listenS: '소리 주문', orderS4: '말 주머니 조립', speed: '스피드 연타', matchPic: '그림 자물쇠', matchKo: '뜻 자물쇠' },
    6: { meanW: '낱말 뜻 공격', meanS: '뜻 풀이 공격', listenW: '귀 열어 공격', order: '어순 주문', qa: '받아치기', listenQ: '듣고 대답', dict: '듣고 어순 주문', blank: '빈칸 충전', wrongS: '틀린 문장 찾기', spell: '철자 필살기', speed: '스피드 연타', matchQA: '문장 자물쇠', matchS: '뜻 자물쇠' }
  };
  WQ.WORLD = {
    4: { name: '콩콩 숲 마을', hero: '토리', zones: ['아침 숲', '반짝 동굴', '달밤 언덕'], coin: '도토리', cls: 'g4' },
    6: { name: '별빛 우주 정거장', hero: '루나', zones: ['정거장 입구', '소행성대', '블랙홀 핵'], coin: '별가루', cls: 'g6' }
  };

  // ---- 모험 지도: 층마다 1~2갈래 ----
  var NM = { 12: 11, 14: 13, 16: 14, 20: 16, 30: 26, 8: 7 };
  function B(k, n, o) { return Object.assign({ t: 'battle', k: Array.isArray(k) ? k : [k], n: NM[n || 12] }, o || {}); }
  function MID(k, n, o) { return Object.assign({ t: 'mid', k: k, n: NM[n || 20] }, o || {}); }
  function FIN(k) { return { t: 'boss', k: k, n: 26 }; }
  function TR(k) { return { t: 'treasure', k: [k] }; }
  function SH(k) { return { t: 'shop', k: k, n: 8 }; }
  function RE(k) { return { t: 'rest', k: k, n: 5 }; }
  function RI(k) { return { t: 'riddle', k: [k], n: 3 }; }
  function BO(k) { return { t: 'bonus', k: k, n: 13 }; }
  var H = { hard: true };
  WQ.MAPS = {
    4: [
      [B('meanW', 8, { easy: true })],
      [B('listenW', 12), B('pic', 14, H)],
      [TR('matchPic')],
      [B('init', 12), SH(['meanW', 'pic', 'listenW'])],
      [B(['pic', 'init'], 12)],
      [MID(['listenW', 'pic', 'meanW', 'init'], 20)],
      [RE(['meanW', 'pic', 'listenW'])],
      [B('spell', 12), B('fake', 14, H)],
      [RI('spell'), TR('matchKo')],
      [B('speed', 16)],
      [SH(['listenS', 'spell', 'init']), RE(['spell', 'init', 'listenS'])],
      [MID(['spell', 'init', 'fake', 'listenS'], 20)],
      [B(['orderS4', 'listenS'], 12)],
      [B('fake', 12), B(['listenS', 'init'], 14, H)],
      [BO(['pic', 'meanW', 'listenW'])],
      [B(['speed', 'orderS4'], 16, H)],
      [TR('matchKo')],
      [FIN(['listenW', 'pic', 'spell', 'init', 'fake', 'orderS4'])]
    ],
    6: [
      [B('meanW', 8, { easy: true })],
      [B('qa', 12), B('listenQ', 14, H)],
      [B('blank', 12), TR('matchQA')],
      [B('order', 12)],
      [B(['qa', 'blank'], 12)],
      [SH(['meanS', 'qa', 'blank']), RE(['meanS', 'qa', 'blank'])],
      [MID(['qa', 'blank', 'order'], 20)],
      [B('wrongS', 12)],
      [B('spell', 12), RI('dict')],
      [TR('matchS')],
      [B('speed', 16)],
      [B(['order', 'blank'], 12), B('dict', 14, H)],
      [SH(['qa', 'listenQ', 'spell']), RE(['qa', 'listenQ', 'spell'])],
      [MID(['wrongS', 'dict', 'qa', 'spell'], 20)],
      [B(['blank', 'qa'], 14)],
      [B('wrongS', 12), RI('order')],
      [BO(['meanS', 'qa', 'blank'])],
      [B(['dict', 'order', 'wrongS'], 14, H)],
      [TR('matchQA')],
      [FIN(['qa', 'blank', 'order', 'wrongS', 'dict', 'spell'])]
    ]
  };
  WQ.zoneOf = function (g, layer) { var n = WQ.MAPS[g].length, per = Math.ceil(n / 3); return Math.min(2, Math.floor(layer / per)); };
  WQ.zoneStart = function (g, layer) { var n = WQ.MAPS[g].length, per = Math.ceil(n / 3); return layer % per === 0; };
  WQ.nodeLabel = function (g, d) {
    if (d.t === 'treasure') return '보물 상자';
    if (d.t === 'shop') return '가게';
    if (d.t === 'rest') return '쉼터';
    if (d.t === 'riddle') return '수수께끼';
    if (d.t === 'bonus') return g === 4 ? '황금 토끼' : '황금 별똥별';
    if (d.t === 'mid') return '중간 보스';
    if (d.t === 'boss') return '마지막 보스';
    return WQ.KIND[g][d.k[0]] || '대결';
  };
  WQ.iconOf = function (d) { return d.t === 'mid' || d.t === 'boss' ? 'boss' : d.t === 'bonus' ? 'bonus' : d.t; };
})();
