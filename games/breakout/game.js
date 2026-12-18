(() => {
'use strict';
const W = 480, H = 640, $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d'), wrap = $('wrap'), ov = $('ov');
cv.width = W; cv.height = H;
const fit = () => PixelPlay.fit(cv, wrap, W / H);
addEventListener('resize', fit); fit();
PixelPlay.blockKeys();

const P = { w: 96, h: 12, y: H - 36, x: W / 2 - 48 };
let ball, bricks = [], score = 0, lives = 3, level = 1, state = 'menu', keys = {}, last = 0, msgT = 0, best = PixelPlay.best.get('breakout');
const hud = () => { $('score').textContent = score; $('lives').textContent = '❤'.repeat(Math.max(lives, 0)) || '–'; $('level').textContent = level; $('best').textContent = best; };
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); };

function build() {
  bricks = [];
  const rows = Math.min(4 + level, 8), cols = 8, m = 12, bw = (W - m * 2) / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    bricks.push({ x: m + c * bw + 2, y: 64 + r * 26, w: bw - 4, h: 22, hue: (r * 47 + level * 30) % 360, v: (rows - r) * 10 });
}
function resetBall() { ball = { x: P.x + P.w / 2, y: P.y - 8, dx: 0, dy: -1, r: 7, s: Math.min(330 + level * 28, 620) }; state = 'aim'; }
function newGame() { score = 0; lives = 3; level = 1; P.x = W / 2 - P.w / 2; build(); resetBall(); hud(); ov.classList.add('hide'); }
function launch() { if (state !== 'aim') return; const a = (Math.random() - .5) * .7; ball.dx = Math.sin(a); ball.dy = -Math.cos(a); state = 'play'; }
function showOv(t, p, b) { $('ovT').textContent = t; $('ovP').textContent = p; $('go').textContent = b; ov.classList.remove('hide'); }
function pause() {
  if (state === 'play' || state === 'aim') { ov._prev = state; state = 'pause'; showOv('⏸ Pausa', 'Tu partida está en pausa.', 'Continuar'); }
  else if (state === 'pause') { state = ov._prev || 'aim'; ov.classList.add('hide'); }
}
function gameOver() {
  state = 'over'; if (score > 0) PixelPlay.reportScore(score);
  showOv('💥 Sin vidas', `Puntos: ${score} · Nivel ${level}`, 'Jugar otra vez');
}

function step(d) {
  ball.x += ball.dx * d; ball.y += ball.dy * d;
  const r = ball.r;
  if (ball.x < r) { ball.x = r; ball.dx = Math.abs(ball.dx); } else if (ball.x > W - r) { ball.x = W - r; ball.dx = -Math.abs(ball.dx); }
  if (ball.y < r) { ball.y = r; ball.dy = Math.abs(ball.dy); }
  if (ball.dy > 0 && ball.y + r >= P.y && ball.y + r <= P.y + P.h + 10 && ball.x >= P.x - r && ball.x <= P.x + P.w + r) {
    const t = Math.max(-1, Math.min(1, (ball.x - P.x - P.w / 2) / (P.w / 2)));
    ball.dx = Math.sin(t * 1.1); ball.dy = -Math.cos(t * 1.1); ball.y = P.y - r;
  }
  for (let i = 0; i < bricks.length; i++) {
    const b = bricks[i], cx = Math.max(b.x, Math.min(ball.x, b.x + b.w)), cy = Math.max(b.y, Math.min(ball.y, b.y + b.h));
    const dx = ball.x - cx, dy = ball.y - cy;
    if (dx * dx + dy * dy < r * r) {
      if (Math.abs(dx) > Math.abs(dy)) ball.dx = dx > 0 ? Math.abs(ball.dx) : -Math.abs(ball.dx);
      else ball.dy = dy > 0 ? Math.abs(ball.dy) : -Math.abs(ball.dy);
      bricks.splice(i, 1); score += b.v; ball.s = Math.min(ball.s * 1.006, 640);
      if (score > best) { best = score; PixelPlay.best.set('breakout', best); }
      if (!bricks.length) { level++; score += 100; build(); resetBall(); msgT = performance.now() + 1500; }
      hud(); return;
    }
  }
  if (ball.y > H + r) { lives--; hud(); lives <= 0 ? gameOver() : resetBall(); }
}
function update(dt) {
  if (keys.l) P.x -= 540 * dt; if (keys.r) P.x += 540 * dt;
  P.x = Math.max(0, Math.min(W - P.w, P.x));
  if (state === 'aim') { ball.x = P.x + P.w / 2; ball.y = P.y - ball.r - 1; return; }
  if (state !== 'play') return;
  const dist = ball.s * dt, n = Math.max(1, Math.ceil(dist / 4)), d = dist / n;
  for (let i = 0; i < n && state === 'play'; i++) step(d);
}
function draw() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16224f'); g.addColorStop(1, '#0c1233');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  bricks.forEach(b => { ctx.fillStyle = `hsl(${b.hue},85%,60%)`; rr(b.x, b.y, b.w, b.h, 6); ctx.fillStyle = 'rgba(255,255,255,.22)'; rr(b.x + 3, b.y + 3, b.w - 6, 5, 3); });
  ctx.fillStyle = '#ffd23f'; rr(P.x, P.y, P.w, P.h, 7);
  if (ball) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  if (state === 'aim') { ctx.font = '800 18px system-ui'; ctx.fillText('Toca o pulsa Espacio para lanzar', W / 2, H / 2 + 60); }
  if (performance.now() < msgT) { ctx.font = '900 44px system-ui'; ctx.fillText('¡Nivel ' + level + '!', W / 2, H / 2); }
}
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
  if (ball) update(dt);
  draw();
}

$('go').addEventListener('click', () => state === 'pause' ? pause() : newGame());
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') keys.l = true;
  else if (k === 'arrowright' || k === 'd') keys.r = true;
  else if (k === 'p') pause();
  else if (k === ' ' || k === 'enter') { if (state === 'menu' || state === 'over') newGame(); else if (state === 'aim') launch(); else pause(); }
});
addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') keys.l = false; else if (k === 'arrowright' || k === 'd') keys.r = false;
});
const moveTo = e => { const r = cv.getBoundingClientRect(); P.x = Math.max(0, Math.min(W - P.w, (e.clientX - r.left) * W / r.width - P.w / 2)); };
cv.addEventListener('pointermove', moveTo);
cv.addEventListener('pointerdown', e => { moveTo(e); launch(); });
hud(); requestAnimationFrame(loop);
window.__breakout = { newGame, launch, step, update, get ball() { return ball; }, get bricks() { return bricks; }, get state() { return state; }, get lives() { return lives; }, get score() { return score; } };
})();
