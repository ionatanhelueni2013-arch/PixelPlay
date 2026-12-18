/* ============================================================
   PixelPlay · Registro de juegos
   Para agregar un juego: copia games/_template a games/<id>/ y
   añade una entrada en PIXELPLAY_GAMES. Nada más.
   ============================================================ */
window.PIXELPLAY_CATEGORIES = {
  arcade:     { name: 'Arcade',     emoji: '🕹️' },
  puzzle:     { name: 'Puzzle',     emoji: '🧩' },
  estrategia: { name: 'Estrategia', emoji: '♟️' }
};

window.PIXELPLAY_GAMES = [
  {
    id: 'snake', title: 'Snake Neón', category: 'arcade', emoji: '🐍',
    colors: ['#00d4a1', '#0a6cff'], aspect: [1, 1], featured: true,
    description: 'Guía a la serpiente, come manzanas y crece sin chocar con las paredes ni contigo misma. Cada manzana te hace ir más rápido.',
    controls: 'Flechas o WASD para girar · Espacio o P para pausar · En el móvil, desliza el dedo.',
    tags: ['serpiente', 'clásico', 'retro', 'reflejos']
  },
  {
    id: 'breakout', title: 'Rompeladrillos', category: 'arcade', emoji: '🧱',
    colors: ['#ff6b6b', '#ff9f1c'], aspect: [3, 4], featured: true,
    description: 'Rebota la bola con tu paleta, destruye todos los ladrillos y supera niveles cada vez más difíciles. Tienes 3 vidas.',
    controls: 'Ratón, dedo o flechas/A-D para mover · Clic, toque o Espacio para lanzar · P para pausar.',
    tags: ['ladrillos', 'breakout', 'pelota', 'clásico']
  },
  {
    id: '2048', title: '2048', category: 'puzzle', emoji: '🔢',
    colors: ['#8a4dff', '#ff4d8d'], aspect: [1, 1],
    description: 'Desliza las fichas y une las que tengan el mismo número para llegar a 2048. Fácil de aprender, difícil de dejar.',
    controls: 'Flechas o WASD · En el móvil, desliza sobre el tablero.',
    tags: ['números', 'matemáticas', 'lógica', 'fichas']
  },
  {
    id: 'memoria', title: 'Memoria Animal', category: 'puzzle', emoji: '🦊',
    colors: ['#ffb347', '#ff5e62'], aspect: [1, 1],
    description: 'Da la vuelta a las cartas y encuentra todas las parejas con el menor número de intentos. Elige entre tres dificultades.',
    controls: 'Clic o toque sobre las cartas · Botones superiores para cambiar la dificultad.',
    tags: ['parejas', 'cartas', 'memoria', 'animales']
  },
  {
    id: 'tres-en-linea', title: 'Tres en Línea', category: 'estrategia', emoji: '⭕',
    colors: ['#2de2e6', '#7a5cff'], aspect: [1, 1],
    description: 'El clásico tres en raya contra la máquina (fácil, normal o imposible) o contra un amigo en el mismo dispositivo. Suma rachas de victorias.',
    controls: 'Clic o toque sobre una casilla · Cambia de modo y nivel en la barra inferior.',
    tags: ['tres en raya', 'tic tac toe', 'ia', 'dos jugadores', 'lógica']
  }
];
