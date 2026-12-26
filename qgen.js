/* 문제 만들기 — content.js 의 낱말·문장·묻고 답하기만 재료로 써서 판마다 다른 방식의 문제를 만들어요. */
(function (root) {
  'use strict';
  var E = root.ENGR || (typeof globalThis !== 'undefined' && globalThis.ENGR);
  function QG(C) {
    var R = function () { return Math.random(); };
    function sh(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function pk(a) { return a[Math.floor(R() * a.length)]; }
    var G = function (g) { return C['g' + g]; };
    var U = function (g, u) { return G(g)[u - 1]; };
    function koT(k) { return String(k).replace(/\([^)]*\)/g, ' ').split(/[,\s.·~!?]+/).filter(Boolean); }
    function kOver(a, b) { var A = koT(a); return koT(b).some(function (x) { return A.indexOf(x) >= 0; }); }
    var key = function (o) { return o.t + '|' + (o.e || ''); };
    var LET = /^[a-z]+$/i;
    var STOP = ['i', 'a', 'an', 'the', 'is', 'are', 'am', 'to', 'you', 'it', 'in', 'on', 'at', 'of', 'and', 'my', 'your', 'i\'m', 'do', 'does', 'he', 'she', 'we', 'they', 'for', 'with', 'be', 'can', 'what', 'how', 'that', 'this'];
    function core(t) { return t.replace(/[?.!,]+$/, ''); }
    function capFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function toks(s) { return s.split(' '); }

    function build(correct, cands, n) {
      var seen = {}; seen[key(correct)] = 1; var w = [];
      for (var i = 0; i < cands.length; i++) { var k = key(cands[i]); if (seen[k]) continue; seen[k] = 1; w.push(cands[i]); if (w.length === n) break; }
      if (w.length < n) return null;
      var o = sh([correct].concat(w));
      var ans = 0; o.forEach(function (x, i) { if (key(x) === key(correct)) ans = i; });
      return { opts: o, ans: ans };
    }
    function ch(kind, head, b, keys) {
      if (!b) throw new Error('보기 부족 ' + kind);
      return { kind: kind, fmt: 'choice', head: head, opts: b.opts, ans: b.ans, keys: keys || [] };
    }
    // 같은 단원 낱말 먼저, 그다음 같은 학년 다른 단원 낱말
    function wc(g, u, t, f) {
      var own = sh(U(g, u).words), oth = sh(G(g).reduce(function (a, x, i) { return i === u - 1 ? a : a.concat(x.words); }, []));
      return own.concat(oth).filter(function (w) { return w.en.toLowerCase() !== t.en.toLowerCase() && !kOver(t.ko, w.ko) && (!f || f(w)); });
    }
    function sc(g, u, t) { // 문장 후보
      var own = sh(U(g, u).sentences), oth = sh(G(g).reduce(function (a, x, i) { return i === u - 1 ? a : a.concat(x.sentences); }, []));
      return own.concat(oth).filter(function (s) { return s.en !== t.en && !E.koSame(s.ko, t.ko); });
    }
    // 그림 보기 셋: 뜻이 바로 안 떠오르거나 서로 헷갈리는 그림은 빼요
    function pc(g, u, w) { var out = []; wc(g, u, w, function (x) { return x.emoji && x.emoji !== w.emoji && !E.vague(x.en) && !E.near(w.en, x.en); }).forEach(function (x) { if (!out.some(function (y) { return y.emoji === x.emoji || E.near(y.en, x.en); })) out.push(x); }); return out; }
    function qas(g) { return G(g).reduce(function (a, x, i) { return a.concat(x.qa.map(function (q) { return { q: q.q, a: q.a, ko: q.ko, u: i + 1 }; })); }, []); }
    function yn(a) { return /^(yes|no)\b/i.test(a); }
    function shuffled(arr) { var s = sh(arr), i = 0; while (s.join('\u0001') === arr.join('\u0001') && i++ < 6) s = sh(arr); return s; }
    function swapMut(w) { // 이웃한 서로 다른 글자 둘 바꾸기
      var idx = []; for (var i = 1; i < w.length - 1; i++) if (w[i] !== w[i + 1]) idx.push(i);
      if (!idx.length) return null; var i2 = pk(idx); var a = w.split(''); var t = a[i2]; a[i2] = a[i2 + 1]; a[i2 + 1] = t; return a.join('');
    }
    var allEn = {};
    Object.keys(C).forEach(function (g) { C[g].forEach(function (u) { u.words.forEach(function (w) { allEn[w.en.toLowerCase()] = 1; }); }); });
    function fakeOf(w) {
      for (var t = 0; t < 12; t++) { var f = swapMut(w); if (f && !allEn[f.toLowerCase()] && f !== w) return f; }
      return null;
    }

    var K = {};
    var W = 'w', S = 's', Q = 'q', UN = 'u';
    function def(id, src, ok, make) { K[id] = { id: id, src: src, ok: ok, make: make }; }

    def('meanW', W, function () { return true; }, function (w, g, u) {
      var c = wc(g, u, w);
      if (R() < .5) return ch('meanW', { big: w.en, spk: w.en }, build({ t: w.ko }, c.map(function (x) { return { t: x.ko }; }), 3), ['w:' + w.en]);
      return ch('meanW', { big: w.ko, emoji: w.emoji }, build({ t: w.en }, c.map(function (x) { return { t: x.en }; }), 3), ['w:' + w.en]);
    });
    def('pic', W, function (w) { return !!w.emoji; }, function (w, g, u) {
      var c = pc(g, u, w), vg = E.vague(w.en);
      // 정답만 길면 길이로 찍을 수 있어서, 하나는 정답만큼 긴 낱말로
      if (R() < .6 && c.slice(0, 3).every(function (x) { return x.en.length < w.en.length; })) { var li = c.findIndex(function (x) { return x.en.length >= w.en.length; }); if (li > 2) c.splice(2, 0, c.splice(li, 1)[0]); }
      if (vg || R() < .5) return ch('pic', { emoji: w.emoji, big: '', sub: vg ? w.ko : '', spk: w.en }, build({ t: w.en }, c.map(function (x) { return { t: x.en }; }), 3), ['w:' + w.en]);
      return ch('pic', { big: w.en, spk: w.en }, build({ t: '', e: w.emoji }, c.map(function (x) { return { t: '', e: x.emoji }; }), 3), ['w:' + w.en]);
    });
    def('listenW', W, function () { return true; }, function (w, g, u) {
      var c;
      if (g === 4 && w.emoji && !E.vague(w.en) && R() < .65) {
        c = pc(g, u, w);
        return ch('listenW', { spk: w.en, fb: w.en, ear: 1 }, build({ t: '', e: w.emoji }, c.map(function (x) { return { t: '', e: x.emoji }; }), 3), ['w:' + w.en]);
      }
      c = wc(g, u, w);
      return ch('listenW', { spk: w.en, fb: w.en, ear: 1 }, build({ t: w.ko }, c.map(function (x) { return { t: x.ko }; }), 3), ['w:' + w.en]);
    });
    def('init', W, function (w) { return LET.test(w.en) && w.en.length >= 3; }, function (w) {
      var f = w.en[0].toLowerCase(), pool = 'abcdefghijklmnoprstuwy'.split('').filter(function (x) { return x !== f; });
      var o = [f].concat(sh(pool).slice(0, 3)).map(function (x) { return { t: x }; });
      var b = build({ t: f }, o, 3);
      return ch('init', { emoji: w.emoji, sub: w.ko, big: '_' + w.en.slice(1), spk: w.en, full: w.en }, b, ['w:' + w.en]);
    });
    def('fake', W, function (w) { return LET.test(w.en) && w.en.length >= 5 && !!fakeOf(w.en); }, function (w, g, u) {
      var f = fakeOf(w.en);
      var up = /^[A-Z]/.test(w.en), c = wc(g, u, w).filter(function (x) { return LET.test(x.en) && /^[A-Z]/.test(x.en) === up; });
      // 길이가 비슷한 낱말을 앞에 둬요(틀린 철자만 길이가 같아 눈에 띄지 않게)
      c.sort(function (a, b) { return Math.abs(a.en.length - f.length) - Math.abs(b.en.length - f.length) + (R() - .5) * 2.5; });
      return ch('fake', { emoji: '🕵️', big: '', sub: '틀린 철자!', full: w.en, fsub: '맞는 철자' }, (function () {
        var b = build({ t: f }, c.map(function (x) { return { t: x.en }; }), 3);
        return b;
      })(), ['w:' + w.en]);
    });
    def('spell', W, function (w, g) { return LET.test(w.en) && w.en.length >= (g === 4 ? 3 : 4) && w.en.length <= (g === 4 ? 6 : 11); }, function (w) {
      var sol = w.en.split('');
      return { kind: 'spell', fmt: 'tiles', head: { emoji: w.emoji, big: w.ko, spk: w.en }, tiles: shuffled(sol), sol: sol, join: '', keys: ['w:' + w.en] };
    });
    def('listenS', S, function () { return true; }, function (s, g, u) {
      var c = sc(g, u, s);
      return ch('listenS', { spk: s.en, fb: s.en, ear: 1 }, build({ t: s.ko }, c.map(function (x) { return { t: x.ko }; }), 3), ['s:' + s.en]);
    });
    def('meanS', S, function () { return true; }, function (s, g, u) {
      var c = sc(g, u, s);
      if (R() < .55) return ch('meanS', { big: s.en, spk: s.en }, build({ t: s.ko }, c.map(function (x) { return { t: x.ko }; }), 3), ['s:' + s.en]);
      return ch('meanS', { big: s.ko }, build({ t: s.en }, c.map(function (x) { return { t: x.en }; }), 3), ['s:' + s.en]);
    });
    function order(id, lo, hi, heard) {
      def(id, S, function (s) { var n = toks(s.en).length; return n >= lo && n <= hi; }, function (s) {
        var sol = toks(s.en);
        return { kind: id, fmt: 'tiles', head: heard ? { spk: s.en, fb: s.ko, full: s.en, ear: 1 } : { big: s.ko, spk: null }, tiles: shuffled(sol), sol: sol, join: ' ', keys: ['s:' + s.en] };
      });
    }
    order('orderS4', 2, 4, false); order('order', 3, 10, false); order('dict', 3, 9, true);
    function blankTok(s) {
      var t = toks(s.en), c = [];
      t.forEach(function (x, i) { var k = core(x); if (k.length >= 3 && STOP.indexOf(k.toLowerCase()) < 0 && !/[0-9]/.test(k)) c.push(i); });
      return c;
    }
    def('blank', S, function (s) { return toks(s.en).length >= 3 && blankTok(s).length > 0; }, function (s, g, u) {
      var t = toks(s.en), i = pk(blankTok(s)), tg = core(t[i]);
      var have = t.map(function (x) { return core(x).toLowerCase(); });
      // 이름·요일처럼 늘 대문자인 말은 그런 말끼리, 나머지는 소문자로 맞춰서 대문자가 답을 알려 주지 않게 해요
      var cands = [], pr = E.proper(tg), low = function (x) { return E.proper(x) ? x : x.toLowerCase(); };
      sh(G(g).reduce(function (a, x, k) { return k === u - 1 && !pr ? a : a.concat(x.words); }, [])).forEach(function (w) { if (LET.test(w.en)) cands.push(w.en); });
      sh(G(g).reduce(function (a, x, k) { return k === u - 1 && !pr ? a : a.concat(x.sentences); }, [])).forEach(function (x) { toks(x.en).forEach(function (y) { var k = core(y); if (k.length >= 3 && /^[A-Za-z']+$/.test(k) && !/^I'/.test(k) && STOP.indexOf(k.toLowerCase()) < 0) cands.push(low(k)); }); });
      cands = sh(cands).filter(function (x) { return have.indexOf(x.toLowerCase()) < 0 && E.proper(x) === pr; });
      if (pr && cands.length < 3) cands = cands.concat(['Sunday', 'Friday', 'Korea', 'May'].filter(function (x) { return have.indexOf(x.toLowerCase()) < 0; }));
      var fix = function (x) { return i === 0 ? capFirst(x) : x; };
      cands.sort(function (a, b) { return Math.abs(a.length - tg.length) - Math.abs(b.length - tg.length) + (R() - .5) * 3; });
      var b = build({ t: fix(low(tg)) }, cands.map(function (x) { return { t: fix(x) }; }), 3);
      var shown = t.map(function (x, k) { return k === i ? '＿＿＿' + x.slice(core(x).length) : x; }).join(' ');
      return ch('blank', { big: shown, sub: s.ko, spk: null, full: s.en }, b, ['s:' + s.en]);
    });
    def('wrongS', S, function (s) { var n = toks(s.en).length; return n >= 3 && n <= 9 && !!wrongOf(s.en); }, function (s, g, u) {
      var bad = wrongOf(s.en), c = sc(g, u, s).filter(function (x) { return toks(x.en).length >= 3; });
      // 끝 부호가 같은 문장을 먼저 보기로 써서, 물음표·마침표만 보고는 못 고르게 해요
      var endc = bad.slice(-1), same = c.filter(function (x) { return x.en.slice(-1) === endc; });
      if (same.length >= 3) c = same;
      var b = build({ t: bad }, c.map(function (x) { return { t: x.en }; }), 3);
      return ch('wrongS', { emoji: '🕵️', big: '', sub: '말이 이상한 문장!', full: s.en, fsub: '맞는 문장' }, b, ['s:' + s.en]);
    });
    var allS = {}; Object.keys(C).forEach(function (g) { C[g].forEach(function (u) { u.sentences.forEach(function (s) { allS[s.en] = 1; }); }); });
    function wrongOf(en) {
      var t = toks(en);
      for (var n = 0; n < 12; n++) {
        var i = Math.floor(R() * (t.length - 1)), a = t.slice();
        if (core(a[i]) === core(a[i + 1])) continue;
        // 끝말(마침표·물음표)은 자리에 그대로 두고 낱말만 바꿔요
        var p1 = a[i].replace(/^[^?.!,]*/, ''), p2 = a[i + 1].replace(/^[^?.!,]*/, '');
        var x = core(a[i]), y = core(a[i + 1]);
        a[i] = y + p1; a[i + 1] = x + p2;
        if (i === 0) { a[0] = a[0].charAt(0).toUpperCase() + a[0].slice(1); if (x !== 'I' && !/^I'/.test(x)) a[1] = a[1].charAt(0).toLowerCase() + a[1].slice(1); }
        var m = a.join(' ');
        if (m !== en && !allS[m] && !E.alsoOK(en, m)) return m; // 자리를 바꿔도 맞는 문장이 되면 쓰지 않아요
      }
      return null;
    }
    def('qa', Q, function () { return true; }, function (it, g) {
      var all = qas(g);
      var kk = ['q:' + it.q + '|' + it.a];
      if (R() < .7 || yn(it.a)) {
        var c = sh(all).filter(function (x) { return x.a !== it.a && !E.fits(it.q, x.a) && (!yn(it.a) || !yn(x.a)); });
        return ch('qa', { big: it.q, spk: it.q }, build({ t: it.a }, c.map(function (x) { return { t: x.a }; }), 3), kk);
      }
      var c2 = sh(all).filter(function (x) { return x.q !== it.q && !E.fits(x.q, it.a); });
      return ch('qa', { big: it.a, sub: '이 말에 맞는 물음은?' }, build({ t: it.q }, c2.map(function (x) { return { t: x.q }; }), 3), kk);
    });
    def('listenQ', Q, function () { return true; }, function (it, g) {
      var all = qas(g);
      var c = sh(all).filter(function (x) { return x.a !== it.a && !E.fits(it.q, x.a) && (!yn(it.a) || !yn(x.a)); });
      return ch('listenQ', { spk: it.q, fb: it.q, ear: 1 }, build({ t: it.a }, c.map(function (x) { return { t: x.a }; }), 3), ['q:' + it.q + '|' + it.a]);
    });
    // 짝 맞추기(자물쇠)
    function pairs(list, ka, kb, n, clash) {
      var out = [], sa = {}, sb = {};
      list.forEach(function (x) { var a = ka(x), b = kb(x); if (out.length >= n || sa[a] || sb[b] || (clash && out.some(function (y) { return clash(x, y); }))) return; sa[a] = 1; sb[b] = 1; out.push(x); });
      return out;
    }
    function ownThenOther(g, u, f) {
      var own = sh(f(U(g, u))), oth = sh(G(g).reduce(function (a, x, i) { return i === u - 1 ? a : a.concat(f(x)); }, []));
      return own.concat(oth);
    }
    def('matchPic', UN, function () { return true; }, function (_, g, u) {
      var l = pairs(ownThenOther(g, u, function (x) { return x.words.filter(function (w) { return w.emoji && !E.vague(w.en); }); }), function (w) { return w.emoji; }, function (w) { return w.en.toLowerCase(); }, 4, function (x, y) { return E.near(x.en, y.en) || kOver(x.ko, y.ko); });
      return { kind: 'matchPic', fmt: 'match', pairs: l.map(function (w) { return [w.emoji, w.en]; }), keys: l.map(function (w) { return 'w:' + w.en; }), emo: true };
    });
    def('matchKo', UN, function () { return true; }, function (_, g, u) {
      var chosen = [];
      ownThenOther(g, u, function (x) { return x.words; }).forEach(function (w) {
        if (chosen.length >= 4) return;
        if (chosen.some(function (c) { return c.en.toLowerCase() === w.en.toLowerCase() || kOver(c.ko, w.ko); })) return; chosen.push(w);
      });
      return { kind: 'matchKo', fmt: 'match', pairs: chosen.map(function (w) { return [w.en, w.ko]; }), keys: chosen.map(function (w) { return 'w:' + w.en; }) };
    });
    def('matchQA', UN, function () { return true; }, function (_, g, u) {
      var own = sh(U(g, u).qa).map(function (x) { return { q: x.q, a: x.a }; }).filter(function (x) { return !yn(x.a); }), oth = sh(qas(g).filter(function (x) { return x.u !== u && !yn(x.a); }));
      var l = pairs(own.concat(oth), function (x) { return E.norm(x.q); }, function (x) { return x.a.toLowerCase(); }, 4, function (x, y) { return E.fits(x.q, y.a) || E.fits(y.q, x.a); });
      // 한 물음에 두 대답이 다 어울리는 짝은 함께 내지 않아요
      return { kind: 'matchQA', fmt: 'match', pairs: l.map(function (x) { return [x.q, x.a]; }), keys: [], qa: true };
    });
    def('matchS', UN, function () { return true; }, function (_, g, u) {
      var l = pairs(ownThenOther(g, u, function (x) { return x.sentences; }), function (s) { return s.en; }, function (s) { return s.ko; }, 4, function (x, y) { return E.koSame(x.ko, y.ko); });
      return { kind: 'matchS', fmt: 'match', pairs: l.map(function (s) { return [s.en, s.ko]; }), keys: l.map(function (s) { return 's:' + s.en; }) };
    });

    return {
      KINDS: K,
      ok: function (kind, item, g) { var k = K[kind]; return !!k && (k.src === UN || k.ok(item, g)); },
      src: function (kind) { return K[kind].src; },
      make: function (kind, g, u, item) {
        for (var n = 0; n < 6; n++) { try { var q = K[kind].make(item, g, u); if (q) return q; } catch (e) { if (n === 5) throw e; } }
      },
      items: function (src, g, u) { var x = U(g, u); return src === W ? x.words : src === S ? x.sentences : src === Q ? x.qa : [null]; },
      pool: function (src, g, u, rev) { // 앞 단원 복습 재료
        var list = [];
        G(g).forEach(function (x, i) { if (rev ? i < u - 1 : i !== u - 1) list = list.concat(src === W ? x.words : src === S ? x.sentences : x.qa); });
        return list;
      }
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = QG; else root.QG = QG;
})(typeof window !== 'undefined' ? window : this);
