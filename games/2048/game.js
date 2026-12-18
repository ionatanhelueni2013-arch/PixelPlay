(() => {
'use strict';
const $ = id => document.getElementById(id), board = $('board'), wrap = $('wrap'), ov = $('ov');
let grid, tiles, score, uid = 0, over, won, keepGoing, reported, best = PixelPlay.best.get('2048');
const fit = () => { PixelPlay.fit(board, wrap, 1); board.style.setProperty('--bs', board.clientWidth + 'px'); };
addEventListener('resize', fit);
PixelPlay.blockKeys();
const col = v => `hsl(${(Math.log2(v) * 32 + 190) % 360} 72% ${v < 8 ? 60 : 52}%)`;
const upd = () => { $('score').textContent = score; $('best').textContent = best; };

function place(t) {
  t.el.style.setProperty('--r', t.r); t.el.style.setProperty('--c', t.c);
  t.el.textContent = t.v; t.el.style.background = col(t.v); t.el.dataset.l = String(t.v).length;
}
function add() {
  const free = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid[r][c]) free.push([r, c]);
  if (!free.length) return;
  const [r, c] = free[PixelPlay.rand(free.length)];
  const t = { id: ++uid, v: Math.random() < .9 ? 2 : 4, r, c, el: document.createElement('div') };
  t.el.className = 't new'; place(t); board.appendChild(t.el); grid[r][c] = t; tiles.push(t);
}
function init() {
  board.innerHTML = '';
  for (let i = 0; i < 16; i++) { const c = document.createElement('div'); c.className = 'cell'; c.style.setProperty('--r', i >> 2); c.style.setProperty('--c', i & 3); board.appendChild(c); }
  grid = Array.from({ length: 4 }, () => Array(4).fill(null)); tiles = [];
  score = 0; over = false; won = false; keepGoing = false; reported = false;
  add(); add(); upd(); ov.classList.add('hide'); fit();
}
const pos = (d, i, j) => d === 'L' ? [i, j] : d === 'R' ? [i, 3 - j] : d === 'U' ? [j, i] : [3 - j, i];
function canMove() {
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    if (!grid[r][c]) return true;
    if (c < 3 && grid[r][c + 1] && grid[r][c].v === grid[r][c + 1].v) return true;
    if (r < 3 && grid[r + 1][c] && grid[r][c].v === grid[r + 1][c].v) return true;
  }
  return false;
}
function showOv(t, p, cont) { $('ovT').textContent = t; $('ovP').textContent = p; $('cont').style.display = cont ? '' : 'none'; ov.classList.remove('hide'); }
function report() { if (!reported && score > 0) { reported = true; PixelPlay.reportScore(score); } }

function move(d) {
  if (over || !ov.classList.contains('hide')) return false;
  tiles.forEach(t => { t.m = false; });
  let moved = false; const dead = [], ng = Array.from({ length: 4 }, () => Array(4).fill(null));
  for (let i = 0; i < 4; i++) {
    const line = [];
    for (let j = 0; j < 4; j++) { const [r, c] = pos(d, i, j); if (grid[r][c]) line.push(grid[r][c]); }
    const out = [];
    for (const t of line) {
      const l = out[out.length - 1];
      if (l && l.v === t.v && !l.m) { l.v *= 2; l.m = true; l.pop = true; t.into = l; dead.push(t); score += l.v; moved = true; }
      else out.push(t);
    }
    out.forEach((t, k) => { const [r, c] = pos(d, i, k); if (t.r !== r || t.c !== c) moved = true; t.r = r; t.c = c; ng[r][c] = t; });
  }
  if (!moved) return false;
  dead.forEach(t => { t.r = t.into.r; t.c = t.into.c; });
  grid = ng; tiles = tiles.filter(t => !dead.includes(t));
  [...tiles, ...dead].forEach(t => { t.el.classList.remove('new', 'mrg'); t.el.style.setProperty('--r', t.r); t.el.style.setProperty('--c', t.c); });
  setTimeout(() => {
    dead.forEach(t => t.el.remove());
    tiles.forEach(t => { if (t.pop) { t.pop = false; place(t); t.el.classList.add('mrg'); } });
  }, 120);
  add();
  if (score > best) { best = score; PixelPlay.best.set('2048', best); }
  upd();
  if (!won && !keepGoing && tiles.some(t => t.v >= 2048)) { won = true; report(); showOv('🎉 ¡Llegaste a 2048!', `Puntos: ${score}. ¿Quieres seguir para superar tu marca?`, true); }
  else if (!canMove()) { over = true; report(); showOv('Sin movimientos', `Puntos: ${score}`, false); }
  return true;
}

const KEYS = { arrowleft: 'L', a: 'L', arrowright: 'R', d: 'R', arrowup: 'U', w: 'U', arrowdown: 'D', s: 'D' };
addEventListener('keydown', e => { const d = KEYS[e.key.toLowerCase()]; if (d) move(d); });
let sx, sy;
wrap.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
wrap.addEventListener('pointerup', e => {
  if (sx == null) return;
  const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
});
$('new').addEventListener('click', () => { report(); init(); });
$('again').addEventListener('click', init);
$('cont').addEventListener('click', () => { keepGoing = true; reported = false; ov.classList.add('hide'); });
init();
window.__g2048 = { move, get grid() { return grid; }, get score() { return score; }, get over() { return over; }, set(vals) { board.querySelectorAll('.t').forEach(t => t.remove()); grid = Array.from({ length: 4 }, () => Array(4).fill(null)); tiles = []; vals.forEach(([r, c, v]) => { const t = { id: ++uid, v, r, c, el: document.createElement('div') }; t.el.className = 't'; place(t); board.appendChild(t.el); grid[r][c] = t; tiles.push(t); }); } };
})();
