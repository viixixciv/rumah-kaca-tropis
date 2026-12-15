// Rumah Kaca Tropis — scene art + difference data.
// Both panels are drawn by the same function; the right panel applies the
// scene's registered overrides, so the pictures differ ONLY at the listed
// spots. Coordinates live in a 600x620 panel space.
(function (global) {
  'use strict';

  var SCENES = [
    {
      id: 'pagi', name: 'Orchid Dome', sub: 'Morning in the glasshouse',
      time: 180, hints: 3,
      sky: ['#bfeef2', '#e8f7d9'], glass: 'rgba(255,255,255,.20)',
      far: '#8fd0a8', mid: '#3e9e63', deep: '#14532d', leaf: '#1d7a44',
      leaf2: '#35b263', accent: '#ff5d8f', sun: '#ffd93b', ground: '#7a5a36',
      path: '#e7d3a1', ambient: 'rays',
      diffs: [
        { id: 'butterfly', x: 428, y: 205, r: 42, label: 'The butterfly has flown away' },
        { id: 'orchid', x: 128, y: 330, r: 46, label: 'Orchid blooms turned white' },
        { id: 'clock', x: 410, y: 96, r: 40, label: 'The glasshouse clock runs late' },
        { id: 'cat', x: 105, y: 522, r: 46, label: "The cat lost its red collar" },
        { id: 'lantern', x: 512, y: 222, r: 42, label: 'A lantern went out' },
        { id: 'can', x: 492, y: 528, r: 46, label: 'Watering can repainted blue' },
        { id: 'lily', x: 300, y: 548, r: 44, label: 'The pond lily closed' },
        { id: 'sign', x: 205, y: 448, r: 44, label: 'The orchid sign points the other way' },
      ],
    },
    {
      id: 'hujan', name: 'Fern Grotto', sub: 'Rain drumming on the glass',
      time: 210, hints: 3,
      sky: ['#9fd8d2', '#d9f2dc'], glass: 'rgba(220,245,255,.26)',
      far: '#6fb894', mid: '#2c7d52', deep: '#0c3b26', leaf: '#166b3c',
      leaf2: '#2a9d5c', accent: '#ffb703', sun: '#ffe9a3', ground: '#64482a',
      path: '#dcc491', ambient: 'rain',
      diffs: [
        { id: 'bird', x: 468, y: 262, r: 42, label: 'The sunbird turned around' },
        { id: 'mushroom', x: 168, y: 566, r: 42, label: 'One mushroom is missing' },
        { id: 'basket', x: 300, y: 148, r: 46, label: 'Middle basket blooms changed colour' },
        { id: 'shelfpot', x: 452, y: 356, r: 44, label: 'A shelf pot vanished' },
        { id: 'frog', x: 378, y: 562, r: 40, label: 'The pond frog hopped off' },
        { id: 'awning', x: 118, y: 128, r: 46, label: 'Awning stripe turned teal' },
        { id: 'monstera', x: 72, y: 392, r: 46, label: 'A monstera leaf lost its holes' },
        { id: 'fountain', x: 300, y: 470, r: 44, label: 'The fountain jet stopped' },
        { id: 'flowerbed', x: 520, y: 584, r: 42, label: 'One bed flower turned purple' },
        { id: 'snail', x: 238, y: 596, r: 38, label: 'The snail shell lost its spiral' },
      ],
    },
    {
      id: 'senja', name: 'Sunset Conservatory', sub: 'Golden hour, fireflies waking',
      time: 240, hints: 2,
      sky: ['#ffb26b', '#ffe3b3'], glass: 'rgba(255,220,180,.22)',
      far: '#7fb069', mid: '#386641', deep: '#1b4332', leaf: '#2d6a4f',
      leaf2: '#40916c', accent: '#ef476f', sun: '#ff8c42', ground: '#6f4e2e',
      path: '#ecd9a8', ambient: 'fireflies',
      diffs: [
        { id: 'butterfly', x: 428, y: 205, r: 42, label: 'Butterfly wings turned violet' },
        { id: 'clock', x: 410, y: 96, r: 40, label: 'Clock hands moved to dusk' },
        { id: 'lantern', x: 88, y: 222, r: 42, label: 'Left lantern flared brighter' },
        { id: 'orchid', x: 128, y: 330, r: 46, label: 'One orchid bloom is missing' },
        { id: 'cat', x: 105, y: 522, r: 46, label: 'The cat grew stripes' },
        { id: 'can', x: 492, y: 528, r: 46, label: 'Watering can lost its rose head' },
        { id: 'sign', x: 205, y: 448, r: 44, label: 'Sign now reads FERN' },
        { id: 'lily', x: 300, y: 548, r: 44, label: 'A second lily opened' },
        { id: 'bird', x: 468, y: 262, r: 42, label: 'The sunbird changed colour' },
        { id: 'basket', x: 300, y: 176, r: 46, label: 'Middle basket hangs lower' },
        { id: 'mushroom', x: 168, y: 566, r: 42, label: 'Mushroom caps turned blue' },
        { id: 'fountain', x: 300, y: 470, r: 44, label: 'Fountain jet arcs the other way' },
      ],
    },
  ];

  // Deterministic background scatter (same on both panels).
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function leaf(x, y, len, ang, fill, op) {
    return '<path d="M0 0 Q ' + (len * 0.35) + ' ' + (-len * 0.32) + ' ' + len + ' 0 Q ' +
      (len * 0.35) + ' ' + (len * 0.32) + ' 0 0Z" fill="' + fill + '" opacity="' + (op || 1) +
      '" transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"/>';
  }
  function flower(x, y, r, petal, core) {
    var s = '';
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * Math.PI * 2;
      s += '<circle cx="' + (x + Math.cos(a) * r * 0.72).toFixed(1) + '" cy="' +
        (y + Math.sin(a) * r * 0.72).toFixed(1) + '" r="' + (r * 0.62).toFixed(1) +
        '" fill="' + petal + '"/>';
    }
    return s + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.45).toFixed(1) +
      '" fill="' + core + '"/>';
  }
  function pot(x, y, w, body, plant) {
    return '<path d="M' + (x - w / 2) + ' ' + y + ' h' + w + ' l' + (-w * 0.14) + ' ' + (w * 0.72) +
      ' h' + (-w * 0.72) + ' Z" fill="' + body + '"/><rect x="' + (x - w / 2 - 3) + '" y="' + (y - 8) +
      '" width="' + (w + 6) + '" height="10" rx="3" fill="' + body + '"/>' +
      leaf(x, y - 6, w * 0.9, -115, plant) + leaf(x, y - 6, w * 1.05, -72, plant) +
      leaf(x, y - 6, w * 0.85, -30, plant);
  }

  // side: 'left' (original) or 'right' (overrides applied).
  function drawScene(scene, side, uid) {
    var changed = {};
    if (side === 'right') scene.diffs.forEach(function (d) { changed[d.id] = true; });
    var P = scene, s = '';
    var gid = uid + '-' + scene.id + '-' + side;
    s += '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + P.sky[0] + '"/><stop offset="1" stop-color="' + P.sky[1] +
      '"/></linearGradient></defs>';
    s += '<rect width="600" height="620" fill="url(#' + gid + ')"/>';
    // sun + rays
    s += '<circle cx="508" cy="78" r="46" fill="' + P.sun + '" opacity=".35"/>' +
      '<circle cx="508" cy="78" r="30" fill="' + P.sun + '"/>';
    if (P.ambient === 'rays') {
      s += '<g fill="#fff7ae" opacity=".28"><path d="M470 40 L600 300 L540 320 L440 90Z"/>' +
        '<path d="M520 20 L600 180 L565 195 L495 60Z"/></g>';
    }
    // distant foliage
    var r = rng(scene.id === 'pagi' ? 11 : scene.id === 'hujan' ? 23 : 37);
    for (var i = 0; i < 26; i++) {
      s += leaf(20 + r() * 560, 250 + r() * 190, 60 + r() * 90, -160 + r() * 140, P.far, 0.55);
    }
    // glasshouse arches + mullions
    s += '<g fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="5">' +
      '<path d="M30 620 V210 Q30 40 300 30 Q570 40 570 210 V620"/>' +
      '<path d="M110 620 V230 Q110 90 300 82 Q490 90 490 230 V620"/>' +
      '<path d="M30 250 H570 M30 420 H570"/></g>';
    s += '<rect width="600" height="620" fill="' + P.glass + '"/>';
    // bunting garland + side vines (identical on both panels)
    s += '<path d="M20 60 Q300 150 580 60" stroke="#7a4a21" stroke-width="3" fill="none"/>';
    for (var bI = 0; bI < 11; bI++) {
      var bx = 52 + bI * 50, by = 66 + Math.sin(bI / 10 * Math.PI) * 34;
      var cols = ['#ff5d8f', '#ffd166', '#2a9d8f', '#4cc9f0'];
      s += '<path d="M' + bx + ' ' + by.toFixed(0) + ' h26 l-13 24Z" fill="' + cols[bI % 4] + '" opacity=".9"/>';
    }
    s += '<g stroke="' + P.deep + '" stroke-width="4" fill="none" opacity=".65">' +
      '<path d="M18 0 q14 120-4 240 q-12 90 6 170"/><path d="M582 0 q-14 120 4 240 q12 90-6 170"/></g>';
    for (var vI = 0; vI < 8; vI++) {
      s += leaf(20, 40 + vI * 52, 40, 24, P.mid, .8) + leaf(580, 40 + vI * 52, 40, 156, P.mid, .8);
    }
    // awning top-left
    var stripe = changed.awning ? '#0e9594' : '#e63946';
    s += '<g><path d="M28 108 h180 l-14 34 H42Z" fill="#fff8e7"/>' +
      '<path d="M58 108 h30 l-4 34 H54Z M118 108 h30 l-4 34 h-30Z M178 108 h30 l-14 34 h-20Z" fill="' + stripe + '"/></g>';
    // clock
    var ha = changed.clock ? (scene.id === 'senja' ? 215 : 140) : 305;
    var ma = changed.clock ? 40 : 62;
    s += '<g><circle cx="410" cy="96" r="34" fill="#fffdf2" stroke="#7a4a21" stroke-width="6"/>' +
      '<g stroke="#333" stroke-width="4" stroke-linecap="round">' +
      '<line x1="410" y1="96" x2="' + (410 + 17 * Math.cos(ha * Math.PI / 180)).toFixed(1) + '" y2="' +
      (96 + 17 * Math.sin(ha * Math.PI / 180)).toFixed(1) + '"/>' +
      '<line x1="410" y1="96" x2="' + (410 + 25 * Math.cos(ma * Math.PI / 180)).toFixed(1) + '" y2="' +
      (96 + 25 * Math.sin(ma * Math.PI / 180)).toFixed(1) + '"/></g>' +
      '<circle cx="410" cy="96" r="4" fill="#e63946"/></g>';
    // hanging baskets
    [88, 300, 512].forEach(function (x, idx) {
      var drop = (idx === 1 && changed.basket && scene.id === 'senja') ? 26 : 0;
      var bloom = (idx === 1 && changed.basket && scene.id === 'hujan') ? '#4cc9f0' : P.accent;
      s += '<line x1="' + x + '" y1="30" x2="' + x + '" y2="' + (128 + drop) + '" stroke="#5b4636" stroke-width="3"/>';
      if (idx === 1) {
        // centre basket is a registered difference in scenes 2-3; draw bigger
        s += '<path d="M' + (x - 42) + ' ' + (140 + drop) + ' h84 l-12 34 h-60Z" fill="#8a5a2b"/>' +
          leaf(x - 30, 138 + drop, 52, 150, P.leaf) + leaf(x + 30, 138 + drop, 52, 30, P.leaf) +
          leaf(x, 134 + drop, 58, -90, P.leaf2) +
          flower(x - 24, 130 + drop, 13, bloom, '#fff3b0') + flower(x + 22, 126 + drop, 14, bloom, '#fff3b0') +
          flower(x, 116 + drop, 12, bloom, '#fff3b0');
      } else {
        s += '<path d="M' + (x - 34) + ' 140 h68 l-10 28 h-48Z" fill="#8a5a2b"/>' +
          leaf(x - 22, 138, 44, 155, P.leaf) + leaf(x + 22, 138, 44, 25, P.leaf) +
          flower(x - 14, 130, 11, P.accent, '#fff3b0') + flower(x + 16, 128, 11, '#ffd166', '#fff3b0');
      }
    });
    // lanterns (registered spot: right in scene 1, left in scene 3)
    [[88, 'left'], [512, 'right']].forEach(function (pair) {
      var x = pair[0];
      var isDiff = changed.lantern && ((scene.id === 'pagi' && pair[1] === 'right') ||
        (scene.id === 'senja' && pair[1] === 'left'));
      var lit = scene.id === 'senja' ? true : !(isDiff);
      var glow = isDiff && scene.id === 'senja' ? 34 : 22;
      s += '<line x1="' + x + '" y1="168" x2="' + x + '" y2="196" stroke="#5b4636" stroke-width="3"/>' +
        (lit ? '<circle cx="' + x + '" cy="222" r="' + glow + '" fill="#ffd93b" opacity=".45"/>' : '') +
        '<rect x="' + (x - 16) + '" y="196" width="32" height="46" rx="9" fill="' +
        (lit ? '#ffe66d' : '#b8c4c4') + '" stroke="#7a4a21" stroke-width="4"/>' +
        '<rect x="' + (x - 20) + '" y="188" width="40" height="10" rx="4" fill="#7a4a21"/>';
    });
    // butterfly
    if (!(changed.butterfly && scene.id === 'pagi')) {
      var wing = changed.butterfly ? '#9b5de5' : '#ff8fab';
      s += '<g><ellipse cx="410" cy="192" rx="22" ry="14" fill="' + wing + '" transform="rotate(-28 410 192)"/>' +
        '<ellipse cx="446" cy="192" rx="22" ry="14" fill="' + wing + '" transform="rotate(28 446 192)"/>' +
        '<ellipse cx="414" cy="216" rx="16" ry="11" fill="' + wing + '" opacity=".8" transform="rotate(24 414 216)"/>' +
        '<ellipse cx="442" cy="216" rx="16" ry="11" fill="' + wing + '" opacity=".8" transform="rotate(-24 442 216)"/>' +
        '<rect x="424" y="184" width="8" height="42" rx="4" fill="#3a2e39"/>' +
        '<path d="M426 184 q-12-16-22-18 M430 184 q12-16 22-18" stroke="#3a2e39" stroke-width="3" fill="none"/></g>';
    }
    // branch + sunbird
    s += '<path d="M392 292 Q470 268 572 282" stroke="#6b4423" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      leaf(540, 278, 56, -38, P.leaf) + leaf(420, 284, 48, -150, P.leaf2);
    var flip = changed.bird && scene.id === 'hujan';
    var birdBody = changed.bird && scene.id === 'senja' ? '#4361ee' : '#f4a261';
    s += '<g transform="translate(468 262)' + (flip ? ' scale(-1 1)' : '') + '">' +
      '<ellipse cx="0" cy="0" rx="24" ry="16" fill="' + birdBody + '"/>' +
      '<circle cx="20" cy="-12" r="12" fill="' + birdBody + '"/>' +
      '<path d="M31 -14 l20 4 -19 7Z" fill="#333"/>' +
      '<path d="M-22 2 l-30 16 6-22Z" fill="#2a9d8f"/>' +
      '<path d="M-6 -6 q18-14 30-2 q-16 12-30 2Z" fill="#2a9d8f"/>' +
      '<circle cx="24" cy="-15" r="3" fill="#222"/></g>';
    // shelves with pots (right shelf pot is a scene-2 difference)
    s += '<rect x="356" y="384" width="216" height="12" rx="4" fill="#8a5a2b"/>' +
      '<rect x="28" y="384" width="150" height="12" rx="4" fill="#8a5a2b"/>';
    s += pot(66, 384, 44, '#c96f4a', P.leaf) + pot(132, 384, 40, '#2a9d8f', P.leaf2);
    s += pot(398, 384, 42, '#e9c46a', P.leaf);
    if (!changed.shelfpot) s += pot(452, 384, 46, '#c96f4a', P.leaf2);
    s += pot(516, 384, 42, '#9b5de5', P.leaf);
    // monstera left (scene-2 difference: holes)
    s += '<g>' + leaf(40, 470, 120, -68, P.leaf) + leaf(30, 480, 105, -105, P.leaf2) +
      '<ellipse cx="72" cy="392" rx="46" ry="62" fill="' + P.leaf + '" transform="rotate(-18 72 392)"/>';
    if (!changed.monstera) {
      s += '<g fill="' + P.sky[1] + '"><ellipse cx="56" cy="368" rx="8" ry="16" transform="rotate(-18 56 368)"/>' +
        '<ellipse cx="88" cy="398" rx="8" ry="16" transform="rotate(-18 88 398)"/>' +
        '<ellipse cx="62" cy="424" rx="7" ry="13" transform="rotate(-18 62 424)"/></g>';
    }
    s += '</g>';
    // banana leaves right
    s += leaf(572, 470, 130, -125, P.leaf) + leaf(580, 486, 112, -88, P.leaf2) + leaf(560, 500, 96, -155, P.mid);
    // orchid stem (difference: colour in 1, missing bloom in 3)
    var orchidCol = changed.orchid && scene.id === 'pagi' ? '#ffffff' : '#ff5d8f';
    s += '<path d="M112 452 Q104 370 128 306" stroke="' + P.deep + '" stroke-width="6" fill="none"/>' +
      leaf(112, 452, 74, -140, P.leaf) + leaf(116, 456, 68, -35, P.leaf2);
    s += flower(128, 300, 16, orchidCol, '#ffd166') + flower(102, 334, 14, orchidCol, '#ffd166');
    if (!(changed.orchid && scene.id === 'senja')) s += flower(152, 336, 14, orchidCol, '#ffd166');
    s += flower(120, 372, 12, orchidCol, '#ffd166');
    // ground + path
    s += '<path d="M0 470 H600 V620 H0Z" fill="' + P.ground + '"/>' +
      '<path d="M0 470 H600 V492 H0Z" fill="' + P.mid + '"/>' +
      '<path d="M252 620 L286 492 H330 L372 620Z" fill="' + P.path + '"/>' +
      '<g fill="#00000022"><ellipse cx="302" cy="540" rx="26" ry="8"/><ellipse cx="314" cy="584" rx="32" ry="9"/></g>';
    // fountain + pond
    s += '<ellipse cx="300" cy="548" rx="118" ry="34" fill="#57c7d4"/>' +
      '<ellipse cx="300" cy="542" rx="118" ry="30" fill="#8fe3ee"/>' +
      '<rect x="288" y="486" width="24" height="52" rx="6" fill="#b08968"/>' +
      '<ellipse cx="300" cy="488" rx="40" ry="12" fill="#cdb4a0"/>';
    if (!changed.fountain || scene.id === 'senja') {
      var dir = changed.fountain ? -1 : 1;
      s += '<g stroke="#dff9ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9">' +
        '<path d="M300 470 Q' + (300 + dir * 34) + ' 428 ' + (300 + dir * 66) + ' 486"/>' +
        '<path d="M300 470 Q' + (300 - dir * 20) + ' 440 ' + (300 - dir * 44) + ' 492"/>' +
        '<path d="M300 470 V438"/></g>';
    }
    // lily pads + bloom(s)
    s += '<ellipse cx="238" cy="552" rx="30" ry="11" fill="#2a9d5c"/>' +
      '<ellipse cx="362" cy="558" rx="34" ry="12" fill="#35b263"/>';
    if (!(changed.lily && scene.id === 'pagi')) s += flower(300, 548, 16, '#ff8fab', '#fff3b0');
    if (changed.lily && scene.id === 'senja') s += flower(362, 552, 13, '#ff8fab', '#fff3b0');
    // frog
    if (!changed.frog) {
      s += '<g><ellipse cx="378" cy="564" rx="20" ry="14" fill="#57cc5e"/>' +
        '<circle cx="366" cy="550" r="7" fill="#57cc5e"/><circle cx="390" cy="550" r="7" fill="#57cc5e"/>' +
        '<circle cx="366" cy="550" r="3" fill="#17301b"/><circle cx="390" cy="550" r="3" fill="#17301b"/>' +
        '<path d="M366 566 q12 8 24 0" stroke="#17301b" stroke-width="3" fill="none"/></g>';
    }
    // sign
    var signText = changed.sign && scene.id === 'senja' ? 'FERN' : 'ORCHID';
    var arrow = changed.sign && scene.id === 'pagi' ? 'M238 448 h-34 m12-10 l-14 10 14 10' : 'M172 448 h34 m-12-10 l14 10 -14 10';
    s += '<rect x="198" y="452" width="12" height="52" fill="#7a4a21"/>' +
      '<rect x="150" y="420" width="112" height="56" rx="9" fill="#fff3d6" stroke="#7a4a21" stroke-width="5"/>' +
      '<text x="206" y="443" text-anchor="middle" font-family="Georgia,serif" font-size="19" font-weight="bold" fill="#5b3a1a">' + signText + '</text>' +
      '<path d="' + arrow + '" stroke="#c0392b" stroke-width="5" fill="none" stroke-linecap="round"/>';
    // cat
    var collar = !(changed.cat && scene.id === 'pagi');
    s += '<g><ellipse cx="105" cy="536" rx="40" ry="30" fill="#f2a65a"/>' +
      '<circle cx="78" cy="506" r="24" fill="#f2a65a"/>' +
      '<path d="M60 490 l-4-20 18 10Z M94 488 l8-18 10 16Z" fill="#f2a65a"/>' +
      '<path d="M140 540 q42 4 40-34" stroke="#f2a65a" stroke-width="13" fill="none" stroke-linecap="round"/>';
    if (changed.cat && scene.id === 'senja') {
      s += '<g stroke="#b5651d" stroke-width="6"><path d="M92 516 v34 M112 512 v40 M130 520 v30"/></g>';
    }
    s += '<circle cx="70" cy="504" r="3.5" fill="#222"/><circle cx="88" cy="504" r="3.5" fill="#222"/>' +
      '<path d="M74 514 q5 5 10 0" stroke="#222" stroke-width="3" fill="none"/>' +
      (collar ? '<path d="M58 522 q20 12 42 2" stroke="#e63946" stroke-width="8" fill="none"/>' +
        '<circle cx="80" cy="531" r="6" fill="#ffd93b"/>' : '') + '</g>';
    // watering can
    var canCol = changed.can && scene.id === 'pagi' ? '#4361ee' : '#2a9d8f';
    s += '<g><rect x="462" y="512" width="62" height="46" rx="10" fill="' + canCol + '"/>' +
      '<path d="M462 528 L424 500 l10-12 34 24Z" fill="' + canCol + '"/>';
    if (!(changed.can && scene.id === 'senja')) s += '<circle cx="428" cy="494" r="13" fill="#ffd166"/>';
    s += '<path d="M524 520 q30 8 8 34" stroke="' + canCol + '" stroke-width="9" fill="none"/>' +
      '<rect x="480" y="498" width="28" height="16" rx="6" fill="' + canCol + '"/></g>';
    // mushrooms
    var cap = changed.mushroom && scene.id === 'senja' ? '#4cc9f0' : '#e63946';
    function mushroom(x, y, sc) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' +
        '<rect x="-7" y="0" width="14" height="24" rx="6" fill="#fff3d6"/>' +
        '<path d="M-24 2 Q0-30 24 2Z" fill="' + cap + '"/>' +
        '<circle cx="-9" cy="-10" r="4" fill="#fff"/><circle cx="8" cy="-14" r="3.4" fill="#fff"/></g>';
    }
    s += mushroom(150, 566, 1);
    if (!(changed.mushroom && scene.id === 'hujan')) s += mushroom(188, 574, 0.78);
    s += mushroom(124, 582, 0.6);
    // snail
    s += '<g><ellipse cx="240" cy="600" rx="30" ry="11" fill="#cdb4a0"/>' +
      '<circle cx="228" cy="588" r="17" fill="#e9c46a"/>';
    if (!changed.snail) s += '<path d="M228 576 a12 12 0 1 1-12 12 a7 7 0 1 0 7-7" stroke="#b5651d" stroke-width="4" fill="none"/>';
    s += '<path d="M262 594 q10-16 18-18 M268 596 q14-10 20-8" stroke="#cdb4a0" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
    // flower bed bottom row
    for (var f = 0; f < 9; f++) {
      var fx = 404 + f * 23;
      var col = (f === 5 && changed.flowerbed) ? '#9b5de5' : (f % 2 ? '#ffd166' : '#ff8fab');
      s += '<line x1="' + fx + '" y1="606" x2="' + fx + '" y2="588" stroke="' + P.deep + '" stroke-width="4"/>' +
        flower(fx, 584, 10, col, '#fff3b0');
    }
    for (var g2 = 0; g2 < 7; g2++) {
      s += flower(24 + g2 * 22, 606, 8, g2 % 2 ? '#ffffff' : '#ffd166', '#f4a261');
    }
    // ambient weather
    if (P.ambient === 'rain') {
      var rr = rng(99); s += '<g stroke="#eafcff" stroke-width="3" opacity=".5" stroke-linecap="round">';
      for (var d2 = 0; d2 < 46; d2++) {
        var x2 = rr() * 600, y2 = rr() * 560;
        s += '<line x1="' + x2.toFixed(0) + '" y1="' + y2.toFixed(0) + '" x2="' + (x2 - 7).toFixed(0) +
          '" y2="' + (y2 + 22).toFixed(0) + '"/>';
      }
      s += '</g>';
    }
    if (P.ambient === 'fireflies') {
      var rf = rng(7); s += '<g fill="#fff7ae">';
      for (var d3 = 0; d3 < 30; d3++) {
        s += '<circle cx="' + (rf() * 600).toFixed(0) + '" cy="' + (120 + rf() * 440).toFixed(0) +
          '" r="' + (2 + rf() * 2.6).toFixed(1) + '" opacity="' + (0.45 + rf() * 0.55).toFixed(2) + '"/>';
      }
      s += '</g>';
    }
    return s;
  }

  global.RKT = { SCENES: SCENES, drawScene: drawScene };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.RKT;
})(typeof window !== 'undefined' ? window : globalThis);
