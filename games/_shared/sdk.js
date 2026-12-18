/* PixelPlay SDK: utilidades compartidas por todos los juegos. */
(function (w) {
  w.PixelPlay = {
    /* Envía una puntuación a la plataforma (guarda el récord si es mejor). */
    reportScore: function (score) {
      try { if (w.parent && w.parent !== w) w.parent.postMessage({ pixelplay: 'score', score: Number(score) }, '*'); } catch (e) {}
    },
    /* Récord local del propio juego. */
    best: {
      get: function (id) { try { return +localStorage.getItem('pixelplay:best:' + id) || 0; } catch (e) { return 0; } },
      set: function (id, v) { try { localStorage.setItem('pixelplay:best:' + id, v); } catch (e) {} }
    },
    /* Ajusta un elemento a la mayor caja posible (relación ancho/alto) dentro de su contenedor. */
    fit: function (el, wrap, ratio) {
      ratio = ratio || 1;
      var cw = Math.max(0, wrap.clientWidth - 16), ch = Math.max(0, wrap.clientHeight - 16);
      var width = Math.min(cw, ch * ratio);
      el.style.width = width + 'px';
      el.style.height = (width / ratio) + 'px';
    },
    /* Evita que las flechas y la barra espaciadora desplacen la página. */
    blockKeys: function () {
      w.addEventListener('keydown', function (e) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) > -1) e.preventDefault();
      }, { passive: false });
    },
    rand: function (n) { return Math.floor(Math.random() * n); }
  };
})(window);
