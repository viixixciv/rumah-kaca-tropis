// Rumah Kaca Tropis — game engine: mouse + full keyboard play, combo
// scoring, stingy hints, a dew lens, three scenes, WebAudio chimes.
(function () {
  'use strict';
  var SCENES = window.RKT.SCENES;
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var shot = params.get('shot');

  var state = {
    scene: 0, found: {}, score: 0, combo: 0, misses: 0, hintsUsed: 0,
    hints: 3, timeLeft: 0, playing: false, over: false,
    panel: 'R', cross: { x: 428, y: 205 }, lens: false, sound: true,
    hintId: null, unlocked: 1, totalScore: 0, sceneStart: {},
  };
  var timer = null, audio = null;

  function scene() { return SCENES[state.scene]; }
  function foundCount() { return Object.keys(state.found).length; }
  function left() { return scene().diffs.length - foundCount(); }

  function beep(freq, dur, type, gain, when) {
    if (!state.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var t = audio.currentTime + (when || 0);
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* audio is a garnish */ }
  }
  function sndFound() { beep(880, .18); beep(1318, .24, 'sine', .1, .09); }
  function sndMiss() { beep(160, .22, 'triangle', .14); }
  function sndWin() { [659, 880, 1108, 1318].forEach(function (f, i) { beep(f, .3, 'sine', .11, i * .12); }); }

  function panelSVG(side) {
    return '<svg class="scene" viewBox="0 0 600 620" preserveAspectRatio="none" aria-hidden="true">' +
      window.RKT.drawScene(scene(), side, 'p') + '</svg>';
  }
  function overlaySVG() {
    var s = '<svg class="overlay" viewBox="0 0 600 620" preserveAspectRatio="none">';
    if (state.hintId) {
      var h = scene().diffs.find(function (d) { return d.id === state.hintId; });
      if (h) s += '<circle class="hintRing" cx="' + h.x + '" cy="' + h.y + '" r="78"/>';
    }
    scene().diffs.forEach(function (d, i) {
      if (!state.found[d.id]) return;
      s += '<circle class="foundRing" cx="' + d.x + '" cy="' + d.y + '" r="' + (d.r - 4) + '"/>' +
        '<text x="' + (d.x + d.r - 16) + '" y="' + (d.y - d.r + 22) + '">' + (i + 1) + '</text>';
    });
    return s + '</svg>';
  }
  function renderPanels() {
    ['L', 'R'].forEach(function (side) {
      var wrap = $('wrap' + side);
      wrap.querySelectorAll('svg').forEach(function (n) { n.remove(); });
      wrap.insertAdjacentHTML('afterbegin', panelSVG(side === 'L' ? 'left' : 'right') + overlaySVG());
      wrap.classList.toggle('active', state.panel === side);
    });
    placeCross(); renderLens();
  }
  function renderHUD(msg) {
    var sc = scene();
    $('sceneName').innerHTML = '<b>Scene ' + (state.scene + 1) + ' · ' + sc.name + '</b> — ' + sc.sub;
    $('leftNum').textContent = left();
    $('dots').textContent = sc.diffs.map(function (d) {
      return state.found[d.id] ? '●' : '○';
    }).join('');
    $('score').textContent = state.score;
    var t = Math.max(0, state.timeLeft);
    $('time').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    $('timeStat').classList.toggle('warn', t <= 30 && state.playing);
    $('combo').textContent = '×' + (1 + Math.min(state.combo, 6) * 0.5);
    $('hintsLeft').textContent = state.hints;
    $('hintBtn').disabled = state.hints <= 0 || !state.playing;
    $('lensBtn').classList.toggle('on', state.lens);
    $('soundBtn').textContent = state.sound ? '🔊' : '🔇';
    if (msg) $('msg').textContent = msg;
    document.querySelectorAll('#tabs button').forEach(function (b, i) {
      b.classList.toggle('on', i === state.scene);
      b.disabled = i >= state.unlocked && !shot;
    });
  }
  function placeCross() {
    ['L', 'R'].forEach(function (side) {
      var c = $('cross' + side), wrap = $('wrap' + side);
      var show = state.panel === side && (state.crossShown || shot);
      c.style.display = show ? 'block' : 'none';
      c.style.left = (state.cross.x / 600 * wrap.clientWidth) + 'px';
      c.style.top = (state.cross.y / 620 * wrap.clientHeight) + 'px';
    });
  }
  function renderLens() {
    var lens = $('lens');
    if (!state.lens) { lens.style.display = 'none'; return; }
    var wrap = $('wrap' + state.panel), stage = $('stage');
    var wr = wrap.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var scale = sr.width / 1280;
    var px = state.cross.x / 600 * wrap.clientWidth;
    var py = state.cross.y / 620 * wrap.clientHeight;
    lens.style.display = 'block';
    lens.style.left = ((wr.left - sr.left) / scale + px - 98) + 'px';
    lens.style.top = ((wr.top - sr.top) / scale + py - 98) + 'px';
    var zoom = 2.1, w = wrap.clientWidth * zoom, h = wrap.clientHeight * zoom;
    lens.innerHTML = '<svg viewBox="0 0 600 620" preserveAspectRatio="none" width="' + w +
      '" height="' + h + '" style="left:' + (98 - px * zoom) + 'px;top:' + (98 - py * zoom) + 'px">' +
      window.RKT.drawScene(scene(), state.panel === 'L' ? 'left' : 'right', 'lens') + '</svg>';
  }

  function startScene(idx, keepScore) {
    state.scene = idx; state.found = {}; state.combo = 0; state.misses = 0;
    state.hintsUsed = 0; state.hints = scene().hints; state.timeLeft = scene().time;
    state.playing = true; state.over = false; state.hintId = null;
    if (!keepScore) { state.score = 0; state.totalScore = 0; state.sceneStart = {}; }
    // Anti-farming: re-entering a scene (restart R or tab) restores the
    // score held when that scene was first entered, so its points cannot
    // be harvested twice.
    if (state.sceneStart[idx] != null) state.score = state.sceneStart[idx];
    else state.sceneStart[idx] = state.score;
    $('banner').style.display = 'none';
    clearInterval(timer);
    if (!shot) timer = setInterval(tick, 1000);
    renderPanels();
    renderHUD('Find ' + scene().diffs.length + ' differences — click either picture!');
  }
  function tick() {
    if (!state.playing) return;
    state.timeLeft--;
    if (state.timeLeft <= 0) { state.timeLeft = 0; endScene(false); }
    renderHUD();
  }
  function guess(x, y, side) {
    if (!state.playing || state.over) return;
    state.panel = side; state.cross = { x: x, y: y };
    // Clicking a difference already found is neutral: no miss penalty,
    // no combo reset, no score/time change.
    var already = scene().diffs.some(function (d) {
      return state.found[d.id] && Math.hypot(d.x - x, d.y - y) <= d.r;
    });
    if (already) { renderPanels(); renderHUD('Already found — keep looking!'); return; }
    var hit = null, best = 1e9;
    scene().diffs.forEach(function (d) {
      if (state.found[d.id]) return;
      var dist = Math.hypot(d.x - x, d.y - y);
      if (dist <= d.r && dist < best) { best = dist; hit = d; }
    });
    if (hit) {
      state.found[hit.id] = true; state.combo++;
      if (state.hintId === hit.id) state.hintId = null;
      var pts = Math.round(100 * (1 + Math.min(state.combo - 1, 6) * 0.5));
      state.score += pts; sndFound();
      renderPanels();
      if (left() === 0) { renderHUD(); endScene(true); }
      else renderHUD('✓ ' + hit.label + '  +' + pts);
    } else {
      state.combo = 0; state.misses++; state.timeLeft = Math.max(0, state.timeLeft - 5);
      sndMiss();
      var wrap = $('wrap' + side);
      wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
      var xEl = document.createElement('div');
      xEl.className = 'missX'; xEl.textContent = '✕';
      xEl.style.left = (x / 600 * wrap.clientWidth) + 'px';
      xEl.style.top = (y / 620 * wrap.clientHeight) + 'px';
      wrap.appendChild(xEl); setTimeout(function () { xEl.remove(); }, 750);
      renderPanels(); renderHUD('✕ Not there — 5 seconds gone. Combo reset.');
      if (state.timeLeft <= 0) endScene(false);
    }
  }
  function useHint() {
    if (!state.playing || state.hints <= 0) return;
    var rest = scene().diffs.filter(function (d) { return !state.found[d.id]; });
    if (!rest.length) return;
    state.hints--; state.hintsUsed++;
    state.hintId = rest[Math.floor(Math.random() * rest.length)].id;
    state.timeLeft = Math.max(0, state.timeLeft - 10);
    beep(1568, .2, 'sine', .08);
    renderPanels(); renderHUD('💡 A golden ring marks the neighbourhood… (−10s)');
    setTimeout(function () {
      if (state.hintId) { state.hintId = null; renderPanels(); }
    }, 6000);
    if (state.timeLeft <= 0) endScene(false);
  }
  function stars() {
    var bad = state.misses + state.hintsUsed * 2;
    return bad <= 2 ? '★★★' : bad <= 6 ? '★★☆' : '★☆☆';
  }
  function endScene(won) {
    state.playing = false; state.over = true; clearInterval(timer);
    var bonus = won ? state.timeLeft * 5 : 0;
    if (won) { state.score += bonus; state.totalScore = state.score; sndWin(); }
    state.unlocked = Math.max(state.unlocked, Math.min(3, state.scene + 2));
    var last = state.scene === SCENES.length - 1;
    var b = $('banner');
    b.innerHTML = won
      ? '<div class="stars">' + stars() + '</div><h2>' +
        (last ? 'Glasshouse Master!' : scene().name + ' cleared!') + '</h2><p>' +
        scene().diffs.length + ' differences found · time bonus +' + bonus +
        '<br>Score <b>' + state.score + '</b>' +
        (last ? ' — all 30 differences across the tropical glasshouse.' : '') + '</p>' +
        '<button id="nextBtn">' + (last ? '↻ Play again' : 'Next scene →') + '</button>'
      : '<h2>⏰ The light faded…</h2><p>' + left() + ' difference' + (left() === 1 ? '' : 's') +
        ' still hiding in ' + scene().name + '.<br>Score <b>' + state.score + '</b></p>' +
        '<button id="nextBtn">↻ Try again</button>';
    b.style.display = 'block';
    renderHUD(won ? 'Scene cleared!' : 'Time up!');
    $('nextBtn').addEventListener('click', function () {
      if (won && !last) startScene(state.scene + 1, true);
      else if (won && last) { state.unlocked = 3; startScene(0, false); }
      else startScene(state.scene, state.scene > 0);
    });
    $('nextBtn').focus();
  }

  // input
  ['L', 'R'].forEach(function (side) {
    var wrap = $('wrap' + side);
    wrap.addEventListener('click', function (ev) {
      var r = wrap.getBoundingClientRect();
      guess((ev.clientX - r.left) / r.width * 600, (ev.clientY - r.top) / r.height * 620, side);
    });
    wrap.addEventListener('mousemove', function (ev) {
      if (!state.lens) return;
      var r = wrap.getBoundingClientRect();
      state.panel = side;
      state.cross = { x: (ev.clientX - r.left) / r.width * 600, y: (ev.clientY - r.top) / r.height * 620 };
      renderPanels();
    });
  });
  document.addEventListener('keydown', function (ev) {
    var step = ev.shiftKey ? 48 : 18, k = ev.key;
    if (k === 'Tab') { ev.preventDefault(); state.panel = state.panel === 'L' ? 'R' : 'L'; state.crossShown = true; }
    else if (k.startsWith('Arrow') || 'wasdWASD'.includes(k)) {
      ev.preventDefault(); state.crossShown = true;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') state.cross.x -= step;
      if (k === 'ArrowRight' || k === 'd' || k === 'D') state.cross.x += step;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') state.cross.y -= step;
      if (k === 'ArrowDown' || k === 's' || k === 'S') state.cross.y += step;
      state.cross.x = Math.max(0, Math.min(600, state.cross.x));
      state.cross.y = Math.max(0, Math.min(620, state.cross.y));
    }
    else if (k === 'Enter' || k === ' ') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON' && state.over) return;
      ev.preventDefault(); state.crossShown = true;
      guess(state.cross.x, state.cross.y, state.panel); return;
    }
    else if (k === 'h' || k === 'H') { useHint(); return; }
    else if (k === 'l' || k === 'L') { state.lens = !state.lens; }
    else if (k === 'r' || k === 'R') { startScene(state.scene, state.scene > 0); return; }
    else return;
    renderPanels(); renderHUD();
  });
  $('hintBtn').addEventListener('click', useHint);
  $('lensBtn').addEventListener('click', function () { state.lens = !state.lens; renderPanels(); renderHUD(); });
  $('soundBtn').addEventListener('click', function () { state.sound = !state.sound; renderHUD(); });
  SCENES.forEach(function (sc, i) {
    var b = document.createElement('button');
    b.textContent = (i + 1) + ' ' + sc.name.split(' ')[0] + ' · ' + sc.diffs.length;
    b.addEventListener('click', function () { startScene(i, i > 0); });
    $('tabs').appendChild(b);
  });

  function fit() {
    var s = Math.min(innerWidth / 1280, innerHeight / 800);
    $('fit').style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  addEventListener('resize', function () { fit(); renderPanels(); });
  fit();

  // Screenshot staging: legal engine states, frozen timer.
  function stage() {
    state.unlocked = 3;
    if (shot === 'cover') {
      startScene(0); state.score = 1250; state.combo = 4; state.timeLeft = 132;
      ['butterfly', 'orchid', 'clock', 'cat'].forEach(function (id) { state.found[id] = true; });
      state.cross = { x: 512, y: 222 }; state.panel = 'R'; state.crossShown = true;
      renderPanels(); renderHUD('4 found, 4 still hiding…');
    } else if (shot === 'hint') {
      startScene(1); state.score = 2400; state.combo = 3; state.timeLeft = 164; state.hints = 2;
      ['bird', 'basket', 'awning'].forEach(function (id) { state.found[id] = true; });
      state.hintId = 'shelfpot'; state.lens = true;
      state.cross = { x: 128, y: 330 }; state.panel = 'L'; state.crossShown = true;
      renderPanels(); renderHUD('💡 Hint ring + dew lens…');
    } else if (shot === 'sunset') {
      startScene(2); state.score = 3900; state.combo = 5; state.timeLeft = 188;
      ['butterfly', 'clock', 'lantern', 'cat', 'bird'].forEach(function (id) { state.found[id] = true; });
      state.cross = { x: 128, y: 330 }; state.panel = 'L'; state.crossShown = true;
      renderPanels(); renderHUD('Golden hour — 7 still hiding.');
    } else if (shot === 'done') {
      startScene(2); state.score = 5200; state.combo = 8; state.timeLeft = 96;
      scene().diffs.forEach(function (d) { state.found[d.id] = true; });
      renderPanels(); endScene(true);
    } else {
      startScene(0);
    }
  }
  stage();
  window.__rkt = { state: state, guess: guess, startScene: startScene, useHint: useHint };
})();
