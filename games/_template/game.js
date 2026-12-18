/* Plantilla mínima de juego para PixelPlay.
   1) Copia esta carpeta a games/<id>/  2) Programa tu juego aquí.
   3) Añade la entrada en games/registry.js.
   SDK disponible:  PixelPlay.reportScore(n) · PixelPlay.best.get/set(id) ·
                    PixelPlay.fit(el, wrap, ratio) · PixelPlay.blockKeys() · PixelPlay.rand(n) */
(() => {
  let score = 0;
  document.getElementById('tap').addEventListener('click', () => {
    score++;
    document.getElementById('score').textContent = score;
    PixelPlay.reportScore(score); // envía la puntuación a la plataforma
  });
})();
