# Calendario de Adviento

## Probar en local
1. Abre la carpeta en Visual Studio Code.
2. Instala la extensión **Live Server** y haz clic en "Go Live" (abajo a la derecha).
3. En tu ordenador aparece arriba una **barra de programadora** (no aparece en la web publicada):
   - **Simular el día**: elige una fecha para ver cómo se comporta el calendario ese día
     (también vale `?prueba=15` en la dirección).
   - **Desbloquear todas las cajas**: te deja entrar en cualquier día para revisarlo (`?todos=1`).
   - **Reiniciar progreso**: cierra todas las cajas y borra las pegatinas.

## Cómo funciona en la web publicada
- Todas las cajas empiezan cerradas.
- Solo se puede abrir la caja del día de hoy (según la fecha del dispositivo). Las cajas ya abiertas se pueden volver a leer.
- `?prueba` y `?todos` se ignoran fuera de tu ordenador.
- Si prefieres que también se puedan abrir los días que ya pasaron, pon `SOLO_DIA_ACTUAL = false` en `js/contenido.js`.

## Qué editar (todo en `js/contenido.js`)
- `carta`: el texto que sale lo primero al abrir cada caja.
- `regalo`: lo que sale después del minijuego (poema, foto, enlace, playlist de Spotify, vale o texto de "cuando nos veamos").
  Las fotos se guardan en `img/` con el nombre que pongas en `src` (por defecto `img/dia4.jpg`, `img/dia8.jpg`, `img/dia13.jpg`, `img/dia18.jpg`, `img/dia23.jpg`, `img/dia24.jpg`).
- `juego`: el minijuego de cada día. Reparto actual: sudoku 5 días, tres en raya 5, wordle 6, puzzle 2, adivina el número 2, piedra-papel-tijera 4.
- Wordle: la palabra de cada día está en `palabra` (navidad, reflex, UY, buenas buenas, jiji, te quiero).
- Puzzle: los dos puzzles usan `img/puzzles/arbol.svg` y `img/puzzles/casa.svg`. Puedes cambiarlos por tus propias imágenes cuadradas.

## Flujo de cada día
Caja → carta → minijuego (siempre aparece y se puede omitir) → regalo → al cerrar el regalo se recoge la pegatina del día (una por día).

## Publicar en Vercel
1. Sube la carpeta a un repositorio de GitHub.
2. En vercel.com: Add New → Project → elige el repositorio → Deploy.
3. Cada vez que subas cambios a GitHub, la web se actualiza sola.

Nota: las cajas se desbloquean con la fecha del dispositivo.

## Pegatinas
Están al final de `js/contenido.js` (lista `PEGATINAS`). La posición 1 se gana el día 1, etc.
Cada una usa un emoji; para usar tu propio dibujo, guárdalo en `img/stickers/` y escribe `imagen: "img/stickers/nombre.svg"`.
