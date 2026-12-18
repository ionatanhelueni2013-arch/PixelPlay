(() => {
'use strict';
const N = 20, S = 30, $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d'), wrap = $('wrap'), ov = $('ov');
cv.width = cv.height = N * S;
const fit = () => PixelPlay.fit(cv, wrap, 1);
addEventListener('resize', fit); fit();
PixelPlay.blockKeys();

let best = PixelPlay.best.get('snake'), snake, dir, queue, food, score, state = 'menu', acc = 0, last = 0, step = 140;
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); };
const upd = () => { $('score').textContent = score; $('best').textContent = best; };
const showOv = (t, p, b) => { $('ovT').textContent = t; $('ovP').textContent = p; $('go').textContent = b; ov.classList.remove('hide'); };

function reset() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  dir = { x: 1, y: 0 }; queue = []; score = 0; step = 140;
  placeFood(); upd();
}
function placeFood() {
  let p;
  do { p = { x: PixelPlay.rand(N), y: PixelPlay.rand(N) }; } while (snake.some(s => s.x === p.x && s.y === p.y));
  food = p;
}
function start() { reset(); state = 'play'; acc = 0; ov.classList.add('hide'); }
function pause() {
  if (state === 'play') { state = 'pause'; showOv('⏸ Pausa', 'Tu partida está en pausa.', 'Continuar'); }
  else if (state === 'pause') { state = 'play'; ov.classList.add('hide'); }
}
function turn(x, y) {
  if (state === 'menu' || state === 'over') start();
  if (state !== 'play') return;
  const l = queue.length ? queue[queue.length - 1] : dir;
  if ((l.x === -x && l.y === -y) || (l.x === x && l.y === y)) return;
  if (queue.length < 3) queue.push({ x, y });
}
function gameOver() {
  state = 'over';
  if (score > 0) PixelPlay.reportScore(score);
  showOv('💥 ¡Fin del juego!', `Puntos: ${score}${score && score >= best ? ' · ¡nuevo récord!' : ''}`, 'Jugar otra vez');
}
function tick() {
  if (queue.length) dir = queue.shift();
  const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  const eat = h.x === food.x && h.y === food.y;
  const body = eat ? snake : snake.slice(0, -1);
  if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.some(s => s.x === h.x && s.y === h.y)) return gameOver();
  snake.unshift(h);
  if (eat) {
    score++; step = Math.max(65, 140 - score * 3); placeFood();
    if (score > best) { best = score; PixelPlay.best.set('snake', best); }
    upd();
  } else snake.pop();
}
function draw() {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { ctx.fillStyle = (x + y) % 2 ? '#14214f' : '#182659'; ctx.fillRect(x * S, y * S, S, S); }
  if (!snake) return;
  ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc((food.x + .5) * S, (food.y + .55) * S, S * .36, 0, 7); ctx.fill();
  ctx.fillStyle = '#7bd88f'; rr((food.x + .5) * S - 1, food.y * S + 2, 4, 8, 2);
  snake.forEach((s, i) => {
    ctx.fillStyle = i ? `hsl(${165 - i * 3},85%,${58 - Math.min(i, 12)}%)` : '#ffd23f';
    rr(s.x * S + 2, s.y * S + 2, S - 4, S - 4, i ? 8 : 11);
  });
  const h = snake[0], ex = dir.y ? 7 : 0, ey = dir.x ? 7 : 0, fx = dir.x * 5, fy = dir.y * 5;
  ctx.fillStyle = '#10163a';
  [[-1], [1]].forEach(([k]) => { ctx.beginPath(); ctx.arc((h.x + .5) * S + fx + k * ex, (h.y + .5) * S + fy + k * ey, 3, 0, 7); ctx.fill(); });
}
function loop(t) {
  requestAnimationFrame(loop);
  if (state === 'play') { acc += t - last; while (acc >= step) { acc -= step; tick(); if (state !== 'play') break; } }
  last = t; draw();
}

$('go').addEventListener('click', () => state === 'pause' ? pause() : start());
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') turn(0, -1);
  else if (k === 'arrowdown' || k === 's') turn(0, 1);
  else if (k === 'arrowleft' || k === 'a') turn(-1, 0);
  else if (k === 'arrowright' || k === 'd') turn(1, 0);
  else if (k === 'p') pause();
  else if (k === ' ' || k === 'enter') { state === 'menu' || state === 'over' ? start() : pause(); }
});
let sx, sy;
wrap.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
wrap.addEventListener('pointerup', e => {
  if (sx == null) return;
  const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  Math.abs(dx) > Math.abs(dy) ? turn(dx > 0 ? 1 : -1, 0) : turn(0, dy > 0 ? 1 : -1);
});
reset(); upd(); requestAnimationFrame(loop);
window.__snake = { tick, get state() { return state; }, start, get score() { return score; } };
})();
