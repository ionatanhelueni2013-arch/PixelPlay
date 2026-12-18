#!/usr/bin/env node
/* Comprueba que el registro de juegos y las carpetas estén bien formados.  Uso: node tools/validate.js */
const fs = require('fs'), path = require('path');
global.window = {};
require('../games/registry.js');
const { PIXELPLAY_GAMES: games, PIXELPLAY_CATEGORIES: cats } = global.window;
const errors = [], ids = new Set();
for (const g of games) {
  const where = `[${g.id || '?'}]`;
  if (!g.id || !/^[a-z0-9][a-z0-9-]*$/.test(g.id)) errors.push(`${where} id inválido (usa minúsculas, números y guiones)`);
  if (ids.has(g.id)) errors.push(`${where} id duplicado`); ids.add(g.id);
  if (!g.title) errors.push(`${where} falta title`);
  if (!cats[g.category]) errors.push(`${where} categoría desconocida: ${g.category}`);
  if (!Array.isArray(g.colors) || g.colors.length < 2) errors.push(`${where} colors debe tener 2 colores`);
  if (!Array.isArray(g.aspect) || g.aspect.length !== 2) errors.push(`${where} aspect debe ser [ancho, alto]`);
  if (!fs.existsSync(path.join(__dirname, '..', 'games', g.id, 'index.html'))) errors.push(`${where} falta games/${g.id}/index.html`);
  if (g.thumb && !fs.existsSync(path.join(__dirname, '..', 'games', g.id, g.thumb))) errors.push(`${where} falta la miniatura ${g.thumb}`);
}
const dirs = fs.readdirSync(path.join(__dirname, '..', 'games'), { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('_')).map(d => d.name);
dirs.filter(d => !ids.has(d)).forEach(d => console.warn(`Aviso: games/${d} no está en el registro`));
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${games.length} juegos válidos en ${Object.keys(cats).length} categorías.`);
