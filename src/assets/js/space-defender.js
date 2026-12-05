// Space Defender: a small shoot-'em-up in the spirit of classic arcade games.
// Controls: arrow keys (or A/D) to move, Space to fire, P to pause, M for sound. On touch screens use the
// on-screen buttons, or drag on the playfield to move. Everything runs in the browser; nothing is uploaded.
(function () {
  var canvas = document.getElementById('sd-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = 480, H = 640;

  // ---- pixel sprites (X = filled) --------------------------------------------------------
  var SPRITES = {
    squid: [[
      '...XX...', '..XXXX..', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', '..X..X..', '.X.XX.X.', 'X.X..X.X'], [
      '...XX...', '..XXXX..', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', '.X.XX.X.', 'X..XX..X', '.X....X.']],
    crab: [[
      '..X.....X..', '...X...X...', '..XXXXXXX..', '.XX.XXX.XX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...'], [
      '..X.....X..', 'X..X...X..X', 'X.XXXXXXX.X', 'XXX.XXX.XXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..X.....X..', '.X.......X.']],
    octo: [[
      '....XXXX....', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', 'XXX..XX..XXX', 'XXXXXXXXXXXX', '...XX..XX...', '..XX.XX.XX..', 'XX........XX'], [
      '....XXXX....', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', 'XXX..XX..XXX', 'XXXXXXXXXXXX', '..XXX..XXX..', '.XX..XX..XX.', '..XX....XX..']],
    ship: [[
      '......X......', '.....XXX.....', '.....XXX.....', '.XXXXXXXXXXX.', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX']],
    ufo: [[
      '.....XXXXXX.....', '...XXXXXXXXXX...', '..XXXXXXXXXXXX..', '.XX.XX.XX.XX.XX.', 'XXXXXXXXXXXXXXXX', '..XXX..XX..XXX..', '...X........X...']]
  };
  var PX = 2; // screen pixels per sprite pixel
  function spriteSize(s) { return { w: s[0][0].length * PX, h: s[0].length * PX }; }
  function drawSprite(s, frame, x, y, color) {
    var rows = s[frame % s.length];
    ctx.fillStyle = color;
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) if (rows[r].charAt(c) === 'X') ctx.fillRect(Math.round(x + c * PX), Math.round(y + r * PX), PX, PX);
  }
  var TYPES = [
    { sprite: SPRITES.squid, color: '#c084fc', pts: 30 },
    { sprite: SPRITES.crab, color: '#38bdf8', pts: 20 },
    { sprite: SPRITES.octo, color: '#4ade80', pts: 10 }];
  var ROW_TYPES = [0, 1, 1, 2, 2];
  var COLS = 10, CELL_W = 32, CELL_H = 26;
  var SHIP = spriteSize(SPRITES.ship), UFO = spriteSize(SPRITES.ufo);

  // ---- state -----------------------------------------------------------------------------
  var state = 'ready'; // ready | playing | paused | over
  var keys = { left: false, right: false, fire: false };
  var touch = { left: false, right: false, fire: false };
  var autoFire = false, soundOn = false, dragX = null;
  var hi = 0;
  try { var sv = window.Fin && Fin.store.get('game.space-defender.hi'); hi = (sv && sv.hi) || 0; } catch (e) { hi = 0; }
  var g; // current game

  function newGame() {
    g = { score: 0, lives: 3, level: 1, nextLife: 1500, t: 0, ship: { x: W / 2, cd: 0, dead: 0, inv: 0 }, bullets: [], ebullets: [], parts: [], pops: [], ufo: null, ufoTimer: 12 + Math.random() * 8, banner: 0, beat: 0 };
    setupLevel();
  }
  function setupLevel() {
    g.fx = 24; g.fy = 84 + Math.min(g.level - 1, 5) * 10; g.dir = 1; g.frame = 0; g.moveT = 0; g.shootT = 1;
    g.aliens = [];
    for (var r = 0; r < ROW_TYPES.length; r++) for (var c = 0; c < COLS; c++) g.aliens.push({ r: r, c: c, type: ROW_TYPES[r], alive: true });
    g.total = g.aliens.length;
    g.bullets = []; g.ebullets = []; g.banner = 1.6;
    makeShields();
  }
  function makeShields() {
    var mask = ['..XXXXXXXXXXXX..', '.XXXXXXXXXXXXXX.', 'XXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXX', 'XXXXX......XXXXX', 'XXXX........XXXX'];
    g.shields = [];
    var cell = 4, bw = mask[0].length * cell, gap = (W - 4 * bw) / 5;
    for (var i = 0; i < 4; i++) {
      var s = { x: gap + i * (bw + gap), y: 498, cell: cell, rows: mask.length, cols: mask[0].length, on: [] };
      for (var r = 0; r < mask.length; r++) { s.on[r] = []; for (var c = 0; c < mask[0].length; c++) s.on[r][c] = mask[r].charAt(c) === 'X'; }
      g.shields.push(s);
    }
  }
  var stars = [];
  for (var si = 0; si < 70; si++) stars.push({ x: Math.random() * W, y: Math.random() * H, s: 0.4 + Math.random() * 1.2, p: Math.random() * 6 });

  // ---- sound -----------------------------------------------------------------------------
  var ac = null;
  function beep(freq, dur, type, vol, slide) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime;
      o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
      gn.gain.setValueAtTime(vol || 0.05, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* audio unavailable */ }
  }

  // ---- helpers ---------------------------------------------------------------------------
  function hit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function alienBox(a) {
    var sz = spriteSize(TYPES[a.type].sprite);
    return { x: g.fx + a.c * CELL_W + (CELL_W - sz.w) / 2, y: g.fy + a.r * CELL_H, w: sz.w, h: sz.h };
  }
  function burst(x, y, color, n) { for (var i = 0; i < n; i++) { var an = Math.random() * 6.283, sp = 40 + Math.random() * 120; g.parts.push({ x: x, y: y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 0.5 + Math.random() * 0.4, color: color }); } }
  function addScore(n) {
    g.score += n;
    if (g.score >= g.nextLife && g.lives < 5) { g.lives++; g.nextLife += 1500; beep(880, 0.25, 'triangle', 0.06, 1760); }
    if (g.score > hi) { hi = g.score; }
  }
  function saveHi() { try { if (window.Fin) Fin.store.set('game.space-defender.hi', { hi: hi }); } catch (e) { /* ignore */ } }
  function eraseShield(x, y, w, h) {
    var any = false;
    g.shields.forEach(function (s) {
      for (var r = 0; r < s.rows; r++) for (var c = 0; c < s.cols; c++) {
        if (!s.on[r][c]) continue;
        var cx = s.x + c * s.cell, cy = s.y + r * s.cell;
        if (cx < x + w && cx + s.cell > x && cy < y + h && cy + s.cell > y) { s.on[r][c] = false; any = true; }
      }
    });
    return any;
  }
  function shieldHit(x, y, w, h) {
    for (var i = 0; i < g.shields.length; i++) {
      var s = g.shields[i];
      for (var r = 0; r < s.rows; r++) for (var c = 0; c < s.cols; c++) {
        if (!s.on[r][c]) continue;
        var cx = s.x + c * s.cell, cy = s.y + r * s.cell;
        if (cx < x + w && cx + s.cell > x && cy < y + h && cy + s.cell > y) return true;
      }
    }
    return false;
  }

  // ---- update ----------------------------------------------------------------------------
  function alive() { return g.aliens.filter(function (a) { return a.alive; }); }

  function fire() {
    var sh = g.ship;
    if (sh.cd > 0 || sh.dead > 0 || g.bullets.length >= 3) return;
    g.bullets.push({ x: sh.x - 1, y: H - 64 - 8, w: 3, h: 10 });
    sh.cd = 0.32; beep(880, 0.09, 'square', 0.04, 220);
  }

  function update(dt) {
    g.t += dt;
    var sh = g.ship;
    sh.cd = Math.max(0, sh.cd - dt); sh.inv = Math.max(0, sh.inv - dt);
    // particles and score pops always animate
    g.parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    g.parts = g.parts.filter(function (p) { return p.life > 0; });
    g.pops.forEach(function (p) { p.life -= dt; p.y -= 14 * dt; });
    g.pops = g.pops.filter(function (p) { return p.life > 0; });

    // player
    if (sh.dead > 0) { sh.dead -= dt; if (sh.dead <= 0) { if (g.lives <= 0) { gameOver(); return; } sh.x = W / 2; sh.inv = 1.8; } }
    else {
      var dir = (keys.left || touch.left ? -1 : 0) + (keys.right || touch.right ? 1 : 0);
      sh.x += dir * 270 * dt;
      if (dragX != null) { var dx = dragX - sh.x; sh.x += Math.max(-420 * dt, Math.min(420 * dt, dx)); }
      sh.x = Math.max(SHIP.w / 2 + 6, Math.min(W - SHIP.w / 2 - 6, sh.x));
      if (keys.fire || touch.fire || autoFire) fire();
    }

    // the aliens hold still for a moment at the start of each wave
    if (g.banner > 0) { g.banner -= dt; return; }

    // player bullets
    g.bullets.forEach(function (b) { b.y -= 560 * dt; });
    g.bullets.forEach(function (b) {
      if (b.dead) return;
      if (b.y + b.h < 0) { b.dead = true; return; }
      if (shieldHit(b.x, b.y, b.w, b.h)) { eraseShield(b.x - 4, b.y - 4, b.w + 8, b.h + 6); b.dead = true; return; }
      for (var i = 0; i < g.aliens.length; i++) {
        var a = g.aliens[i]; if (!a.alive) continue;
        var box = alienBox(a);
        if (hit(b, box)) {
          a.alive = false; b.dead = true; addScore(TYPES[a.type].pts);
          burst(box.x + box.w / 2, box.y + box.h / 2, TYPES[a.type].color, 12); beep(160, 0.18, 'sawtooth', 0.05, 50);
          return;
        }
      }
      if (g.ufo && hit(b, { x: g.ufo.x, y: g.ufo.y, w: UFO.w, h: UFO.h })) {
        var pts = g.ufo.pts; addScore(pts); g.pops.push({ x: g.ufo.x + UFO.w / 2, y: g.ufo.y, text: String(pts), life: 1.1 });
        burst(g.ufo.x + UFO.w / 2, g.ufo.y + UFO.h / 2, '#f87171', 18); g.ufo = null; b.dead = true; beep(300, 0.3, 'sawtooth', 0.05, 900);
      }
    });
    g.bullets = g.bullets.filter(function (b) { return !b.dead; });

    // UFO
    g.ufoTimer -= dt;
    if (!g.ufo && g.ufoTimer <= 0) { var d = Math.random() < 0.5 ? 1 : -1; g.ufo = { x: d > 0 ? -UFO.w : W, y: 50, v: d * 95, pts: [50, 100, 150, 300][Math.floor(Math.random() * 4)] }; g.ufoTimer = 15 + Math.random() * 10; }
    if (g.ufo) { g.ufo.x += g.ufo.v * dt; if (g.ufo.x < -UFO.w - 4 || g.ufo.x > W + 4) g.ufo = null; }

    // alien formation
    var live = alive();
    if (!live.length) { g.level++; setupLevel(); return; }
    g.moveT += dt;
    var interval = Math.max(0.035, 0.04 + 0.5 * (live.length / g.total)) * Math.pow(0.92, g.level - 1);
    while (g.moveT >= interval) {
      g.moveT -= interval;
      var minL = 1e9, maxR = -1e9;
      live.forEach(function (a) { var bx = alienBox(a); minL = Math.min(minL, bx.x); maxR = Math.max(maxR, bx.x + bx.w); });
      if ((g.dir > 0 && maxR + 8 > W - 12) || (g.dir < 0 && minL - 8 < 12)) { g.fy += 14; g.dir = -g.dir; } else g.fx += g.dir * 8;
      g.frame ^= 1; g.beat = (g.beat + 1) % 4; beep([110, 98, 87, 82][g.beat], 0.07, 'square', 0.035);
    }
    // aliens reaching the defenders ends the game
    for (var k = 0; k < live.length; k++) {
      var ab = alienBox(live[k]);
      if (ab.y + ab.h >= H - 64 - 4) { g.lives = 0; explodeShip(); sh.dead = 0.9; return; }
      eraseShield(ab.x, ab.y, ab.w, ab.h);
    }

    // alien fire
    g.shootT -= dt;
    var maxE = Math.min(6, 2 + g.level);
    if (g.shootT <= 0 && g.ebullets.length < maxE) {
      g.shootT = Math.max(0.4, 1.3 - 0.1 * (g.level - 1)) * (0.6 + Math.random() * 0.8);
      var cols = {}; live.forEach(function (a) { if (!cols[a.c] || a.r > cols[a.c].r) cols[a.c] = a; });
      var keysC = Object.keys(cols), shooter = cols[keysC[Math.floor(Math.random() * keysC.length)]], sb = alienBox(shooter);
      g.ebullets.push({ x: sb.x + sb.w / 2 - 1.5, y: sb.y + sb.h, w: 3, h: 10, v: 170 + 12 * g.level });
    }
    g.ebullets.forEach(function (b) {
      b.y += b.v * dt;
      if (b.y > H) { b.dead = true; return; }
      if (shieldHit(b.x, b.y, b.w, b.h)) { eraseShield(b.x - 4, b.y - 2, b.w + 8, b.h + 8); b.dead = true; return; }
      if (sh.dead <= 0 && sh.inv <= 0 && hit(b, { x: sh.x - SHIP.w / 2, y: H - 64, w: SHIP.w, h: SHIP.h })) { b.dead = true; g.lives--; explodeShip(); sh.dead = 1.3; }
    });
    // player bullets cancel alien bullets
    g.bullets.forEach(function (pb) { g.ebullets.forEach(function (eb) { if (!pb.dead && !eb.dead && hit(pb, eb)) { pb.dead = true; eb.dead = true; burst(eb.x, eb.y, '#fde047', 5); } }); });
    g.bullets = g.bullets.filter(function (b) { return !b.dead; });
    g.ebullets = g.ebullets.filter(function (b) { return !b.dead; });
  }
  function explodeShip() { burst(g.ship.x, H - 56, '#fb923c', 26); beep(120, 0.5, 'sawtooth', 0.07, 40); }
  function gameOver() { state = 'over'; saveHi(); beep(200, 0.6, 'triangle', 0.06, 60); setPauseLabel(); offerEntry(); }

  // ----- leaderboard (top 10, kept in this browser) -----
  var BOARD_KEY = 'game.space-defender.board', BOARD_MAX = 10;
  var board = [];
  try { var bv = window.Fin && Fin.store.get(BOARD_KEY); if (bv && Array.isArray(bv.list)) board = bv.list.filter(function (r) { return r && typeof r.s === 'number'; }).slice(0, BOARD_MAX); } catch (e) { board = []; }
  if (board.length && board[0].s > hi) hi = board[0].s;
  var lastName = '';
  try { var nv = window.Fin && Fin.store.get('game.space-defender.name'); lastName = (nv && nv.n) || ''; } catch (e) { lastName = ''; }
  var boardEl = document.getElementById('sd-board'), entryForm = document.getElementById('sd-entry'),
      nameInput = document.getElementById('sd-name'), clearBtn = document.getElementById('sd-clear'), pending = null;
  function saveBoard() { try { if (window.Fin) Fin.store.set(BOARD_KEY, { list: board }); } catch (e) { /* ignore */ } }
  function qualifies(score) { return score > 0 && (board.length < BOARD_MAX || score > board[board.length - 1].s); }
  function renderBoard(highlight) {
    if (!boardEl) return;
    while (boardEl.firstChild) boardEl.removeChild(boardEl.firstChild);
    if (!board.length) { var li0 = document.createElement('li'); li0.className = 'sd-empty'; li0.textContent = 'No scores yet. Be the first!'; boardEl.appendChild(li0); }
    board.forEach(function (r, i) {
      var li = document.createElement('li'); if (r === highlight) li.className = 'sd-new';
      var nm = document.createElement('span'); nm.className = 'sd-name'; nm.textContent = r.n || 'Anonymous';
      var sc = document.createElement('span'); sc.className = 'sd-score'; sc.textContent = String(r.s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      var meta = document.createElement('span'); meta.className = 'sd-meta'; meta.textContent = 'Level ' + (r.l || 1) + (r.d ? ' \u00b7 ' + r.d : '');
      li.appendChild(nm); li.appendChild(sc); li.appendChild(meta); boardEl.appendChild(li);
    });
    if (clearBtn) clearBtn.hidden = !board.length;
  }
  function offerEntry() {
    if (!entryForm || !qualifies(g.score)) return;
    pending = { s: g.score, l: g.level };
    entryForm.hidden = false;
    var rank = 1; board.forEach(function (r) { if (r.s >= g.score) rank++; });
    var msg = document.getElementById('sd-entry-msg'); if (msg) msg.textContent = 'You scored ' + g.score + ' and made the leaderboard at #' + rank + '. Enter your name:';
    nameInput.value = lastName; try { nameInput.focus({ preventScroll: false }); nameInput.select(); } catch (e) { /* ignore */ }
  }
  function closeEntry() { pending = null; if (entryForm) entryForm.hidden = true; }
  if (entryForm) entryForm.addEventListener('submit', function (e) {
    e.preventDefault(); if (!pending) return;
    var name = (nameInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 12) || 'Anonymous';
    var d = new Date(), rec = { n: name, s: pending.s, l: pending.l, d: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) };
    board.push(rec); board.sort(function (a, b) { return b.s - a.s; }); board = board.slice(0, BOARD_MAX);
    lastName = name === 'Anonymous' ? lastName : name;
    try { if (window.Fin) Fin.store.set('game.space-defender.name', { n: lastName }); } catch (x) { /* ignore */ }
    saveBoard(); closeEntry(); renderBoard(rec);
    var skip = document.getElementById('sd-pause'); if (skip) skip.focus();
  });
  var skipBtn = document.getElementById('sd-skip'); if (skipBtn) skipBtn.addEventListener('click', function () { closeEntry(); });
  if (clearBtn) clearBtn.addEventListener('click', function () { if (window.confirm('Clear all saved scores on this device?')) { board = []; saveBoard(); renderBoard(); } });
  renderBoard();

  // ---- drawing ---------------------------------------------------------------------------
  function text(str, x, y, size, color, align) { ctx.font = 'bold ' + size + 'px ui-monospace, Menlo, Consolas, monospace'; ctx.fillStyle = color || '#e5e7eb'; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y); }
  function draw() {
    ctx.fillStyle = '#05060f'; ctx.fillRect(0, 0, W, H);
    var tt = (g ? g.t : 0) + performance.now() / 1000;
    stars.forEach(function (s) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(tt * s.s + s.p); ctx.fillStyle = '#c7d2fe'; ctx.fillRect(s.x, s.y, s.s > 1 ? 2 : 1, s.s > 1 ? 2 : 1); });
    ctx.globalAlpha = 1;
    if (!g) return;
    // HUD
    text('SCORE ' + String(g.score).padStart(5, '0'), 14, 26, 15, '#e5e7eb');
    text('HI ' + String(hi).padStart(5, '0'), W / 2, 26, 15, '#fde047', 'center');
    text('LV ' + g.level, W - 14, 26, 15, '#e5e7eb', 'right');
    for (var i = 0; i < g.lives; i++) drawSprite(SPRITES.ship, 0, 14 + i * (SHIP.w + 6), 34, '#4ade80');
    // ground line
    ctx.fillStyle = '#4ade80'; ctx.fillRect(0, H - 40, W, 2);
    // shields
    ctx.fillStyle = '#22c55e';
    g.shields.forEach(function (s) { for (var r = 0; r < s.rows; r++) for (var c = 0; c < s.cols; c++) if (s.on[r][c]) ctx.fillRect(s.x + c * s.cell, s.y + r * s.cell, s.cell, s.cell); });
    // aliens
    g.aliens.forEach(function (a) { if (!a.alive) return; var b = alienBox(a), t = TYPES[a.type]; drawSprite(t.sprite, g.frame, b.x, b.y, t.color); });
    if (g.ufo) drawSprite(SPRITES.ufo, 0, g.ufo.x, g.ufo.y, '#f87171');
    // ship
    var sh = g.ship;
    if (sh.dead <= 0 && (sh.inv <= 0 || Math.floor(g.t * 12) % 2 === 0)) drawSprite(SPRITES.ship, 0, sh.x - SHIP.w / 2, H - 64, '#4ade80');
    // bullets
    ctx.fillStyle = '#f8fafc'; g.bullets.forEach(function (b) { ctx.fillRect(b.x, b.y, b.w, b.h); });
    ctx.fillStyle = '#fde047'; g.ebullets.forEach(function (b) { ctx.fillRect(b.x, b.y, b.w, b.h); });
    g.parts.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.life * 1.6); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 3, 3); });
    ctx.globalAlpha = 1;
    g.pops.forEach(function (p) { text(p.text, p.x, p.y, 14, '#fca5a5', 'center'); });
    if (g.banner > 0 && state === 'playing') text('LEVEL ' + g.level, W / 2, H / 2, 30, '#a5b4fc', 'center');
    // overlays
    if (state === 'ready') overlay('SPACE DEFENDER', ['Press SPACE or tap to start', '', '← →  move     SPACE  fire', 'P pause   M sound']);
    if (state === 'paused') overlay('PAUSED', ['Press P or tap to resume']);
    if (state === 'over') overlay('GAME OVER', ['Score ' + g.score + (g.score >= hi && g.score > 0 ? '  (new high score!)' : ''), '', 'Press SPACE or tap to play again']);
  }
  function overlay(title, lines) {
    ctx.fillStyle = 'rgba(5,6,15,0.72)'; ctx.fillRect(0, 0, W, H);
    text(title, W / 2, H / 2 - 70, 34, '#a5b4fc', 'center');
    lines.forEach(function (l, i) { text(l, W / 2, H / 2 - 20 + i * 26, 15, '#e5e7eb', 'center'); });
  }

  // ---- loop & sizing ---------------------------------------------------------------------
  var last = 0;
  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    if (state === 'playing') update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  function resize() {
    var w = canvas.clientWidth || W, dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(w * (H / W) * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }
  window.addEventListener('resize', resize);

  // ---- controls --------------------------------------------------------------------------
  var pauseBtn = document.getElementById('sd-pause'), soundBtn = document.getElementById('sd-sound'), autoBox = document.getElementById('sd-auto');
  function setPauseLabel() { if (pauseBtn) pauseBtn.textContent = state === 'paused' ? '▶ Resume' : state === 'playing' ? '⏸ Pause' : state === 'over' ? '↻ Play again' : '▶ Start'; }
  function start() { closeEntry(); newGame(); state = 'playing'; setPauseLabel(); beep(660, 0.12, 'square', 0.05, 990); }
  function togglePause() {
    if (state === 'playing') { state = 'paused'; saveHi(); } else if (state === 'paused') state = 'playing'; else start();
    setPauseLabel();
  }
  function primary() { if (state === 'ready' || state === 'over') start(); else if (state === 'paused') togglePause(); }

  var KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'fire' };
  window.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'sd-name') return;
    if (/INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || '') && e.code !== 'Space') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = KEYMAP[e.code];
    if (k) { keys[k] = true; if (e.code === 'Space' || e.code.indexOf('Arrow') === 0) e.preventDefault(); if (k === 'fire') primary(); }
    else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
    else if (e.code === 'KeyP' || e.code === 'Escape') { if (state === 'playing' || state === 'paused') togglePause(); }
    else if (e.code === 'KeyM') toggleSound();
    else if (e.code === 'Enter' && (state === 'ready' || state === 'over')) start();
  });
  window.addEventListener('keyup', function (e) { var k = KEYMAP[e.code]; if (k) { keys[k] = false; if (e.code === 'Space') e.preventDefault(); } });
  window.addEventListener('blur', function () { keys.left = keys.right = keys.fire = false; touch.left = touch.right = touch.fire = false; if (state === 'playing') togglePause(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && state === 'playing') togglePause(); });

  // on-screen buttons (multi-touch safe)
  Array.prototype.forEach.call(document.querySelectorAll('[data-sd]'), function (b) {
    var which = b.getAttribute('data-sd');
    function on(e) { e.preventDefault(); touch[which] = true; b.classList.add('active'); if (which === 'fire') primary(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
    function off(e) { e.preventDefault(); touch[which] = false; b.classList.remove('active'); }
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  // drag on the playfield to steer; tap to start/resume
  function canvasX(e) { var r = canvas.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * W; }
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault(); primary();
    if (state === 'playing') { dragX = canvasX(e); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
  });
  canvas.addEventListener('pointermove', function (e) { if (dragX != null) dragX = canvasX(e); });
  function endDrag() { dragX = null; }
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag); canvas.addEventListener('lostpointercapture', endDrag);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function toggleSound() { soundOn = !soundOn; if (soundBtn) soundBtn.textContent = soundOn ? '🔊 Sound on' : '🔇 Sound off'; if (soundOn) beep(660, 0.1, 'square', 0.05); }
  if (soundBtn) soundBtn.addEventListener('click', toggleSound);
  if (pauseBtn) pauseBtn.addEventListener('click', function () { togglePause(); pauseBtn.blur(); });
  if (autoBox) { autoFire = autoBox.checked = window.matchMedia && window.matchMedia('(pointer: coarse)').matches; autoBox.addEventListener('change', function () { autoFire = autoBox.checked; }); }

  newGame(); state = 'ready'; setPauseLabel();
  resize(); requestAnimationFrame(frame);
  // test/debug hook
  window.__sd = { get: function () { return { state: state, g: g, hi: hi }; }, keys: keys };
})();
