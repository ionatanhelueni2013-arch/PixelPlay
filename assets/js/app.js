/* PixelPlay · plataforma (SPA con rutas por hash, sin dependencias) */
(() => {
'use strict';
const GAMES = window.PIXELPLAY_GAMES || [];
const CATS = window.PIXELPLAY_CATEGORIES || {};
const $ = s => document.querySelector(s);
const view = $('#view'), side = $('#side'), input = $('#search');

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const byId = id => GAMES.find(g => g.id === id);
const catName = id => (CATS[id] && CATS[id].name) || id;
const store = {
  get(k, d) { try { const v = localStorage.getItem('pixelplay:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pixelplay:' + k, JSON.stringify(v)); } catch (e) {} }
};

let favs = new Set(store.get('favs', []));
let scores = store.get('scores', {});
let recent = store.get('recent', []);
let current = null;      // id del juego abierto
let fakeFs = false;

/* ---------- Plantillas ---------- */
const heart = id => `<button class="heart${favs.has(id) ? ' on' : ''}" data-fav="${esc(id)}" aria-pressed="${favs.has(id)}" aria-label="Favorito" title="Favorito">♥</button>`;
const thumb = g => g.thumb ? `<img src="games/${esc(g.id)}/${esc(g.thumb)}" alt="" loading="lazy">` : `<span class="emoji">${esc(g.emoji || '🎮')}</span>`;
const card = (g, big) => `<article class="card${big ? ' big' : ''}" style="--c1:${esc((g.colors || [])[0] || '#6c5ce7')};--c2:${esc((g.colors || [])[1] || '#a29bfe')}">
  <a class="cover" href="#/juego/${esc(g.id)}" aria-label="Jugar ${esc(g.title)}">${thumb(g)}<span class="tag">${esc(catName(g.category))}</span>
  <span class="meta"><strong>${esc(g.title)}</strong>${scores[g.id] != null ? `<small>🏆 ${esc(scores[g.id])}</small>` : ''}</span></a>${heart(g.id)}</article>`;
const grid = (list, bigs) => { let n = 0; return `<div class="grid">${list.map(g => card(g, bigs && g.featured && n++ < 2)).join('')}</div>`; };
const section = (t, body, extra = '') => `<section class="sec"><h2>${t}<small>${extra}</small></h2>${body}</section>`;
const empty = (icon, msg) => `<div class="empty"><div>${icon}</div><p>${msg}</p><a class="btn" href="#/">Ver todos los juegos</a></div>`;
const footer = '<footer class="foot">PixelPlay · minijuegos gratis, sin descargas.</footer>';

/* ---------- Vistas ---------- */
function renderHome() {
  document.title = 'PixelPlay · Minijuegos gratis en tu navegador';
  const rec = recent.map(byId).filter(Boolean).slice(0, 6);
  const fv = GAMES.filter(g => favs.has(g.id));
  view.innerHTML = `<section class="hero"><div class="deco" aria-hidden="true">🎮🕹️</div>
    <h1>Juega gratis, directo en tu navegador</h1>
    <p>Sin descargas ni registro. Elige un juego, guarda tus favoritos y supera tus récords.</p>
    <button class="btn" data-act="random">🎲 Juego al azar</button></section>
    ${rec.length ? section('🕒 Seguir jugando', grid(rec)) : ''}
    ${fv.length ? section('❤ Tus favoritos', grid(fv)) : ''}
    ${section('🔥 Todos los juegos', grid(GAMES, true), GAMES.length + ' juegos')}${footer}`;
}
function renderCat(id) {
  const list = GAMES.filter(g => g.category === id);
  document.title = `${catName(id)} · PixelPlay`;
  view.innerHTML = section(`${(CATS[id] || {}).emoji || ''} ${esc(catName(id))}`, list.length ? grid(list) : empty('🫥', 'Aún no hay juegos en esta categoría.'), list.length + ' juegos') + footer;
}
function renderFavs() {
  const list = GAMES.filter(g => favs.has(g.id));
  document.title = 'Mis favoritos · PixelPlay';
  view.innerHTML = section('❤ Mis favoritos', list.length ? grid(list) : empty('💔', 'Todavía no tienes favoritos. Toca el corazón de un juego para guardarlo aquí.'), list.length ? list.length + ' juegos' : '') + footer;
}
function renderSearch(q) {
  const nq = norm(q);
  const res = GAMES.map(g => {
    const title = norm(g.title);
    const hay = norm([g.description, catName(g.category), ...(g.tags || [])].join(' '));
    const s = title.startsWith(nq) ? 3 : title.includes(nq) ? 2 : hay.includes(nq) ? 1 : 0;
    return { g, s };
  }).filter(x => x.s).sort((a, b) => b.s - a.s).map(x => x.g);
  document.title = `Buscar "${q}" · PixelPlay`;
  view.innerHTML = section(`🔍 Resultados para "${esc(q)}"`, res.length ? grid(res) : empty('🔎', 'No encontramos juegos con esa búsqueda. Prueba con otra palabra.'), res.length + ' juegos') + footer;
}
function renderGame(id) {
  const g = byId(id);
  const [w, h] = g.aspect || [4, 3];
  document.title = `${g.title} · PixelPlay`;
  recent = [id, ...recent.filter(x => x !== id)].slice(0, 8); store.set('recent', recent);
  const similar = GAMES.filter(x => x.id !== id).sort((a, b) => (b.category === g.category) - (a.category === g.category)).slice(0, 6);
  view.innerHTML = `<nav class="crumbs"><a href="#/">Inicio</a> › <a href="#/c/${esc(g.category)}">${esc(catName(g.category))}</a> › ${esc(g.title)}</nav>
  <section style="--c1:${esc((g.colors || [])[0] || '#6c5ce7')};--c2:${esc((g.colors || [])[1] || '#a29bfe')};--arn:${w / h}">
    <div class="stage" id="stage" style="--ar:${w}/${h}">
      <iframe id="frame" src="games/${esc(g.id)}/index.html" title="${esc(g.title)}" allow="fullscreen; gamepad"></iframe>
    </div>
    <div class="bar">
      <div class="gt"><span class="gi">${esc(g.emoji || '🎮')}</span><div><h1>${esc(g.title)}</h1><small>${esc(catName(g.category))}</small></div></div>
      <div class="acts">
        <button class="btn ghost heartbtn${favs.has(id) ? ' on' : ''}" data-fav="${esc(id)}" aria-pressed="${favs.has(id)}">♥ Favorito</button>
        <button class="btn ghost" data-act="restart">↻ Reiniciar</button>
        <button class="btn ghost" data-act="fs">⛶ Pantalla completa</button>
      </div>
    </div>
  </section>
  <section class="info">
    <div><h3>Sobre el juego</h3><p>${esc(g.description || '')}</p></div>
    <div><h3>Controles</h3><p>${esc(g.controls || '')}</p></div>
    <div><h3>🏆 Mejor puntuación</h3><p id="bestVal">${scores[id] != null ? esc(scores[id]) : '—'}</p></div>
  </section>
  ${section('Más juegos', grid(similar))}${footer}`;
  const f = $('#frame');
  f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (e) {} });
}

/* ---------- Barra lateral ---------- */
function renderSide(key) {
  const link = (k, href, label, count) => `<a href="${href}" class="${key === k ? 'on' : ''}">${label}${count != null ? `<em>${count}</em>` : ''}</a>`;
  side.innerHTML = link('home', '#/', '🏠 Inicio') + link('fav', '#/favoritos', '❤ Favoritos', favs.size) + '<h4>Categorías</h4>' +
    Object.keys(CATS).filter(c => GAMES.some(g => g.category === c))
      .map(c => link('c/' + c, '#/c/' + c, `${CATS[c].emoji} ${esc(CATS[c].name)}`, GAMES.filter(g => g.category === c).length)).join('');
}
function updateFavUI() {
  $('#favCount').textContent = favs.size;
  const a = side.querySelector('a[href="#/favoritos"] em'); if (a) a.textContent = favs.size;
}

/* ---------- Router ---------- */
let routeKey = 'home';
function route() {
  let parts;
  try { parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch (e) { parts = []; }
  const [a, b] = parts;
  current = null; routeKey = 'home';
  if (a === 'juego') {
    if (byId(b)) { current = b; routeKey = ''; renderGame(b); }
    else { routeKey = ''; view.innerHTML = empty('🤷', 'No encontramos ese juego.'); }
  } else if (a === 'c' && CATS[b]) { routeKey = 'c/' + b; renderCat(b); }
  else if (a === 'favoritos') { routeKey = 'fav'; renderFavs(); }
  else renderHome();
  renderSide(routeKey); updateFavUI();
  window.scrollTo(0, 0);
}

/* ---------- Acciones ---------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1900);
}
function toggleFav(id) {
  const on = !favs.has(id);
  on ? favs.add(id) : favs.delete(id);
  store.set('favs', [...favs]);
  document.querySelectorAll('[data-fav]').forEach(b => {
    if (b.dataset.fav === id) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  });
  updateFavUI();
  toast(on ? '❤ Añadido a favoritos' : 'Quitado de favoritos');
  if (routeKey === 'fav' && !input.value.trim()) renderFavs();
}
function exitFs() {
  const st = $('#stage');
  if (document.fullscreenElement) document.exitFullscreen();
  if (st) st.classList.remove('fs');
  fakeFs = false;
}
function toggleFs() {
  const st = $('#stage'); if (!st) return;
  if (document.fullscreenElement || fakeFs) return exitFs();
  const fallback = () => { st.classList.add('fs'); fakeFs = true; };
  if (st.requestFullscreen) st.requestFullscreen().catch(fallback); else fallback();
}
function act(name) {
  if (name === 'random') {
    const pool = GAMES.filter(g => g.id !== current);
    if (pool.length) location.hash = '#/juego/' + pool[Math.floor(Math.random() * pool.length)].id;
  } else if (name === 'restart') {
    const f = $('#frame'); if (f) { try { f.contentWindow.location.reload(); } catch (e) { f.src = f.src; } }
  } else if (name === 'fs') toggleFs();
}

document.addEventListener('click', e => {
  const f = e.target.closest('[data-fav]');
  if (f) { e.preventDefault(); toggleFav(f.dataset.fav); return; }
  const a = e.target.closest('[data-act]');
  if (a) { act(a.dataset.act); return; }
  const link = e.target.closest('a[href^="#/"]');
  if (link && input.value) {           // salir de la búsqueda al navegar
    input.value = '';
    if (link.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
  }
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { const f = $('#frame'); try { f && f.contentWindow.focus(); } catch (e) {} } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && fakeFs) exitFs();
  if (e.key === '/' && document.activeElement !== input && !(e.target.closest && e.target.closest('input,textarea'))) { e.preventDefault(); input.focus(); }
  if (e.key === 'Escape' && document.activeElement === input) { input.value = ''; input.blur(); route(); }
});

/* Buscador */
input.addEventListener('input', () => { const q = input.value.trim(); q ? renderSearch(q) : route(); });
$('#searchForm').addEventListener('submit', e => e.preventDefault());
window.addEventListener('hashchange', () => { input.value = ''; route(); });

/* Puntuaciones enviadas por los juegos (iframe) */
window.addEventListener('message', e => {
  const f = $('#frame'), d = e.data;
  if (!f || !current || e.source !== f.contentWindow) return;
  if (!d || d.pixelplay !== 'score' || !Number.isFinite(d.score)) return;
  const g = byId(current), s = scores[current];
  if (!g.lowerIsBetter && d.score <= 0) return;
  if (s == null || (g.lowerIsBetter ? d.score < s : d.score > s)) {
    scores[current] = d.score; store.set('scores', scores);
    const el = $('#bestVal'); if (el) el.textContent = d.score;
    toast('🏆 ¡Nuevo récord: ' + d.score + '!');
  }
});

route();
})();
