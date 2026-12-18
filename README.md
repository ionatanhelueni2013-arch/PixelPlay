# PixelPlay 🎮

Plataforma moderna de minijuegos para el navegador. Sin dependencias, sin compilación y sin servidor: HTML, CSS y JavaScript puros.

**Incluye:** buscador, categorías, tarjetas de juegos, favoritos, sección "Seguir jugando", récords por juego, pantalla completa, juego al azar y diseño responsive (escritorio, tableta y móvil).

## Juegos incluidos

| Juego | Categoría | Controles |
|---|---|---|
| 🐍 Snake Neón | Arcade | Flechas/WASD, deslizar en móvil |
| 🧱 Rompeladrillos | Arcade | Ratón, dedo o flechas |
| 🔢 2048 | Puzzle | Flechas/WASD, deslizar |
| 🦊 Memoria Animal | Puzzle | Clic o toque (3 dificultades) |
| ⭕ Tres en Línea | Estrategia | Clic; vs máquina (3 niveles) o 2 jugadores |

## Cómo ejecutarlo

Abre `index.html` directamente, o sírvelo con cualquier servidor estático:

```bash
python3 -m http.server 8000   # y entra en http://localhost:8000
```

### Publicarlo gratis con GitHub Pages
1. Sube el contenido al repositorio (rama `main`).
2. En **Settings → Pages**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En un minuto estará en `https://<usuario>.github.io/PixelPlay/`.

## Estructura

```
PixelPlay/
├── index.html              # Plataforma (una sola página)
├── assets/
│   ├── css/styles.css      # Estilos de la plataforma
│   └── js/app.js           # Rutas, buscador, categorías, favoritos, récords
├── games/
│   ├── registry.js         # ← Lista de juegos y categorías (único archivo a editar)
│   ├── _shared/            # base.css + sdk.js, comunes a todos los juegos
│   ├── _template/          # Plantilla para empezar un juego nuevo
│   ├── snake/              # Cada juego vive en su propia carpeta
│   ├── breakout/
│   ├── 2048/
│   ├── memoria/
│   └── tres-en-linea/
└── tools/validate.js       # Comprueba que el registro y las carpetas coinciden
```

## Agregar un juego nuevo

1. Copia `games/_template` a `games/<id>/` (por ejemplo `games/pong/`).
2. Programa el juego en `games/<id>/index.html` y `game.js`. Es una página independiente que la plataforma carga en un `iframe`.
3. Añade su entrada en `games/registry.js`:

```js
{
  id: 'pong',                      // igual que el nombre de la carpeta
  title: 'Pong',
  category: 'arcade',              // arcade | puzzle | estrategia (o una nueva)
  emoji: '🏓',                     // icono de la tarjeta
  colors: ['#00c6ff', '#0072ff'],  // degradado de la tarjeta
  aspect: [4, 3],                  // proporción ancho/alto del área de juego
  description: 'Texto corto del juego.',
  controls: 'Cómo se juega.',
  tags: ['pelota', 'clásico'],     // palabras extra para el buscador
  featured: false,                 // true = tarjeta grande en el inicio (máx. 2)
  thumb: 'thumb.png',              // opcional: imagen en vez del emoji
  lowerIsBetter: false             // opcional: true si menos puntos es mejor
}
```

4. Ejecuta `node tools/validate.js` para comprobar que todo está en orden.

Para una **categoría nueva**, añádela en `PIXELPLAY_CATEGORIES` dentro del mismo archivo.

## SDK para los juegos (`games/_shared/sdk.js`)

| Función | Qué hace |
|---|---|
| `PixelPlay.reportScore(n)` | Envía una puntuación; la plataforma guarda el récord y lo muestra en la tarjeta |
| `PixelPlay.best.get(id)` / `.set(id, v)` | Récord local del propio juego |
| `PixelPlay.fit(el, wrap, ratio)` | Ajusta un canvas o tablero al mayor tamaño posible dentro de su contenedor |
| `PixelPlay.blockKeys()` | Evita que flechas y espacio desplacen la página |
| `PixelPlay.rand(n)` | Entero aleatorio de 0 a n-1 |

`games/_shared/base.css` ofrece clases listas: `.hud`, `.wrap`, `.btn`, `.overlay`.

## Datos guardados en el navegador

Todo se guarda en `localStorage` (favoritos, récords, juegos recientes). No hay servidor ni cuentas.

## Licencia

Elige la que prefieras (por ejemplo MIT) y añade un archivo `LICENSE`.
