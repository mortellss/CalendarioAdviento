// ============================================================
//  MINIJUEGOS
//  Cada juego recibe: (contenedor, dia, terminar) y devuelve una función de limpieza (opcional).
//  Cuando acaba llama a terminar(gano, mensaje). Perder nunca bloquea el regalo.
// ============================================================

function el(etiqueta, clase, texto) {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}
function cabecera(cont, titulo, ayuda) {
  cont.replaceChildren(el("h2", "juego-titulo", titulo), el("p", "juego-ayuda", ayuda));
}
function semilla(n) {
  let s = n | 0;
  return function () {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function barajar(a, r) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const JUEGOS = {};

// ---------------------------------------------------------------- SUDOKU
function sdCandidatos(t, i) {
  const f = Math.floor(i / 9), c = i % 9, usados = new Set();
  for (let k = 0; k < 9; k++) { usados.add(t[f * 9 + k]); usados.add(t[k * 9 + c]); }
  const f0 = f - (f % 3), c0 = c - (c % 3);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) usados.add(t[(f0 + a) * 9 + c0 + b]);
  const r = [];
  for (let v = 1; v <= 9; v++) if (!usados.has(v)) r.push(v);
  return r;
}
function sdContar(t, limite) {
  let cuenta = 0;
  (function resolver() {
    let mejor = -1, mejorC = null, mejorN = 10;
    for (let i = 0; i < 81; i++) {
      if (t[i] !== 0) continue;
      const c = sdCandidatos(t, i);
      if (c.length === 0) return;
      if (c.length < mejorN) { mejor = i; mejorC = c; mejorN = c.length; if (mejorN === 1) break; }
    }
    if (mejor === -1) { cuenta++; return; }
    for (const v of mejorC) {
      t[mejor] = v;
      resolver();
      if (cuenta >= limite) break;
    }
    t[mejor] = 0;
  })();
  return cuenta;
}
function sdGenerar(dia) {
  const r = semilla(dia * 7919 + 13);
  const grupo = () => { const o = []; barajar([0, 1, 2], r).forEach((g) => barajar([0, 1, 2], r).forEach((x) => o.push(g * 3 + x))); return o; };
  const filas = grupo(), cols = grupo(), nums = barajar([1, 2, 3, 4, 5, 6, 7, 8, 9], r);
  const sol = [];
  filas.forEach((f) => cols.forEach((c) => sol.push(nums[(3 * (f % 3) + Math.floor(f / 3) + c) % 9])));
  const puzzle = sol.slice();
  let quitadas = 0;
  for (const i of barajar([...Array(81).keys()], r)) {
    if (quitadas >= 44) break; // 37 pistas: nivel fácil
    const v = puzzle[i];
    puzzle[i] = 0;
    if (sdContar(puzzle.slice(), 2) === 1) quitadas++; else puzzle[i] = v;
  }
  return { sol, puzzle };
}
JUEGOS.sudoku = function (cont, dia, terminar) {
  cabecera(cont, "Sudoku", "Rellena la cuadrícula: cada fila, columna y cuadro de 3×3 lleva del 1 al 9 sin repetir.");
  const { sol, puzzle } = sdGenerar(dia);
  const val = puzzle.slice();
  let sel = -1, acabado = false;
  const tabla = el("div", "sudoku tablero");
  const celdas = [];
  for (let i = 0; i < 81; i++) {
    const f = Math.floor(i / 9), c = i % 9;
    const b = el("button", "sd-celda" + (puzzle[i] ? " fija" : "") + (c % 3 === 2 && c < 8 ? " c3" : "") + (f % 3 === 2 && f < 8 ? " f3" : ""));
    b.type = "button";
    b.setAttribute("aria-label", "Fila " + (f + 1) + ", columna " + (c + 1));
    b.addEventListener("click", () => { if (!acabado) { sel = i; pintar(); } });
    celdas.push(b);
    tabla.appendChild(b);
  }
  const pad = el("div", "teclado-num");
  for (let n = 1; n <= 9; n++) {
    const t = el("button", "tecla", String(n)); t.type = "button";
    t.addEventListener("click", () => poner(n));
    pad.appendChild(t);
  }
  const borrar = el("button", "tecla borrar", "Borrar"); borrar.type = "button";
  borrar.addEventListener("click", () => poner(0));
  pad.appendChild(borrar);
  const estado = el("p", "estado");
  cont.append(tabla, pad, estado);

  function conflicto(i) {
    const v = val[i]; if (!v) return false;
    const f = Math.floor(i / 9), c = i % 9;
    for (let k = 0; k < 9; k++) {
      if (k !== c && val[f * 9 + k] === v) return true;
      if (k !== f && val[k * 9 + c] === v) return true;
    }
    const f0 = f - (f % 3), c0 = c - (c % 3);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const j = (f0 + a) * 9 + c0 + b;
      if (j !== i && val[j] === v) return true;
    }
    return false;
  }
  function pintar() {
    const sf = sel >= 0 ? Math.floor(sel / 9) : -1, sc = sel >= 0 ? sel % 9 : -1;
    celdas.forEach((b, i) => {
      b.textContent = val[i] || "";
      const f = Math.floor(i / 9), c = i % 9;
      const rel = sel >= 0 && (f === sf || c === sc || (Math.floor(f / 3) === Math.floor(sf / 3) && Math.floor(c / 3) === Math.floor(sc / 3)));
      b.classList.toggle("rel", rel && i !== sel);
      b.classList.toggle("sel", i === sel);
      b.classList.toggle("mal", !puzzle[i] && conflicto(i));
    });
  }
  function poner(n) {
    if (acabado || sel < 0 || puzzle[sel]) return;
    val[sel] = n;
    pintar();
    if (val.every((v, i) => v === sol[i])) {
      acabado = true;
      terminar(true, "¡Sudoku resuelto!");
    }
  }
  function tecla(e) {
    if (acabado) return;
    if (/^[1-9]$/.test(e.key)) poner(Number(e.key));
    else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") poner(0);
    else if (e.key.startsWith("Arrow") && sel >= 0) {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key];
      const n = sel + d;
      if (n >= 0 && n < 81 && !(Math.abs(d) === 1 && Math.floor(n / 9) !== Math.floor(sel / 9))) { sel = n; pintar(); e.preventDefault(); }
    }
  }
  document.addEventListener("keydown", tecla);
  pintar();
  return () => document.removeEventListener("keydown", tecla);
};

// ---------------------------------------------------------------- TRES EN RAYA
const TR_LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
JUEGOS.tresenraya = function (cont, dia, terminar) {
  cabecera(cont, "Tres en raya", "Tú eres la X y empiezas. Consigue tres en línea antes que la máquina.");
  const t = Array(9).fill(""), celdas = [];
  let acabado = false, turnoMaquina = false;
  const tab = el("div", "tablero-tres tablero");
  const estado = el("p", "estado", "Tu turno");
  for (let i = 0; i < 9; i++) {
    const b = el("button", "tr-celda"); b.type = "button";
    b.setAttribute("aria-label", "Casilla " + (i + 1));
    b.addEventListener("click", () => jugar(i));
    celdas.push(b); tab.appendChild(b);
  }
  cont.append(tab, estado);
  let temporizador = null;

  const ganador = () => TR_LINEAS.find((l) => t[l[0]] && t[l[0]] === t[l[1]] && t[l[0]] === t[l[2]]);
  function marcar(i, j) { t[i] = j; celdas[i].textContent = j; celdas[i].className = "tr-celda " + j; }
  function fin() {
    const l = ganador();
    if (l) {
      l.forEach((i) => celdas[i].classList.add("linea"));
      acabado = true;
      if (t[l[0]] === "X") terminar(true, "¡Has ganado!"); else terminar(false, "Esta vez ha ganado la máquina.");
      return true;
    }
    if (t.every(Boolean)) { acabado = true; terminar(false, "¡Empate!"); return true; }
    return false;
  }
  function jugar(i) {
    if (acabado || turnoMaquina || t[i]) return;
    marcar(i, "X");
    if (fin()) return;
    turnoMaquina = true; estado.textContent = "Piensa la máquina…";
    temporizador = setTimeout(() => { maquina(); turnoMaquina = false; if (!fin()) estado.textContent = "Tu turno"; }, 450);
  }
  function hueco(simbolo) { // casilla que completa una línea de `simbolo`
    for (const l of TR_LINEAS) {
      const s = l.filter((i) => t[i] === simbolo);
      const v = l.filter((i) => !t[i]);
      if (s.length === 2 && v.length === 1) return v[0];
    }
    return -1;
  }
  function maquina() { // no es invencible, para que se pueda ganar
    let i = hueco("O");
    if (i < 0 && Math.random() < 0.7) i = hueco("X");
    if (i < 0 && !t[4] && Math.random() < 0.5) i = 4;
    if (i < 0) { const libres = t.map((v, k) => (v ? -1 : k)).filter((k) => k >= 0); i = libres[Math.floor(Math.random() * libres.length)]; }
    marcar(i, "O");
  }
  return () => clearTimeout(temporizador);
};

// ---------------------------------------------------------------- WORDLE
const quitarAcentos = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
JUEGOS.wordle = function (cont, dia, terminar, datos) {
  const original = String(datos.palabra || "navidad");
  const caracteres = original.split("");
  const letrasObjetivo = quitarAcentos(original).toUpperCase().split("").filter((c) => c !== " ");
  const N = letrasObjetivo.length, INTENTOS = 6;
  cabecera(cont, "Adivina la palabra", "Tienes " + INTENTOS + " intentos. Hay " + N + " letras" + (caracteres.includes(" ") ? " (con un espacio en medio)" : "") + ".");
  const gap = 4, ancho = Math.min(cont.clientWidth || 300, 400) - 6;
  const espacios = caracteres.filter((c) => c === " ").length;
  const lado = Math.max(20, Math.min(46, Math.floor((ancho - gap * (caracteres.length - 1)) / (N + espacios * 0.45))));
  const tablero = el("div", "wd-tablero tablero");
  tablero.style.setProperty("--lado", lado + "px");
  tablero.style.setProperty("--fuente", Math.round(lado * 0.55) + "px");
  const filas = [];
  for (let r = 0; r < INTENTOS; r++) {
    const fila = el("div", "wd-fila"), cel = [];
    caracteres.forEach((c) => {
      if (c === " ") { fila.appendChild(el("div", "wd-espacio")); return; }
      const x = el("div", "wd-celda"); cel.push(x); fila.appendChild(x);
    });
    filas.push(cel); tablero.appendChild(fila);
  }
  const estado = el("p", "estado");
  const teclado = el("div", "wd-teclado teclado");
  const teclas = {};
  [["Q","W","E","R","T","Y","U","I","O","P"], ["A","S","D","F","G","H","J","K","L"], ["ENTER","Z","X","C","V","B","N","M","⌫"]].forEach((fila) => {
    const f = el("div", "wd-fila-t");
    fila.forEach((l) => {
      const b = el("button", "wd-tecla" + (l.length > 1 || l === "⌫" ? " ancha" : ""), l === "ENTER" ? "Enviar" : l);
      b.type = "button";
      b.addEventListener("click", () => pulsar(l));
      if (l.length === 1 && l !== "⌫") teclas[l] = b;
      f.appendChild(b);
    });
    teclado.appendChild(f);
  });
  cont.append(tablero, estado, teclado, el("p", "leyenda", "Rojo: letra bien colocada · Ámbar: está en otro sitio · Gris: no está"));

  let fila = 0, actual = [], acabado = false;
  function pintarFila() { filas[fila].forEach((c, i) => { c.textContent = actual[i] || ""; c.classList.toggle("lleno", !!actual[i]); }); }
  function pulsar(l) {
    if (acabado) return;
    if (l === "ENTER") return enviar();
    if (l === "⌫") { actual.pop(); estado.textContent = ""; return pintarFila(); }
    if (actual.length < N) { actual.push(l); pintarFila(); }
  }
  function enviar() {
    if (actual.length < N) { estado.textContent = "Faltan letras"; return; }
    estado.textContent = "";
    const res = Array(N).fill("no"), resto = {};
    letrasObjetivo.forEach((l, i) => { if (actual[i] === l) res[i] = "ok"; else resto[l] = (resto[l] || 0) + 1; });
    actual.forEach((l, i) => { if (res[i] !== "ok" && resto[l] > 0) { res[i] = "casi"; resto[l]--; } });
    const rango = { no: 0, casi: 1, ok: 2 };
    actual.forEach((l, i) => {
      filas[fila][i].classList.add(res[i]);
      const t = teclas[l];
      if (t) { const prev = ["no", "casi", "ok"].find((k) => t.classList.contains(k)); if (!prev || rango[res[i]] > rango[prev]) { t.classList.remove("no", "casi", "ok"); t.classList.add(res[i]); } }
    });
    if (res.every((r) => r === "ok")) { acabado = true; return terminar(true, "¡Lo has adivinado!"); }
    fila++; actual = [];
    if (fila === INTENTOS) { acabado = true; terminar(false, "Se acabaron los intentos. La palabra era «" + original + "»."); }
  }
  function tecla(e) {
    if (acabado || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") { e.preventDefault(); pulsar("ENTER"); }
    else if (e.key === "Backspace") pulsar("⌫");
    else if (/^[a-zA-ZñÑ]$/.test(e.key)) pulsar(quitarAcentos(e.key).toUpperCase());
  }
  document.addEventListener("keydown", tecla);
  return () => document.removeEventListener("keydown", tecla);
};

// ---------------------------------------------------------------- PUZZLE DESLIZANTE (8 piezas)
JUEGOS.puzzle = function (cont, dia, terminar, datos) {
  cabecera(cont, "Puzzle navideño", "Toca una pieza al lado del hueco para moverla y recompón la imagen.");
  const img = datos.imagen || "img/puzzles/arbol.svg";
  const orden = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // orden[posición] = pieza (la 8 es el hueco)
  let movs = 0, acabado = false;
  const vecinos = (p) => { const f = Math.floor(p / 3), c = p % 3, r = []; if (f > 0) r.push(p - 3); if (f < 2) r.push(p + 3); if (c > 0) r.push(p - 1); if (c < 2) r.push(p + 1); return r; };
  let hueco = 8, previo = -1;
  for (let k = 0; k < 90; k++) { // mezcla con movimientos válidos: siempre tiene solución
    const op = vecinos(hueco).filter((p) => p !== previo);
    const p = op[Math.floor(Math.random() * op.length)];
    orden[hueco] = orden[p]; orden[p] = 8; previo = hueco; hueco = p;
  }
  if (orden.every((v, i) => v === i)) { orden[8] = orden[7]; orden[7] = 8; hueco = 7; }

  const zona = el("div", "puzzle-zona tablero");
  const tabla = el("div", "puzzle");
  const modelo = el("div", "pz-modelo");
  const mini = el("div"); mini.style.backgroundImage = "url(" + img + ")";
  modelo.append(mini, document.createTextNode("Modelo"));
  zona.append(tabla, modelo);
  const estado = el("p", "estado", "Movimientos: 0");
  cont.append(zona, estado);

  const piezas = [];
  for (let id = 0; id < 9; id++) {
    const b = el("button", "pz-pieza"); b.type = "button";
    b.setAttribute("aria-label", "Pieza " + (id + 1));
    b.style.backgroundImage = "url(" + img + ")";
    b.style.backgroundPosition = ((id % 3) * 50) + "% " + (Math.floor(id / 3) * 50) + "%";
    b.addEventListener("click", () => mover(id));
    piezas.push(b); if (id < 8) tabla.appendChild(b);
  }
  function colocar() {
    orden.forEach((id, pos) => { piezas[id].style.left = (pos % 3) * 33.3333 + "%"; piezas[id].style.top = Math.floor(pos / 3) * 33.3333 + "%"; });
  }
  function mover(id) {
    if (acabado) return;
    const pos = orden.indexOf(id), h = orden.indexOf(8);
    if (!vecinos(pos).includes(h)) return;
    orden[h] = id; orden[pos] = 8; movs++;
    estado.textContent = "Movimientos: " + movs;
    colocar();
    if (orden.every((v, i) => v === i)) {
      acabado = true; tabla.classList.add("completo"); tabla.appendChild(piezas[8]); colocar();
      terminar(true, "¡Puzzle completado en " + movs + " movimientos!");
    }
  }
  colocar();
};

// ---------------------------------------------------------------- ADIVINA EL NÚMERO (1 a 13)
JUEGOS.adivina = function (cont, dia, terminar) {
  cabecera(cont, "Adivina el número", "Estoy pensando un número del 1 al 13. Te iré diciendo si es más alto o más bajo.");
  const secreto = 1 + Math.floor(Math.random() * 13);
  let intentos = 0, acabado = false;
  const grid = el("div", "num-grid opciones");
  const estado = el("p", "estado", "¿Cuál será?");
  for (let n = 1; n <= 13; n++) {
    const b = el("button", "num-btn", String(n)); b.type = "button";
    b.addEventListener("click", () => {
      if (acabado) return;
      intentos++; b.disabled = true;
      if (n === secreto) {
        acabado = true; b.classList.add("acierto"); b.disabled = false;
        terminar(true, "¡Era el " + secreto + "! Lo has conseguido en " + intentos + (intentos === 1 ? " intento." : " intentos."));
      } else estado.textContent = "El " + n + " no es. El número es más " + (secreto > n ? "alto ↑" : "bajo ↓");
    });
    grid.appendChild(b);
  }
  cont.append(grid, estado);
};

// ---------------------------------------------------------------- PIEDRA, PAPEL O TIJERA
JUEGOS.piedra = function (cont, dia, terminar) {
  cabecera(cont, "Piedra, papel o tijera", "Gana quien consiga 2 puntos primero.");
  const OP = [{ e: "✊", n: "Piedra" }, { e: "✋", n: "Papel" }, { e: "✌️", n: "Tijera" }];
  let yo = 0, ella = 0, acabado = false;
  const marcador = el("div", "marcador");
  const mYo = el("span", "", "0"), mMaq = el("span", "", "0");
  const bloqueYo = el("div"); bloqueYo.append(document.createTextNode("Tú "), mYo);
  const bloqueMaq = el("div"); bloqueMaq.append(document.createTextNode("Máquina "), mMaq);
  marcador.append(bloqueYo, bloqueMaq);
  const duelo = el("div", "duelo"); duelo.textContent = "❔ vs ❔";
  const opciones = el("div", "opciones");
  const estado = el("p", "estado", "Elige tu jugada");
  OP.forEach((o, i) => {
    const b = el("button", "op-btn", o.e); b.type = "button"; b.setAttribute("aria-label", o.n);
    b.addEventListener("click", () => jugar(i));
    opciones.appendChild(b);
  });
  cont.append(marcador, duelo, opciones, estado);
  function jugar(i) {
    if (acabado) return;
    const m = Math.floor(Math.random() * 3);
    duelo.textContent = OP[i].e + " vs " + OP[m].e;
    if (i === m) estado.textContent = "Empate, otra vez";
    else if ((i - m + 3) % 3 === 1) { yo++; mYo.textContent = yo; estado.textContent = OP[i].n + " gana a " + OP[m].n.toLowerCase() + ". ¡Punto para ti!"; }
    else { ella++; mMaq.textContent = ella; estado.textContent = OP[m].n + " gana a " + OP[i].n.toLowerCase() + ". Punto para la máquina."; }
    if (yo === 2) { acabado = true; terminar(true, "¡Has ganado la partida!"); }
    else if (ella === 2) { acabado = true; terminar(false, "La máquina ha ganado esta vez."); }
  }
};
