// ============================================================
//  AQUÍ EDITAS TODO EL CONTENIDO DEL CALENDARIO
// ============================================================

const ANIO = 2026;

// Si es true, cada caja solo se puede abrir EL DÍA que le toca (la del 2 solo el 2 de diciembre).
// Las cajas que ya se abrieron se pueden volver a leer. Si pones false, también se podrán abrir
// los días que ya pasaron (útil por si un día no se conecta).
const SOLO_DIA_ACTUAL = true;

// Texto fijo de los días en los que el regalo se entrega en persona
const TEXTO_CUANDO_NOS_VEAMOS = "El mini regalo de hoy te lo daré cuando nos veamos :)";

// ------------------------------------------------------------
//  Cada día tiene:
//   carta : el texto que aparece lo primero al abrir la caja (edítalo tú)
//   juego : minijuego del día ("sudoku", "tresenraya", "wordle", "puzzle", "adivina", "piedra")
//           (con "wordle" hay que poner también `palabra`; con "puzzle", `imagen`)
//   regalo: lo que se ve después del juego. Tipos:
//      { tipo: "cuandoNosVeamos" }                       -> el texto fijo de arriba
//      { tipo: "spotify", url: "https://open.spotify.com/..." }   -> botón a una playlist
//      { tipo: "poema", titulo: "...", texto: "..." }    -> un poema (usa \n para saltos de línea)
//      { tipo: "foto", src: "img/dia4.jpg", pie: "..." } -> una foto (guárdala en la carpeta img/)
//      { tipo: "enlace", url: "https://...", texto: "Abrir enlace" } -> botón a una web
//      { tipo: "vale", texto: "..." }                    -> un vale
//      { tipo: "ninguno" }                               -> sin segundo regalo (solo carta + juego)
//
//  Reparto de juegos: sudoku 5 días, tres en raya 5, wordle 6, puzzle 2,
//  adivina el número 2, piedra-papel-tijera 4. Puedes cambiar el `juego` de un día cuando quieras.
// ------------------------------------------------------------
const DIAS = [
  {
    dia: 1,
    carta: "BUENAS BUENAAAAS. Este es el primer día de los 24 de este calendario. Te quiero muchísimo y espero que te gusten todos los regalos jiji. Tengo muchas ganas de pasar estas y muchas más navidades a tu lado.\n\n",
    juego: "tresenraya",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 2,
    carta: "Espero que el día 1 te gustase :)). Ahora vamos con el día 2!! La Navidad no es Navidad sin música así que aquí tienes :)",
    juego: "wordle",
    palabra: "navidad",
    regalo: { tipo: "spotify", url: "https://open.spotify.com/playlist/2JJaMF9po6vDkAwOKb8PZk?si=5f9204a8164d49a6&pt=ecb9f2fd95f6be0bb76fd73f62363c92" }
  },
  {
    dia: 3,
    carta: "Día tresssss!! Este poema siempre me recordará a ti :)",
    juego: "piedra",
    regalo: { tipo: "poema", titulo: "", texto: "Tú vives siempre en tus actos.\n\nCon la punta de tus dedos.\n\npulsas el mundo, le arrancas\n\nauroras, triunfos, colores, \n\n alegrías: es tu música.\n\nLa vida es lo que tú tocas." }
  },
  {
    dia: 4,
    carta: "BUENAAAAAS. El regalo de hoy es esta foto. Me encanta me encanta me encanta. (Tengo muchas ganas de que abras los regalos que vienen :) )",
    juego: "sudoku",
    regalo: { tipo: "foto", src: "img/dia4.jpg", pie: "" }
  },
  {
    dia: 5,
    carta: "Día 5 jiji. Espero que te esté gustando mucho este calendario. Creo que el reglao de hoy no va a fallar nunca.",
    juego: "adivina",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 6,
    carta: "EL REGALO DE HOY ES MONÍSIMO JIJIJIJII (Te quiero mucho)",
    juego: "tresenraya",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 7,
    carta: "El regalo de hoy te va a encantar. Por fin vas a entender por qué soy tan graciosa. Esta es mi fuente número uno de inspiración",
    juego: "wordle",
    palabra: "reflex",
    regalo: { tipo: "enlace", url: "https://www.esquire.com/es/actualidad/libros/a41340212/chistes-malos-cortos-graciosos/", texto: "Abrir enlace" }
  },
  {
    dia: 8,
    carta: "BUENAAAS. Ya vamos por el día 8 jiji",
    juego: "puzzle",
    imagen: "img/puzzles/arbol.svg",
    regalo: { tipo: "foto", src: "img/dia8.jpg", pie: "" }
  },
  {
    dia: 9,
    carta: "Para próximos planes navideños (o no) que hagamos juntas en casa",
    juego: "piedra",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 10,
    carta: "Creo que este será tu regalo fav de todos",
    juego: "sudoku",
    regalo: { tipo: "vale", texto: "Vale por un día que hagamos todo lo que tú decidas" }
  },
  {
    dia: 11,
    carta: "BUENAS BUENAS. Este texto será más largo. Hoy es tu último día de prácticas!!!! Solo vengo a desearte muchísima suerte y decirte que estoy súper orgullosa de ti. Me ha encantado estar a tu lado en tus primeras semanas de trabajo, que me contases todo sobre ellas y tengo muchas ganas de que sigas haciéndolo. Mucho mucho ánimo y cuando nos veamos lo celebraremos. Te quiero.",
    juego: "tresenraya",
    regalo: { tipo: "ninguno" }
  },
  {
    dia: 12,
    carta: "Le darán un toque a tus outfits de bandida",
    juego: "wordle",
    palabra: "UY",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 13,
    carta: "DÍA 13 YA MADRE MÍA. Espero que esta foto te encante y te traiga muchos recuerdos (y muy bonitos :) )",
    juego: "adivina",
    regalo: { tipo: "foto", src: "img/dia13.jpg", pie: "" }
  },
  {
    dia: 14,
    carta: "Creo que me voy a cambiar de carrera a Bellas Artes. Que vaya muy bien la semanaaaaa. Te quiero.",
    juego: "piedra",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 15,
    carta: "Te quiero",
    juego: "sudoku",
    regalo: { tipo: "spotify", url: "https://open.spotify.com/intl-es/track/3vCqHuVYx7zWyAqhKVjFh0?si=a793282c1733486f" }
  },
  {
    dia: 16,
    carta: "BUENAS BUENAS. Espero que te guste lo de hoy :)",
    juego: "wordle",
    palabra: "buenas buenas",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 17,
    carta: "FELICES TRES MESES JUNTAS. El regalo de hoy es para que peguemos todas las fotos que nos hagamos cada día 17.",
    juego: "tresenraya",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 18,
    carta: "De mis fotos favoritas.",
    juego: "puzzle",
    imagen: "img/puzzles/casa.svg",
    regalo: { tipo: "foto", src: "img/dia18.jpg", pie: "" }
  },
  {
    dia: 19,
    carta: "Esto le dará el toque que le falta a tu coche",
    juego: "sudoku",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 20,
    carta: "Una decoración así siempre viene bien jiji (YA SOLO QUEDAN 5 DÍAS)",
    juego: "wordle",
    palabra: "jiji",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 21,
    carta: "Sé que este te gusta mucho también :)",
    juego: "piedra",
    regalo: { tipo: "poema", titulo: "Todo asusta", texto: "Pienso mesa y digo silla,\n\nCompro pan y me lo dejo,\n\nLo que aprendo se me olvida,\n\nLo que pasa es que te quiero\n\n" }
  },
  {
    dia: 22,
    carta: "YA QUEDA MENOS. Espero que te guste un montón el regalo de hoy :)",
    juego: "tresenraya",
    regalo: { tipo: "cuandoNosVeamos" }
  },
  {
    dia: 23,
    carta: "Antes del último día, dejo esta foto por aquí.",
    juego: "sudoku",
    regalo: { tipo: "foto", src: "img/dia23.jpg", pie: "" }
  },
  {
    dia: 24,
    carta: "Bueno, con este regalo acaba el calendario pero espero que este sea tu favorito. Tengo muchísimas ganas del día 22 de mayo. Feliz navidad, corazón. Te quiero mucho.",
    juego: "wordle",
    palabra: "te quiero",
    regalo: { tipo: "foto", src: "img/dia24.jpg", pie: "" }
  },
];

// ============================================================
//  PEGATINAS: la de la posición 1 se gana el día 1, y así hasta el 24
//  emoji: lo que se ve en la colección
//  imagen: (opcional) ruta a tu propio dibujo en img/stickers/ ; si la pones, sustituye al emoji
//  Para cambiar una pegatina, edita su línea.
// ============================================================
const PEGATINAS = [
  { nombre: "Balón de fútbol", emoji: "⚽" },
  { nombre: "Cámara", emoji: "📷" },
  { nombre: "Libro", emoji: "📖" },
  { nombre: "Olaf", emoji: "⛄" },
  { nombre: "Flor", emoji: "🌸" },
  { nombre: "Café", emoji: "☕" },
  { nombre: "Medalla", emoji: "🏅" },
  { nombre: "Pesas", emoji: "🏋️" },
  { nombre: "Zapatillas de correr", emoji: "👟" },
  { nombre: "Árbol de Navidad", emoji: "🎄" },
  { nombre: "Suricata", imagen: "img/stickers/suricata.svg" },
  { nombre: "Ordenador", emoji: "💻" },
  { nombre: "Sol", emoji: "☀️" },
  { nombre: "Coche", emoji: "🚗" },
  { nombre: "Vela", emoji: "🕯️" },
  { nombre: "Utensilios de cocina", emoji: "🍳" },
  { nombre: "Claqueta de cine", emoji: "🎬" },
  { nombre: "Auriculares", emoji: "🎧" },
  { nombre: "Elsa", emoji: "👸" },
  { nombre: "Campana navideña", emoji: "🔔" },
  { nombre: "Calcetín navideño", emoji: "🧦" },
  { nombre: "Lazo", emoji: "🎀" },
  { nombre: "Copo de nieve", emoji: "❄️" },
  { nombre: "Estrella", emoji: "⭐" },
];
