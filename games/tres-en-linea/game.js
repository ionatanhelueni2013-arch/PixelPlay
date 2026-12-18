(() => {
'use strict';
const $ = id => document.getElementById(id), board = $('board'), wrap = $('wrap');
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const load = (k, d, ok) => { try { const v = localStorage.getItem('pixelplay:ttt:' + k); return ok.includes(v) ? v : d; } catch (e) { return d; } };
let mode = load('mode', 'cpu', ['cpu', '2p']), lvl = load('lvl', 'normal', ['facil', 'normal', 'imposible']);
let b, turn, over, round = 0, timer, sc = { X: 0, T: 0, O: 0 }, streak = 0, bestStreak = PixelPlay.best.get('tres'), winLine = [];

function winner(a) {
  for (const l of LINES) if (a[l[0]] && a[l[0]] === a[l[1]] && a[l[0]] === a[l[2]]) return { p: a[l[0]], l };
  return a.includes(null) ? null : { p: 'T', l: [] };
}
function mm(a, t, d) {
  const w = winner(a);
  if (w) return w.p === 'O' ? 10 - d : w.p === 'X' ? d - 10 : 0;
  let best = t === 'O' ? -99 : 99;
  for (let i = 0; i < 9; i++) if (!a[i]) {
    a[i] = t; const s = mm(a, t === 'O' ? 'X' : 'O', d + 1); a[i] = null;
    best = t === 'O' ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}
function pick() {
  const free = []; b.forEach((v, i) => { if (!v) free.push(i); });
  const rnd = () => free[PixelPlay.rand(free.length)];
  if (lvl === 'facil' || (lvl === 'normal' && Math.random() < .35)) return rnd();
  if (free.length === 9) return rnd();
  let top = -99, moves = [];
  for (const i of free) { b[i] = 'O'; const s = mm(b, 'X', 1); b[i] = null; if (s > top) { top = s; moves = [i]; } else if (s === top) moves.push(i); }
  return moves[PixelPlay.rand(moves.length)];
}
function fit() { PixelPlay.fit(board, wrap, 1); board.style.setProperty('--bs', board.clientWidth + 'px'); }
function render() {
  board.innerHTML = b.map((v, i) => `<button class="sq ${v || ''}${winLine.includes(i) ? ' win' : ''}" data-i="${i}" ${v || over ? 'disabled' : ''} aria-label="Casilla ${i + 1}">${v || ''}</button>`).join('');
  $('sx').textContent = sc.X; $('sd').textContent = sc.T; $('so').textContent = sc.O; $('sk').textContent = streak;
  $('lvls').style.display = mode === 'cpu' ? '' : 'none';
  document.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x.dataset.mode === mode));
  document.querySelectorAll('[data-lvl]').forEach(x => x.classList.toggle('on', x.dataset.lvl === lvl));
}
const say = t => { $('st').textContent = t; };
const who = t => mode === 'cpu' ? (t === 'X' ? 'Tu turno (X)' : 'Piensa la máquina…') : `Turno de ${t}`;
function start() {
  clearTimeout(timer); b = Array(9).fill(null); over = false; winLine = []; round++;
  turn = round % 2 ? 'X' : 'O';
  render(); fit(); say(who(turn));
  if (mode === 'cpu' && turn === 'O') timer = setTimeout(cpuPlay, 450);
}
function after() {
  const w = winner(b);
  if (!w) { turn = turn === 'X' ? 'O' : 'X'; render(); say(who(turn)); if (mode === 'cpu' && turn === 'O') timer = setTimeout(cpuPlay, 450); return; }
  over = true; winLine = w.l;
  if (w.p === 'T') { sc.T++; say('¡Empate!'); }
  else {
    sc[w.p]++;
    if (mode === 'cpu') {
      if (w.p === 'X') { streak++; say('¡Ganaste! 🎉'); if (streak > bestStreak) { bestStreak = streak; PixelPlay.best.set('tres', bestStreak); } PixelPlay.reportScore(streak); }
      else { streak = 0; say('Ganó la máquina'); }
    } else say(`¡Gana ${w.p}! 🎉`);
  }
  render(); timer = setTimeout(start, 1600);
}
function cpuPlay() { if (over) return; b[pick()] = 'O'; after(); }
board.addEventListener('click', e => {
  const s = e.target.closest('.sq'); if (!s) return;
  const i = +s.dataset.i;
  if (over || b[i] || (mode === 'cpu' && turn === 'O')) return;
  b[i] = turn; after();
});
function reset() { sc = { X: 0, T: 0, O: 0 }; streak = 0; round = 0; start(); }
document.querySelectorAll('[data-mode]').forEach(x => x.addEventListener('click', () => { mode = x.dataset.mode; try { localStorage.setItem('pixelplay:ttt:mode', mode); } catch (e) {} reset(); }));
document.querySelectorAll('[data-lvl]').forEach(x => x.addEventListener('click', () => { lvl = x.dataset.lvl; try { localStorage.setItem('pixelplay:ttt:lvl', lvl); } catch (e) {} reset(); }));
addEventListener('resize', fit);
start();
window.__ttt = { get b() { return b; }, get over() { return over; }, click: i => board.querySelector(`[data-i="${i}"]`).click(), pick, get turn() { return turn; } };
})();
