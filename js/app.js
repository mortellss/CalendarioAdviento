// ---------- Utilidades ----------
const $ = (id) => document.getElementById(id);
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (e) { return def; } };
const parametros = new URLSearchParams(location.search);

// ---------- Modo programadora ----------
// Solo funciona abriendo la web en tu ordenador (Live Server, localhost, tu red local).
// En la web publicada (Vercel) se ignora por completo: ahí manda siempre la fecha real.
const ES_LOCAL = location.protocol === "file:" ||
  /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/.test(location.hostname);
const MODO_PROGRAMADORA = ES_LOCAL;
const SIMULAR_TODOS = MODO_PROGRAMADORA && parametros.get("todos") === "1";

if (MODO_PROGRAMADORA && parametros.get("reiniciar") === "1") {
  try {
    ["adv_abiertas", "adv_pegatinas"].forEach((k) => localStorage.removeItem(k));
    parametros.delete("reiniciar");
    const q = parametros.toString();
    history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash);
  } catch (e) { console.error("No se pudo reiniciar el progreso.", e); }
}

// Fecha actual. En modo programadora, ?prueba=15 simula el 15 de diciembre.
function hoy() {
  const p = MODO_PROGRAMADORA ? Number(parametros.get("prueba")) : 0;
  return p ? new Date(ANIO, 11, p, 12) : new Date();
}
function diaDeHoy() { // 1-31 si estamos en diciembre del año del calendario; si no, 0
  const f = hoy();
  return f.getFullYear() === ANIO && f.getMonth() === 11 ? f.getDate() : 0;
}
function puedeAbrir(dia, yaAbierta) {
  if (SIMULAR_TODOS || yaAbierta) return true; // las ya abiertas se pueden volver a leer
  const h = diaDeHoy();
  return SOLO_DIA_ACTUAL ? h === dia : h >= dia;
}

function prepararBarraProgramadora() {
  if (!MODO_PROGRAMADORA) return;
  $("barraProgramadora").hidden = false;
  const sel = $("devDia");
  sel.add(new Option("fecha real", ""));
  for (let d = 1; d <= 25; d++) sel.add(new Option(d + " de diciembre", String(d)));
  sel.value = parametros.get("prueba") || "";
  $("devTodos").checked = SIMULAR_TODOS;
  const recargar = (cambios) => {
    const p = new URLSearchParams(location.search);
    Object.entries(cambios).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    location.search = p.toString();
  };
  sel.addEventListener("change", () => recargar({ prueba: sel.value }));
  $("devTodos").addEventListener("change", (e) => recargar({ todos: e.target.checked ? "1" : "" }));
  $("devReiniciar").addEventListener("click", () => recargar({ reiniciar: "1" }));
}
prepararBarraProgramadora();

$("entrarRegalos").addEventListener("click", mostrarPanel);

// ---------- Calendario ----------
function mostrarPanel() {
  $("bienvenida").hidden = true;
  $("panel").hidden = false;
  animarEntradaCalendario();
  dibujarRejilla();
  actualizarBotonColeccion();
}

let diaPintado = null;
function dibujarRejilla() {
  const abiertas = leer("adv_abiertas", []);
  const rejilla = $("rejilla");
  rejilla.innerHTML = "";
  const h = diaDeHoy();
  diaPintado = hoy().toDateString();

  DIAS.forEach((d) => {
    const abierta = abiertas.includes(d.dia);
    const libre = puedeAbrir(d.dia, abierta);
    const esHoy = d.dia === h;
    const caja = document.createElement("button");
    caja.className = "caja" + (libre ? "" : " bloqueada") + (abierta ? " abierta" : "") + (esHoy ? " dia-hoy" : "");
    caja.setAttribute("aria-label", esHoy ? "Caja de hoy, día " + d.dia : libre ? "Abrir el día " + d.dia : "Día " + d.dia + ", bloqueado");
    caja.innerHTML = '<span class="tapa"></span><span class="cuerpo"><span class="num">' + d.dia + "</span></span>" +
      (libre ? "" : '<span class="candado">🔒</span>');
    caja.addEventListener("click", () => pulsarCaja(d, caja, libre));
    rejilla.appendChild(caja);
  });

  let msg;
  if (SIMULAR_TODOS) msg = "Modo programadora: todas las cajas desbloqueadas.";
  else if (h === 0 && hoy() < new Date(ANIO, 11, 1)) msg = "Las cajas se abren a partir del 1 de diciembre.";
  else if (h === 0 || h > 24) msg = "El calendario ha terminado. ¡Feliz Navidad!";
  else msg = "Hoy es " + h + " de diciembre." + (SOLO_DIA_ACTUAL ? " Solo se puede abrir la caja de hoy." : "");
  $("mensajeHoy").textContent = msg;
}
// Si la página se queda abierta pasada la medianoche, se actualiza sola
setInterval(() => { if (!$("panel").hidden && hoy().toDateString() !== diaPintado) dibujarRejilla(); }, 30000);

function pulsarCaja(d, caja, libre) {
  if (!libre) {
    const h = diaDeHoy();
    $("mensajeHoy").textContent = (h > d.dia && SOLO_DIA_ACTUAL)
      ? "Esta caja solo se podía abrir el " + d.dia + " de diciembre."
      : "Esta caja se abre el " + d.dia + " de diciembre.";
    caja.classList.remove("tiembla"); void caja.offsetWidth; caja.classList.add("tiembla");
    return;
  }
  const primeraVez = !caja.classList.contains("abierta");
  caja.classList.add("abierta");
  caja.classList.add("tapa-abierta");
  cajaActiva = caja;
  if (primeraVez) {
    confeti(caja);
    const abiertas = leer("adv_abiertas", []);
    abiertas.push(d.dia);
    guardar("adv_abiertas", abiertas);
  }
  setTimeout(() => irAlJuego(d), primeraVez ? 900 : 0);
}

// ---------- Ventana: carta -> mini juego -> regalo -> pegatina ----------
let limpiarJuego = () => {};
let regaloEnCurso = null; // día cuyo regalo está a la vista: al cerrarlo se recoge la pegatina
const tienePegatina = (dia) => leer("adv_pegatinas", []).includes(dia);
const sinRegalo = (d) => !d.regalo || d.regalo.tipo === "ninguno";

function vista(o) {
  limpiarJuego(); limpiarJuego = () => {};
  regaloEnCurso = null;
  if (!$("nieve").childElementCount) iniciarNieve();
  $("modalEtiqueta").textContent = o.etiqueta || "";
  const t = $("modalTexto");
  t.textContent = o.texto || "";
  t.classList.toggle("centro", !!o.centro);
  ["modalJuego", "modalResultado", "modalExtra", "modalPegatina", "modalReintentar", "modalOmitir"].forEach((id) => { $(id).hidden = true; });
  $("modalJuego").className = "juego";
  $("modalJuego").replaceChildren(); $("modalExtra").replaceChildren(); $("modalResultado").textContent = "";
  $("modal").querySelector(".papel").classList.toggle("en-juego", !!o.juego);
  const b = $("modalBtn");
  b.hidden = !o.boton;
  b.textContent = o.boton || "";
  b.onclick = o.accion || null;
  $("modal").hidden = false;
  $("modal").querySelector(".papel").scrollTop = 0;
}

function abrirCarta(d) {
  vista({
    etiqueta: "Carta del día " + d.dia,
    texto: d.carta,
    boton: sinRegalo(d) ? "Cerrar" : "Ver mi regalo",
    accion: () => abrirRegalo(d)
  });
  if (sinRegalo(d)) regaloEnCurso = d; // día 11: la carta es lo último, cerrarla también da la pegatina
}
function irAlJuego(d) {
  if (!d.juego || !JUEGOS[d.juego]) return abrirCarta(d);
  jugar(d);
}
// Al cerrar el regalo se recoge siempre la pegatina del día (si aún no la tenía)
function cerrarRegalo(d) {
  if (tienePegatina(d.dia)) cerrarModal(); else abrirPegatina(d);
}
// Cerrar con la X, pulsando fuera o con Escape también cuenta como cerrar el regalo
function cerrarPorUsuario() {
  if (regaloEnCurso) cerrarRegalo(regaloEnCurso); else cerrarModal();
}
function jugar(d) {
  vista({ etiqueta: "Mini juego del día " + d.dia, juego: true });
  const cont = $("modalJuego");
  cont.hidden = false;
  const omitir = $("modalOmitir");
  omitir.hidden = false;
  omitir.onclick = () => abrirCarta(d);
  const terminar = (gano, mensaje) => {
    cont.classList.add("terminado");
    omitir.hidden = true;
    const r = $("modalResultado");
    r.hidden = false; r.textContent = mensaje; r.className = "resultado " + (gano ? "gana" : "pierde");
    const b = $("modalBtn");
    b.hidden = false; b.textContent = "Ver mi carta"; b.onclick = () => abrirCarta(d);
    if (!gano) { const re = $("modalReintentar"); re.hidden = false; re.onclick = () => jugar(d); }
    r.scrollIntoView({ block: "nearest" });
  };
  limpiarJuego = JUEGOS[d.juego](cont, d.dia, terminar, d) || (() => {});
}

function abrirRegalo(d) {
  if (sinRegalo(d)) return cerrarRegalo(d);
  const r = d.regalo;
  const o = { etiqueta: "Tu regalo de hoy", boton: "Cerrar", accion: () => cerrarRegalo(d) };
  if (r.tipo === "cuandoNosVeamos") { o.texto = TEXTO_CUANDO_NOS_VEAMOS; o.centro = true; }
  if (r.tipo === "spotify") { o.texto = "Puedes añadir las canciones que quieras :) (pero que sean navideñas)"; o.centro = true; }
  vista(o);
  regaloEnCurso = d;
  const extra = construirRegalo(r);
  if (extra) { $("modalExtra").appendChild(extra); $("modalExtra").hidden = false; }
}

function botonEnlace(url, texto, avisoFalta) {
  const f = document.createDocumentFragment();
  if (/^https?:\/\//i.test(url || "")) {
    const a = el("a", "btn enlace-regalo", texto);
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    f.appendChild(a);
  } else if (MODO_PROGRAMADORA) f.appendChild(el("p", "nota-dev", avisoFalta));
  return f;
}
function construirRegalo(r) {
  const c = document.createElement("div");
  switch (r.tipo) {
    case "spotify":
      c.appendChild(botonEnlace(r.url, "Abrir la playlist en Spotify", "Falta la URL de Spotify (campo url del día 2 en contenido.js)."));
      return c;
    case "enlace":
      c.appendChild(botonEnlace(r.url, r.texto || "Abrir enlace", "Falta el enlace (campo url en contenido.js)."));
      return c;
    case "poema":
      if (r.titulo) c.appendChild(el("h3", "poema-titulo", r.titulo));
      c.appendChild(el("p", "poema", r.texto || ""));
      return c;
    case "foto": {
      const img = el("img", "foto");
      img.alt = r.pie || "Foto del regalo";
      img.src = r.src || "";
      img.addEventListener("error", () => {
        img.replaceWith(MODO_PROGRAMADORA ? el("div", "foto-falta", "Falta la foto: guarda la imagen como «" + (r.src || "img/...") + "».") : document.createComment("sin foto"));
      });
      c.appendChild(img);
      if (r.pie) c.appendChild(el("p", "pie-foto", r.pie));
      return c;
    }
    case "vale": {
      const v = el("div", "vale");
      v.append(el("h3", "", "VALE"), el("p", "", r.texto || ""));
      c.appendChild(v);
      return c;
    }
    default:
      return null; // "cuandoNosVeamos" ya se muestra como texto
  }
}

// ---------- Pegatinas ----------
function htmlPegatina(p) {
  return p.imagen ? '<img src="' + p.imagen + '" alt="">' : "<span>" + p.emoji + "</span>";
}
function abrirPegatina(d) {
  const p = PEGATINAS[d.dia - 1];
  const ganadas = leer("adv_pegatinas", []);
  if (!ganadas.includes(d.dia)) { ganadas.push(d.dia); guardar("adv_pegatinas", ganadas); }
  actualizarBotonColeccion();
  vista({ etiqueta: "¡Nueva pegatina!", boton: "Guardar en mi colección", accion: cerrarModal });
  $("modalPegatina").innerHTML = '<div class="peg">' + htmlPegatina(p) + "</div>";
  $("modalPegatina").hidden = false;
  confeti($("modalPegatina"));
}
function actualizarBotonColeccion() {
  $("btnColeccion").textContent = "Mi colección (" + leer("adv_pegatinas", []).length + "/" + PEGATINAS.length + ")";
}
function mostrarColeccion() {
  const ganadas = leer("adv_pegatinas", []);
  $("contadorPegatinas").textContent = ganadas.length + " de " + PEGATINAS.length + " pegatinas";
  const rejilla = $("rejillaPegatinas");
  rejilla.innerHTML = "";
  PEGATINAS.forEach((p, i) => {
    const dia = i + 1, tiene = ganadas.includes(dia);
    const b = document.createElement("div");
    b.className = "peg-slot" + (tiene ? "" : " vacia");
    b.setAttribute("role", "img");
    b.setAttribute("aria-label", tiene ? p.nombre : "Pegatina por descubrir");
    b.innerHTML = tiene ? '<div class="peg">' + htmlPegatina(p) + "</div>" : "?";
    rejilla.appendChild(b);
  });
  $("panel").hidden = true;
  $("coleccion").hidden = false;
  window.scrollTo(0, 0);
}
$("btnColeccion").addEventListener("click", mostrarColeccion);
$("volverCalendario").addEventListener("click", () => {
  $("coleccion").hidden = true;
  $("panel").hidden = false;
});

let cajaActiva = null;
function cerrarModal() {
  limpiarJuego(); limpiarJuego = () => {};
  $("modal").hidden = true;
  $("nieve").replaceChildren();
  cajaActiva?.classList.remove("tapa-abierta");
  cajaActiva = null;
}
$("modalCerrar").addEventListener("click", cerrarPorUsuario);
// Pulsar fuera de la ventana o Escape cierran, salvo durante un juego (para no perder la partida sin querer)
const enJuego = () => $("modal").querySelector(".papel").classList.contains("en-juego");
$("modal").addEventListener("click", (e) => e.target === $("modal") && !enJuego() && cerrarPorUsuario());
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("modal").hidden && !enJuego()) cerrarPorUsuario(); });

// ---------- Nieve y confeti ----------
function iniciarNieve() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const nieve = $("nieve");
  crearCopos(nieve);
}

function animarEntradaCalendario() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const nieve = document.createElement("div");
  nieve.className = "nieve nieve-entrada";
  nieve.setAttribute("aria-hidden", "true");
  document.body.appendChild(nieve);
  crearCopos(nieve, true);
  setTimeout(() => nieve.remove(), 15000);
}

function crearCopos(nieve, unaVez = false) {
  for (let i = 0; i < 36; i++) {
    const copo = document.createElement("span");
    copo.className = "copo";
    copo.textContent = "\u2744";
    copo.style.setProperty("--left", Math.random() * 100 + "%");
    copo.style.setProperty("--size", 10 + Math.random() * 12 + "px");
    copo.style.setProperty("--duration", 7 + Math.random() * 8 + "s");
    copo.style.setProperty("--delay", unaVez ? "0s" : -Math.random() * 12 + "s");
    copo.style.setProperty("--drift", Math.random() * 60 - 30 + "px");
    copo.style.setProperty("--opacity", .35 + Math.random() * .55);
    if (unaVez) copo.style.animationIterationCount = "1";
    nieve.appendChild(copo);
  }
}

function confeti(caja) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = caja.getBoundingClientRect();
  const colores = ["#E8A33D", "#B3171F", "#F6C76B", "#E0545B", "#FFFFFF"];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement("span");
    p.className = "confeti";
    p.style.left = r.left + r.width / 2 + "px";
    p.style.top = r.top + r.height / 2 + "px";
    p.style.background = colores[i % colores.length];
    document.body.appendChild(p);
    const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 90;
    p.animate([
      { transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist + 60}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
    ], { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => p.remove();
  }
}
