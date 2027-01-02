/* 직접 그린 그림(SVG): 몬스터·주인공·동료·배경·아이콘 */
window.Art = (function () {
  'use strict';
  var uid = 0;
  function eye(x, y, r, look) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="#2a2340" stroke-width="2"/><circle cx="' + (x + (look || 0)) + '" cy="' + (y + r * .15) + '" r="' + r * .55 + '" fill="#2a2340"/><circle cx="' + (x + (look || 0) - r * .2) + '" cy="' + (y - r * .2) + '" r="' + r * .2 + '" fill="#fff"/>';
  }
  function body(s, c, c2) {
    var st = ' fill="' + c + '" stroke="' + c2 + '" stroke-width="4" stroke-linejoin="round"';
    if (s === 'tall') return '<rect x="52" y="38" width="96" height="132" rx="46"' + st + '/>';
    if (s === 'jelly') return '<path d="M28 162 Q26 46 100 46 Q174 46 172 162 Q152 178 134 162 Q117 178 100 162 Q83 178 66 162 Q48 178 28 162Z"' + st + '/>';
    if (s === 'box') return '<rect x="40" y="56" width="120" height="104" rx="22"' + st + '/><rect x="56" y="72" width="88" height="48" rx="14" fill="rgba(255,255,255,.28)"/>';
    if (s === 'blob') return '<path d="M30 130 Q20 70 70 52 Q112 36 150 62 Q184 92 168 138 Q150 172 100 172 Q46 172 30 130Z"' + st + '/>';
    return '<ellipse cx="100" cy="112" rx="72" ry="64"' + st + '/>';
  }
  function feat(f, c, c2) {
    var o = '';
    switch (f) {
      case 'horn': o = '<path d="M64 62 L52 22 L82 50Z M136 62 L148 22 L118 50Z" fill="#ffe9a8" stroke="#b9892a" stroke-width="3" stroke-linejoin="round"/>'; break;
      case 'ears': o = '<circle cx="54" cy="56" r="20" fill="' + c + '" stroke="' + c2 + '" stroke-width="4"/><circle cx="146" cy="56" r="20" fill="' + c + '" stroke="' + c2 + '" stroke-width="4"/><circle cx="54" cy="56" r="9" fill="#ffb8c8"/><circle cx="146" cy="56" r="9" fill="#ffb8c8"/>'; break;
      case 'longears': o = '<ellipse cx="74" cy="26" rx="13" ry="34" fill="' + c + '" stroke="' + c2 + '" stroke-width="4"/><ellipse cx="126" cy="26" rx="13" ry="34" fill="' + c + '" stroke="' + c2 + '" stroke-width="4"/><ellipse cx="74" cy="28" rx="6" ry="22" fill="#ffb8c8"/><ellipse cx="126" cy="28" rx="6" ry="22" fill="#ffb8c8"/>'; break;
      case 'leaf': o = '<path d="M100 56 Q100 30 104 18" stroke="#3f8f3a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M104 20 Q130 4 138 26 Q116 38 104 20Z" fill="#6fd25a" stroke="#3f8f3a" stroke-width="3"/><path d="M101 30 Q80 14 66 30 Q84 44 101 30Z" fill="#8fe070" stroke="#3f8f3a" stroke-width="3"/>'; break;
      case 'antenna': o = '<path d="M100 56 L100 22" stroke="' + c2 + '" stroke-width="5"/><circle cx="100" cy="18" r="10" fill="#ff6b8b" stroke="' + c2 + '" stroke-width="3"/>'; break;
      case 'antenna2': o = '<path d="M78 58 Q70 30 58 20 M122 58 Q130 30 142 20" stroke="' + c2 + '" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="57" cy="19" r="8" fill="#ffe14d" stroke="' + c2 + '" stroke-width="3"/><circle cx="143" cy="19" r="8" fill="#ffe14d" stroke="' + c2 + '" stroke-width="3"/>'; break;
      case 'spikes': o = '<path d="M50 70 L58 38 L74 62 L92 30 L108 58 L128 30 L138 62 L152 40 L150 74Z" fill="' + c2 + '"/>'; break;
      case 'cap': o = '<path d="M22 86 Q30 20 100 20 Q170 20 178 86 Q100 70 22 86Z" fill="#ff7b6b" stroke="#a83a3a" stroke-width="4" stroke-linejoin="round"/><circle cx="64" cy="48" r="10" fill="#fff"/><circle cx="108" cy="38" r="8" fill="#fff"/><circle cx="142" cy="56" r="9" fill="#fff"/>'; break;
      case 'wings': o = '<path d="M30 100 Q-4 70 12 44 Q40 56 54 90Z M170 100 Q204 70 188 44 Q160 56 146 90Z" fill="rgba(255,255,255,.85)" stroke="' + c2 + '" stroke-width="3"/>'; break;
      case 'fins': o = '<path d="M28 110 L2 90 L6 130Z M172 110 L198 90 L194 130Z" fill="' + c2 + '"/>'; break;
      case 'crown': o = '<path d="M62 52 L66 18 L84 38 L100 10 L116 38 L134 18 L138 52Z" fill="#ffd84a" stroke="#b9892a" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="30" r="5" fill="#ff5b7a"/>'; break;
      case 'ring': o = '<ellipse cx="100" cy="112" rx="96" ry="18" fill="none" stroke="#ffe14d" stroke-width="7" opacity=".9"/>'; break;
      case 'tent': o = '<path d="M40 170 Q30 200 44 204 M80 172 Q76 202 88 206 M120 172 Q124 202 112 206 M160 170 Q170 200 156 204" stroke="' + c2 + '" stroke-width="7" fill="none" stroke-linecap="round"/>'; break;
      case 'belly': o = '<ellipse cx="100" cy="136" rx="38" ry="28" fill="rgba(255,255,255,.4)"/>'; break;
      case 'stripes': o = '<path d="M64 60 L74 82 M100 52 L100 78 M136 60 L126 82" stroke="' + c2 + '" stroke-width="7" stroke-linecap="round"/>'; break;
      case 'beak': o = '<path d="M90 108 L110 108 L100 124Z" fill="#ffb02e" stroke="#b9702a" stroke-width="3" stroke-linejoin="round"/>'; break;
      case 'tail': o = '<path d="M168 140 Q200 130 192 100 Q182 118 164 120Z" fill="' + c + '" stroke="' + c2 + '" stroke-width="4"/>'; break;
    }
    return o;
  }
  // 몬스터: spec = {c,c2,b,e,f:[],m}
  function mon(sp) {
    var c = sp.c || '#7ad06a', c2 = sp.c2 || '#3c8a3a', e = sp.e || 2, m = sp.m || 'smile', f = sp.f || [];
    var pre = '', post = '';
    f.forEach(function (x) { if (['wings', 'fins', 'tent', 'tail', 'ring'].indexOf(x) >= 0) pre += feat(x, c, c2); else post += feat(x, c, c2); });
    var eyes = e === 1 ? eye(100, 98, 26, 0) : e === 3 ? eye(64, 96, 14, 2) + eye(100, 84, 14, 0) + eye(136, 96, 14, -2) : eye(72, 98, 18, 2) + eye(128, 98, 18, -2);
    var my = sp.b === 'box' ? 138 : 136, mouth = '';
    if (m === 'smile') mouth = '<path d="M80 ' + my + ' Q100 ' + (my + 18) + ' 120 ' + my + '" stroke="#2a2340" stroke-width="5" fill="none" stroke-linecap="round"/>';
    else if (m === 'fang') mouth = '<path d="M76 ' + my + ' Q100 ' + (my + 20) + ' 124 ' + my + 'Z" fill="#6a1f3a" stroke="#2a2340" stroke-width="4" stroke-linejoin="round"/><path d="M84 ' + (my + 2) + ' L90 ' + (my + 14) + ' L96 ' + (my + 5) + 'Z M116 ' + (my + 2) + ' L110 ' + (my + 14) + ' L104 ' + (my + 5) + 'Z" fill="#fff"/>';
    else if (m === 'o') mouth = '<ellipse cx="100" cy="' + (my + 6) + '" rx="10" ry="12" fill="#6a1f3a" stroke="#2a2340" stroke-width="4"/>';
    else if (m === 'grin') mouth = '<path d="M70 ' + my + ' Q100 ' + (my + 30) + ' 130 ' + my + 'Z" fill="#fff" stroke="#2a2340" stroke-width="4" stroke-linejoin="round"/><path d="M84 ' + (my + 5) + 'L84 ' + (my + 15) + 'M100 ' + (my + 8) + 'L100 ' + (my + 20) + 'M116 ' + (my + 5) + 'L116 ' + (my + 15) + '" stroke="#2a2340" stroke-width="3"/>';
    var cheeks = sp.b === 'box' ? '' : '<circle cx="52" cy="122" r="9" fill="#ff8fa8" opacity=".55"/><circle cx="148" cy="122" r="9" fill="#ff8fa8" opacity=".55"/>';
    var sh = '<ellipse cx="100" cy="184" rx="60" ry="9" fill="rgba(0,0,0,.18)"/>';
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="art">' + sh + pre + body(sp.b || 'round', c, c2) + (f.indexOf('belly') >= 0 ? feat('belly') : '') + (f.indexOf('stripes') >= 0 ? feat('stripes', c, c2) : '') + eyes + cheeks + mouth + post.replace(feat('belly'), '').replace(feat('stripes', c, c2), '') + '</svg>';
  }

  // 주인공: grade 4 = 숲 꼬마 토리(새싹 모자·나무 칼), grade 6 = 우주 꼬마 루나(헬멧·별총)
  var HATS = {
    none: '',
    leaf: '<path d="M60 22 Q60 6 70 2 Q86 8 84 24Z" fill="#6fd25a" stroke="#3f8f3a" stroke-width="3"/>',
    crown: '<path d="M38 34 L42 8 L52 22 L60 2 L68 22 L78 8 L82 34Z" fill="#ffd84a" stroke="#b9892a" stroke-width="3" stroke-linejoin="round"/>',
    party: '<path d="M42 34 L60 -8 L78 34Z" fill="#ff6bb0" stroke="#b03a7a" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="-8" r="5" fill="#ffe14d"/>',
    flower: '<g transform="translate(78 16)"><circle r="5" fill="#ffe14d"/><g fill="#ff8fc0"><circle cx="0" cy="-9" r="5"/><circle cx="9" cy="0" r="5"/><circle cx="0" cy="9" r="5"/><circle cx="-9" cy="0" r="5"/></g><circle r="4" fill="#ffe14d"/></g>',
    wizard: '<path d="M36 36 L60 -20 L84 36Z" fill="#6a4fd0" stroke="#3b2a8a" stroke-width="3" stroke-linejoin="round"/><path d="M30 36 Q60 46 90 36" stroke="#3b2a8a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="60" cy="10" r="4" fill="#ffe14d"/>',
    star: '<path d="M60 -4 L65 10 L80 10 L68 19 L73 33 L60 25 L47 33 L52 19 L40 10 L55 10Z" fill="#ffe14d" stroke="#b9892a" stroke-width="3" stroke-linejoin="round"/>',
    bow: '<path d="M60 22 L40 8 L40 34Z M60 22 L80 8 L80 34Z" fill="#ff5b8a" stroke="#a3305a" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="22" r="6" fill="#ff8fb0" stroke="#a3305a" stroke-width="3"/>'
  };
  var COLORS = { red: '#ff7a6b', blue: '#5aa8ff', green: '#5fd08a', yellow: '#ffcf4a', purple: '#b18cff', pink: '#ff8fc0' };
  function hero(g, o) {
    o = o || {}; var col = COLORS[o.color] || (g === 4 ? COLORS.green : COLORS.blue), hat = HATS[o.hat] != null ? HATS[o.hat] : '';
    var skin = '#ffe0bd', out = '#2a2340';
    var s = '<svg viewBox="0 0 130 170" xmlns="http://www.w3.org/2000/svg" class="art"><ellipse cx="62" cy="162" rx="36" ry="7" fill="rgba(0,0,0,.2)"/>';
    // 몸
    s += '<path d="M30 156 Q30 100 62 100 Q94 100 94 156Z" fill="' + col + '" stroke="' + out + '" stroke-width="4" stroke-linejoin="round"/>';
    if (g === 4) { s += '<path d="M44 108 L80 108 L74 124 L50 124Z" fill="#8a5a2a" opacity=".35"/><rect x="26" y="124" width="72" height="9" rx="4" fill="#8a5a2a"/><rect x="56" y="122" width="12" height="13" rx="2" fill="#ffd84a" stroke="#b9892a" stroke-width="2"/>'; }
    else { s += '<rect x="50" y="116" width="24" height="16" rx="5" fill="rgba(255,255,255,.55)"/><circle cx="58" cy="124" r="3" fill="#ff5b7a"/><circle cx="68" cy="124" r="3" fill="#ffe14d"/>'; }
    // 팔 + 무기
    if (g === 4) s += '<path d="M92 122 L118 74" stroke="#a9733a" stroke-width="9" stroke-linecap="round"/><path d="M116 78 L124 56" stroke="#e8e0c8" stroke-width="9" stroke-linecap="round"/><circle cx="92" cy="124" r="8" fill="' + skin + '" stroke="' + out + '" stroke-width="3"/>';
    else s += '<rect x="92" y="96" width="30" height="16" rx="6" fill="#8fd6ff" stroke="' + out + '" stroke-width="3"/><path d="M122 104 L132 98 M122 104 L132 108" stroke="#ffe14d" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="118" r="8" fill="' + skin + '" stroke="' + out + '" stroke-width="3"/>';
    s += '<circle cx="32" cy="124" r="8" fill="' + skin + '" stroke="' + out + '" stroke-width="3"/>';
    // 머리
    s += '<ellipse cx="62" cy="66" rx="40" ry="38" fill="' + skin + '" stroke="' + out + '" stroke-width="4"/>';
    if (g === 6) s += '<ellipse cx="62" cy="64" rx="46" ry="44" fill="rgba(160,225,255,.28)" stroke="#8fd6ff" stroke-width="5"/><path d="M34 44 Q44 30 60 28" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>';
    else s += '<path d="M24 62 Q26 26 62 24 Q98 26 100 62 Q80 46 62 50 Q44 46 24 62Z" fill="#a9733a" stroke="' + out + '" stroke-width="4" stroke-linejoin="round"/>';
    s += '<circle cx="46" cy="70" r="6" fill="#2a2340"/><circle cx="78" cy="70" r="6" fill="#2a2340"/><circle cx="44" cy="68" r="2" fill="#fff"/><circle cx="76" cy="68" r="2" fill="#fff"/><path d="M52 84 Q62 94 72 84" stroke="#2a2340" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="38" cy="82" r="5" fill="#ff8fa8" opacity=".6"/><circle cx="86" cy="82" r="5" fill="#ff8fa8" opacity=".6"/>';
    s += '<g transform="translate(2 2)">' + hat + '</g>';
    return s + '</svg>';
  }

  // 동료와 몬스터 도감 명세
  var MON = {
    4: [
      { n: '말랑 슬라임', c: '#8fe36f', c2: '#3f9a3a', b: 'jelly', e: 2, m: 'smile', f: ['leaf'] },
      { n: '버섯 모자돌이', c: '#fff0dc', c2: '#b08a5a', b: 'tall', e: 2, m: 'o', f: ['cap'] },
      { n: '도토리 꼬마', c: '#d9a35a', c2: '#7a4a1e', b: 'round', e: 2, m: 'smile', f: ['leaf', 'belly'] },
      { n: '가시 고슴이', c: '#b98a5e', c2: '#6a4220', b: 'blob', e: 2, m: 'fang', f: ['spikes'] },
      { n: '꿀벌 윙윙', c: '#ffd84a', c2: '#a9781a', b: 'round', e: 2, m: 'smile', f: ['wings', 'stripes', 'antenna2'] },
      { n: '개굴 장군', c: '#6fd0a0', c2: '#2f8a68', b: 'blob', e: 2, m: 'grin', f: ['ears', 'belly'] },
      { n: '밤 부엉이', c: '#9a8ad8', c2: '#4a3a98', b: 'tall', e: 2, m: 'smile', f: ['ears', 'beak', 'belly'] },
      { n: '여우 깜빡이', c: '#ffa05a', c2: '#b0561a', b: 'blob', e: 2, m: 'grin', f: ['ears', 'tail', 'belly'] },
      { n: '구름 둥둥이', c: '#f2f8ff', c2: '#8aa8d0', b: 'jelly', e: 2, m: 'o', f: [] },
      { n: '다람 도적', c: '#c98a54', c2: '#7a4a24', b: 'round', e: 2, m: 'fang', f: ['ears', 'tail'] }
    ],
    6: [
      { n: '깜빡 드론', c: '#9ab4d8', c2: '#3a4a78', b: 'box', e: 1, m: 'smile', f: ['antenna'] },
      { n: '젤리 외계인', c: '#b78cff', c2: '#5a3a9a', b: 'jelly', e: 3, m: 'o', f: ['antenna2'] },
      { n: '운석 꼬마', c: '#b0a090', c2: '#5a4a3a', b: 'blob', e: 2, m: 'fang', f: ['spikes'] },
      { n: '고철 로봇', c: '#c8d0e0', c2: '#4a5a78', b: 'box', e: 2, m: 'grin', f: ['antenna2'] },
      { n: '유에프오 뿅뿅', c: '#7fe0d0', c2: '#2a8a80', b: 'round', e: 3, m: 'smile', f: ['ring', 'antenna'] },
      { n: '달토끼 해커', c: '#f4f0ff', c2: '#8a7ac0', b: 'tall', e: 2, m: 'grin', f: ['longears', 'belly'] },
      { n: '별똥 불꽃이', c: '#ff9a5a', c2: '#b0361a', b: 'blob', e: 2, m: 'fang', f: ['spikes'] },
      { n: '촉수 문어', c: '#ff7ab0', c2: '#a02a6a', b: 'jelly', e: 2, m: 'o', f: ['tent'] },
      { n: '얼음 혜성', c: '#aee8ff', c2: '#3a8ab0', b: 'round', e: 1, m: 'smile', f: ['horn'] },
      { n: '그림자 박쥐', c: '#6a5a98', c2: '#2a1f4a', b: 'blob', e: 2, m: 'fang', f: ['wings', 'ears'] }
    ]
  };
  var BOSS = {
    4: [
      { n: '도토리 대장', c: '#c98a3a', c2: '#6a3a0e', b: 'round', e: 2, m: 'grin', f: ['crown', 'leaf', 'belly'] },
      { n: '동굴 곰 대왕', c: '#9a6a4a', c2: '#4a2a14', b: 'blob', e: 2, m: 'fang', f: ['ears', 'belly'] },
      { n: '달빛 용 구름이', c: '#a0e0c0', c2: '#2a7a5a', b: 'tall', e: 2, m: 'grin', f: ['horn', 'wings', 'belly', 'crown'] }
    ],
    6: [
      { n: '거대 정거장 AI', c: '#8aa0d8', c2: '#2a3a78', b: 'box', e: 1, m: 'grin', f: ['antenna2'] },
      { n: '소행성 왕 바위킹', c: '#a89888', c2: '#4a3a2a', b: 'blob', e: 3, m: 'fang', f: ['crown', 'spikes'] },
      { n: '블랙홀 대왕 오징어', c: '#6a4ab8', c2: '#1f1050', b: 'jelly', e: 3, m: 'grin', f: ['crown', 'tent'] }
    ]
  };
  var COMP = {
    4: [
      { id: 'bunny', n: '토끼 봉봉', d: '5연속 정답마다 하트 1개 회복', sp: { c: '#fff4f8', c2: '#c0709a', b: 'round', e: 2, m: 'smile', f: ['longears', 'belly'] } },
      { id: 'squirrel', n: '다람이', d: '판마다 한 번, 틀린 보기를 지워 줘요', sp: { c: '#d99a5a', c2: '#7a4a1e', b: 'blob', e: 2, m: 'smile', f: ['ears', 'tail', 'belly'] } },
      { id: 'owl', n: '부엉이 두리', d: '문제 시간이 조금 더 길어져요', sp: { c: '#a08ae0', c2: '#4a3a98', b: 'tall', e: 2, m: 'smile', f: ['ears', 'beak', 'belly'] } },
      { id: 'dragon', n: '아기 용 불꽃', d: '불꽃 기술이 훨씬 세져요', sp: { c: '#ff8a7a', c2: '#a8362a', b: 'round', e: 2, m: 'grin', f: ['horn', 'wings', 'belly'] } }
    ],
    6: [
      { id: 'robot', n: '로봇 비트', d: '5연속 정답마다 하트 1개 회복', sp: { c: '#c8d8f0', c2: '#3a5a98', b: 'box', e: 2, m: 'smile', f: ['antenna'] } },
      { id: 'alien', n: '외계 고양이 닉스', d: '판마다 한 번, 틀린 보기를 지워 줘요', sp: { c: '#c0a0ff', c2: '#5a3a9a', b: 'jelly', e: 3, m: 'smile', f: ['ears', 'antenna2'] } },
      { id: 'comet', n: '혜성 새 쏙', d: '문제 시간이 조금 더 길어져요', sp: { c: '#9aeaff', c2: '#2a7aa8', b: 'round', e: 1, m: 'smile', f: ['beak', 'wings'] } },
      { id: 'moon', n: '달토끼 문', d: '불꽃 기술이 훨씬 세져요', sp: { c: '#fff8d8', c2: '#b09a3a', b: 'tall', e: 2, m: 'grin', f: ['longears', 'belly'] } }
    ]
  };

  // 칸 아이콘
  function icon(k) {
    var o = '#2a2340';
    var base = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" class="ico">';
    var m = {
      battle: '<path d="M14 50 L44 12 L52 14 L50 22 L22 56Z" fill="#dfe8ff" stroke="' + o + '" stroke-width="3" stroke-linejoin="round"/><path d="M50 50 L20 12 L12 14 L14 22 L42 56Z" fill="#ffd9d0" stroke="' + o + '" stroke-width="3" stroke-linejoin="round"/>',
      boss: '<path d="M10 24 L18 10 L26 22 L32 6 L38 22 L46 10 L54 24 L50 52 L14 52Z" fill="#ffd84a" stroke="' + o + '" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="36" r="5" fill="#2a2340"/><circle cx="40" cy="36" r="5" fill="#2a2340"/><path d="M24 46 Q32 52 40 46" stroke="' + o + '" stroke-width="3" fill="none"/>',
      treasure: '<rect x="10" y="26" width="44" height="26" rx="5" fill="#c98a3a" stroke="' + o + '" stroke-width="3"/><path d="M10 28 Q10 12 32 12 Q54 12 54 28Z" fill="#e8a64a" stroke="' + o + '" stroke-width="3"/><rect x="27" y="26" width="10" height="12" rx="2" fill="#ffd84a" stroke="' + o + '" stroke-width="2"/>',
      shop: '<path d="M8 26 L14 10 L50 10 L56 26Z" fill="#ff7a6b" stroke="' + o + '" stroke-width="3" stroke-linejoin="round"/><path d="M8 26 Q14 34 20 26 Q26 34 32 26 Q38 34 44 26 Q50 34 56 26" fill="#fff" stroke="' + o + '" stroke-width="3"/><rect x="12" y="32" width="40" height="22" fill="#e8c28a" stroke="' + o + '" stroke-width="3"/><circle cx="32" cy="43" r="7" fill="#ffd84a" stroke="' + o + '" stroke-width="2"/>',
      rest: '<path d="M6 54 L32 12 L58 54Z" fill="#7ac0ff" stroke="' + o + '" stroke-width="3" stroke-linejoin="round"/><path d="M26 54 L32 36 L38 54Z" fill="#2a2340"/><path d="M32 8 Q36 14 32 18 Q28 14 32 8Z" fill="#ffb02e"/>',
      riddle: '<circle cx="32" cy="30" r="22" fill="#c9a8ff" stroke="' + o + '" stroke-width="3"/><path d="M24 24 Q24 14 32 14 Q42 14 40 24 Q38 30 32 32 L32 38" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="32" cy="46" r="3.5" fill="#fff"/>',
      bonus: '<path d="M32 4 L40 24 L60 26 L44 40 L50 60 L32 48 L14 60 L20 40 L4 26 L24 24Z" fill="#ffd84a" stroke="' + o + '" stroke-width="3" stroke-linejoin="round"/>'
    };
    return base + (m[k] || m.battle) + '</svg>';
  }
  function ui(k) {
    var o = '#2a2340';
    var b = '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" class="ui">';
    return b + ({
      heart: '<path d="M16 28 C4 19 3 10 9 7 C13 5 16 8 16 10 C16 8 19 5 23 7 C29 10 28 19 16 28Z" fill="#ff4f6e" stroke="' + o + '" stroke-width="2" stroke-linejoin="round"/><path d="M9 11 Q10 9 12 9" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
      heartx: '<path d="M16 28 C4 19 3 10 9 7 C13 5 16 8 16 10 C16 8 19 5 23 7 C29 10 28 19 16 28Z" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linejoin="round"/>',
      coin: '<circle cx="16" cy="16" r="12" fill="#ffd84a" stroke="' + o + '" stroke-width="2"/><circle cx="16" cy="16" r="7" fill="none" stroke="#c9961a" stroke-width="2"/>',
      gem: '<path d="M8 12 L12 6 L20 6 L24 12 L16 27Z" fill="#6fe0ff" stroke="' + o + '" stroke-width="2" stroke-linejoin="round"/><path d="M8 12 L24 12 M12 6 L16 12 L20 6 M16 12 L16 27" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>',
      potion: '<path d="M12 4 L20 4 L20 12 L26 24 Q27 28 23 28 L9 28 Q5 28 6 24 L12 12Z" fill="#ff7ab0" stroke="' + o + '" stroke-width="2" stroke-linejoin="round"/><rect x="11" y="2" width="10" height="4" rx="1" fill="#c9a06a" stroke="' + o + '" stroke-width="2"/><path d="M10 18 L22 18" stroke="#fff" stroke-width="2" opacity=".7"/>',
      shield: '<path d="M16 3 L27 7 L26 18 Q24 25 16 29 Q8 25 6 18 L5 7Z" fill="#6fa8ff" stroke="' + o + '" stroke-width="2" stroke-linejoin="round"/><path d="M16 8 L16 24" stroke="#fff" stroke-width="2" opacity=".7"/>',
      star: '<path d="M16 3 L20 12 L29 12 L22 18 L25 28 L16 22 L7 28 L10 18 L3 12 L12 12Z" fill="#ffd84a" stroke="' + o + '" stroke-width="2" stroke-linejoin="round"/>',
      starx: '<path d="M16 3 L20 12 L29 12 L22 18 L25 28 L16 22 L7 28 L10 18 L3 12 L12 12Z" fill="rgba(0,0,0,.22)" stroke="rgba(255,255,255,.4)" stroke-width="2" stroke-linejoin="round"/>',
      speaker: '<path d="M4 12 L10 12 L18 5 L18 27 L10 20 L4 20Z" fill="#fff" stroke="' + o + '" stroke-width="2" stroke-linejoin="round"/><path d="M22 11 Q26 16 22 21 M25 7 Q32 16 25 25" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
      mute: '<path d="M4 12 L10 12 L18 5 L18 27 L10 20 L4 20Z" fill="#fff" stroke="' + o + '" stroke-width="2" stroke-linejoin="round"/><path d="M22 12 L30 20 M30 12 L22 20" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
      pause: '<rect x="8" y="6" width="5" height="20" rx="2" fill="#fff"/><rect x="19" y="6" width="5" height="20" rx="2" fill="#fff"/>',
      lock: '<rect x="6" y="14" width="20" height="14" rx="3" fill="#c0c8d8" stroke="' + o + '" stroke-width="2"/><path d="M10 14 L10 10 Q10 4 16 4 Q22 4 22 10 L22 14" stroke="' + o + '" stroke-width="2.5" fill="none"/>'
    }[k] || '') + '</svg>';
  }

  // 배경 움직임 조각(구름·꽃잎·반딧불): 클래스 접두어 bgx- 는 style.css 에서 움직임을 줌
  function cloud(i, y, c, o, d) {
    return '<g class="bgx-cl" style="animation-delay:' + d + 's;animation-duration:' + (64 + i * 14) + 's" opacity="' + o + '"><g transform="translate(0 ' + y + ')" fill="' + c + '"><ellipse cx="0" cy="0" rx="58" ry="17"/><ellipse cx="34" cy="-11" rx="34" ry="15"/><ellipse cx="-30" cy="-7" rx="26" ry="12"/></g></g>';
  }
  function flies(n, c) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<circle class="bgx-ff" cx="' + (60 + (i * 131) % 700) + '" cy="' + (150 + (i * 53) % 150) + '" r="3.2" fill="' + c + '" style="animation-delay:-' + (i * 0.9).toFixed(1) + 's;animation-duration:' + (3 + i % 3) + 's"/>';
    return s;
  }
  function petals() {
    var s = '';
    for (var i = 0; i < 6; i++) s += '<ellipse class="bgx-pt" cx="' + (90 + i * 120) + '" cy="40" rx="5" ry="3" fill="#ffc8d8" style="animation-delay:-' + (i * 2.3).toFixed(1) + 's;animation-duration:' + (11 + i % 3 * 2) + 's"/>';
    return s;
  }

  // 배경 장면: 학년·구간별
  function bg(g, z) {
    var s = '<svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" class="bgsvg">';
    if (g === 4) {
      var sky = [['#bfe8ff', '#eaffd8'], ['#6a5a98', '#d89a7a'], ['#1f2a5a', '#5a6aa8']][z % 3];
      s += '<defs><linearGradient id="gs' + z + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs><rect width="800" height="400" fill="url(#gs' + z + ')"/>';
      if (z === 0) s += '<circle cx="640" cy="70" r="34" fill="#fff6a8"/>' + cloud(0, 80, '#fff', .9, 0) + cloud(1, 118, '#fff', .8, -22) + cloud(2, 52, '#fff', .7, -41) + petals();
      if (z === 1) s += '<g fill="#3a2a5a"><path d="M0 400 L0 120 Q60 60 120 140 Q180 40 260 130 Q340 60 420 140 Q520 40 600 130 Q700 70 800 120 L800 400Z"/></g><g fill="#ffd84a" opacity=".8"><circle cx="150" cy="200" r="3"/><circle cx="400" cy="170" r="3"/><circle cx="640" cy="220" r="3"/></g>' + cloud(0, 70, '#e8c8e8', .35, -8) + flies(6, '#ffe27a');
      if (z === 2) s += '<circle cx="600" cy="80" r="40" fill="#fff8d0"/><circle cx="615" cy="72" r="38" fill="#3a4a8a" opacity=".5"/><g fill="#fff"><circle cx="100" cy="60" r="2"/><circle cx="240" cy="110" r="2"/><circle cx="360" cy="50" r="2"/><circle cx="480" cy="140" r="2"/><circle cx="720" cy="170" r="2"/></g>' + cloud(1, 96, '#8a9ad0', .3, -15) + flies(8, '#c8f0ff');
      var tc = ['#4fb04a', '#4a3a6a', '#1f3a4a'][z % 3], tc2 = ['#3a8a3a', '#3a2a5a', '#16303a'][z % 3];
      s += '<path d="M0 330 Q150 290 300 320 Q460 350 600 310 Q720 290 800 320 L800 400 L0 400Z" fill="' + tc + '"/>';
      for (var i = 0; i < 9; i++) { var x = 40 + i * 92 + (i % 2) * 18, h = 70 + (i * 37 % 50); s += '<g transform="translate(' + x + ' ' + (322 - (i % 3) * 8) + ')"><rect x="-7" y="-4" width="14" height="' + (h * .5) + '" fill="#6a4a2a"/><path d="M-30 0 L0 -' + h + ' L30 0Z" fill="' + tc2 + '"/><path d="M-24 -26 L0 -' + (h + 20) + ' L24 -26Z" fill="' + tc2 + '"/></g>'; }
      s += '<path d="M0 372 Q200 350 400 366 Q600 380 800 360 L800 400 L0 400Z" fill="' + tc2 + '"/>';
    } else {
      var sk = [['#1a1650', '#4a2a8a'], ['#2a1030', '#7a2a5a'], ['#050818', '#1a1a4a']][z % 3];
      s += '<defs><linearGradient id="gs' + z + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sk[0] + '"/><stop offset="1" stop-color="' + sk[1] + '"/></linearGradient></defs><rect width="800" height="400" fill="url(#gs' + z + ')"/>';
      for (var j = 0; j < 40; j++) s += '<circle cx="' + ((j * 193) % 800) + '" cy="' + ((j * 97) % 300) + '" r="' + (1 + (j % 3) * .7) + '" fill="#fff" opacity="' + (.4 + (j % 4) * .15) + '"' + (j % 3 === 0 ? ' class="bgx-tw" style="animation-delay:-' + (j % 7) * .6 + 's"' : '') + '/>';
      if (z === 0) s += '<circle cx="620" cy="110" r="60" fill="#ff9a5a"/><ellipse cx="620" cy="110" rx="96" ry="14" fill="none" stroke="#ffd0a0" stroke-width="6" transform="rotate(-18 620 110)"/><circle cx="130" cy="90" r="24" fill="#7ad0ff"/>';
      if (z === 1) s += '<g fill="#8a7a6a"><circle cx="170" cy="100" r="30"/><circle cx="420" cy="60" r="20"/><circle cx="660" cy="140" r="38"/><circle cx="520" cy="190" r="14"/></g><g fill="#6a5a4a"><circle cx="160" cy="92" r="8"/><circle cx="676" cy="130" r="10"/></g>';
      if (z === 2) s += '<circle cx="520" cy="120" r="70" fill="#000"/><ellipse cx="520" cy="120" rx="140" ry="26" fill="none" stroke="#ff7ab0" stroke-width="8" transform="rotate(-14 520 120)"/><ellipse cx="520" cy="120" rx="110" ry="18" fill="none" stroke="#b18cff" stroke-width="5" transform="rotate(-14 520 120)"/>';
      s += '<g class="bgx-sh"><path d="M0 0 L-70 -26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/><circle r="3.5" fill="#fff"/></g><g class="bgx-sh bgx-sh2"><path d="M0 0 L-50 -18" stroke="#bfe6ff" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle r="2.5" fill="#bfe6ff"/></g>';
      s += '<path d="M0 360 L800 360 L800 400 L0 400Z" fill="#2a3a78"/><path d="M0 360 L800 360" stroke="#7ad0ff" stroke-width="4"/>';
      for (var k = 0; k < 10; k++) s += '<rect x="' + (k * 82 + 8) + '" y="372" width="48" height="6" rx="3" fill="#7ad0ff" opacity=".5"/>';
      s += '<path d="M0 360 L0 300 L80 300 L80 360Z M700 360 L700 280 L800 280 L800 360Z" fill="#3a4a98" stroke="#7ad0ff" stroke-width="2"/>';
    }
    return s + '</svg>';
  }
  return { mon: mon, hero: hero, icon: icon, ui: ui, bg: bg, MON: MON, BOSS: BOSS, COMP: COMP, HATS: HATS, COLORS: COLORS };
})();
