(() => {
'use strict';
const $ = id => document.getElementById(id), board = $('board'), wrap = $('wrap'), ov = $('ov');
const EMO = ['🐶', '🐱', '🦊', '🐼', '🐸', '🦄', '🐙', '🐵', '🐯', '🐧', '🦋', '🐢'];
const LV = { facil: [4, 3], normal: [4, 4], dificil: [6, 4] };
let level = 'normal'; try { const s = localStorage.getItem('pixelplay:memoria:lv'); if (LV[s]) level = s; } catch (e) {}
let cols, rows, first, lock, moves, found, pairs, t0, timer;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = PixelPlay.rand(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const secs = () => t0 ? Math.floor((Date.now() - t0) / 1000) : 0;
const upd = () => { $('moves').textContent = moves; $('time').textContent = secs() + 's'; $('pairs').textContent = found + '/' + pairs; };
function fit() {
  PixelPlay.fit(board, wrap, cols / rows);
  board.style.setProperty('--fs', Math.min(board.clientWidth / cols, board.clientHeight / rows) * .52 + 'px');
}
function newGame() {
  [cols, rows] = LV[level]; pairs = cols * rows / 2; first = null; lock = false; moves = 0; found = 0; t0 = 0;
  clearInterval(timer); ov.classList.add('hide');
  const deck = shuffle(EMO.slice()).slice(0, pairs), cards = shuffle([...deck, ...deck]);
  board.style.gridTemplateColumns = `repeat(${cols},1fr)`; board.style.gridTemplateRows = `repeat(${rows},1fr)`;
  board.innerHTML = cards.map(e => `<button class="c" data-e="${e}" aria-label="Carta"><i class="f">?</i><i class="b">${e}</i></button>`).join('');
  document.querySelectorAll('[data-lv]').forEach(b => b.classList.toggle('on', b.dataset.lv === level));
  upd(); fit();
}
function win() {
  clearInterval(timer);
  const s = secs(), pts = Math.max(50, pairs * 200 - moves * 10 - s * 2);
  $('ovP').textContent = `${moves} movimientos en ${s} s · ${pts} puntos`;
  ov.classList.remove('hide'); PixelPlay.reportScore(pts);
}
board.addEventListener('click', e => {
  const c = e.target.closest('.c');
  if (!c || lock || c.classList.contains('open')) return;
  if (!t0) { t0 = Date.now(); timer = setInterval(upd, 500); }
  c.classList.add('open');
  if (!first) { first = c; return; }
  moves++;
  if (first.dataset.e === c.dataset.e) {
    first.classList.add('done'); c.classList.add('done'); first = null; found++; upd();
    if (found === pairs) win();
  } else {
    lock = true; const a = first; first = null; upd();
    setTimeout(() => { a.classList.remove('open'); c.classList.remove('open'); lock = false; }, 750);
  }
});
document.querySelectorAll('[data-lv]').forEach(b => b.addEventListener('click', () => {
  level = b.dataset.lv; try { localStorage.setItem('pixelplay:memoria:lv', level); } catch (e) {} newGame();
}));
$('new').addEventListener('click', newGame); $('again').addEventListener('click', newGame);
addEventListener('resize', fit);
newGame();
})();
