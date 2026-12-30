// Lectómetro · ventanas, avisos, recompensas, fondos y sonidos
import { $, $$, esc, ls, nivelDe, xpDe, fmtN, S } from "./base.js";

let tToast, tVoz;
const callar = () => { clearTimeout(tVoz); $$(".voz").forEach((v) => (v.textContent = "")); };
/* Lo que oye un lector de pantalla. Con una ventana abierta solo existe lo que está dentro de ella: el aviso se dice en la que quedó al frente. La zona nace vacía y se llena después, para que se oiga siempre y una sola vez */
export function decir(t) {
  callar(); tVoz = setTimeout(() => {
    const z = $(".fiesta") || $("#capa .modal") || $("#foco") || document.body; let v = [...z.children].find((x) => x.className === "voz");
    if (!v) { v = document.createElement("div"); v.className = "voz"; v.setAttribute("role", "status"); z.append(v); }
    tVoz = setTimeout(() => { v.textContent = t; tVoz = setTimeout(callar, 5000); }, 150);
  }, 60);
}
export function toast(t) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(tToast); tToast = setTimeout(() => (el.hidden = true), 3400); decir(t); }

/* Al volver a dibujar una zona desaparece el control que tenía el foco, y quien usa teclado o lector de pantalla regresaría al principio de la página. recordarFoco() anota cuál era y entrega cómo volver: a él, a su copia nueva o al principio de su zona. Un campo no se vuelve a enfocar, porque abriría el teclado del teléfono (salvo la nota que se está escribiendo) */
let ultimo = null; // último control con foco: el botón que se apaga mientras guarda lo pierde sin avisar
document.addEventListener("focusin", (e) => (ultimo = e.target));
document.addEventListener("pointerdown", (e) => { if (!ultimo?.contains(e.target)) ultimo = null; }, true);
const sinFoco = () => !document.activeElement || document.activeElement === document.body, senas = (e) => [e.id, e.getAttribute("href"), JSON.stringify(e.dataset)].join();
export function recordarFoco() {
  const a = sinFoco() ? ultimo : document.activeElement; if (!a) return () => false;
  const z = a.closest("#main,#rail,#tabs,#foco")?.id, campo = a.matches("input,textarea,select") && !(z === "foco" && a.value), s = senas(a), pos = a.tagName === "TEXTAREA" ? a.selectionStart : null;
  const copias = () => (z && a.id !== z && !campo ? $$(`#${z} ${a.tagName}`).filter((e) => senas(e) === s) : []), k = copias().indexOf(a);
  return () => {
    if (!sinFoco()) return true;
    const l = copias(), e = a.isConnected ? a : l[k] || l[0] || (z && ($("#" + z) || $("#main"))); if (!e) return false;
    e.focus({ preventScroll: true }); if (pos !== null && e !== a && e.tagName === "TEXTAREA") e.setSelectionRange(pos, pos); return document.activeElement === e;
  };
}
export const recuperarFoco = () => recordarFoco()(); // al volver a encender un botón después de un error
const regresar = (volver) => volver() || $("#main")?.focus({ preventScroll: true });

let movida = 0, previo = null; // cuándo se abrió o cerró una ventana y cómo regresar a donde estaba el foco
/* El segundo toque de un doble toque no debe caer en lo que apareció debajo */
document.addEventListener("click", (e) => { if (e.isTrusted && e.detail && Date.now() - movida < 320) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
/* fija: no se cierra con un toque afuera ni con Escape; para lo que no se vuelve a mostrar */
export function modal(html, { ancho = false, alCerrar, fija = false } = {}) {
  movida = Date.now(); const aviso = $("#toast"); if (aviso) aviso.hidden = true; callar();
  const capa = $("#capa"), fiesta = $(".fiesta"); if (!capa.querySelector(".modal")) previo = fiesta?._volver || recordarFoco(); capa.innerHTML = `<div class="veil" data-veil><div class="modal${ancho ? " ancho" : ""}" role="dialog" aria-modal="true">${html}</div></div>`;
  capa._alCerrar = alCerrar; capa._fija = fija;
  const m = capa.querySelector(".modal"), f = capa.querySelector("input:not([type=file]):not([type=checkbox]):not([type=radio]),textarea");
  // Su nombre para el lector de pantalla: el título y, si lo lleva encima, el rótulo pequeño
  const nombre = [...m.querySelectorAll(".eyebrow,h2")].slice(0, 2).filter((x, k, l) => !k || l[0].tagName !== "H2").map((x) => x.textContent.trim()).filter(Boolean).join(". "); if (nombre) m.setAttribute("aria-label", nombre);
  m.tabIndex = -1; if (fiesta) return m; // quedó debajo de una celebración: recibe el foco cuando esa se cierre
  if (f && matchMedia("(min-width:700px)").matches) setTimeout(() => f.focus(), 40); else m.focus({ preventScroll: true });
  return m;
}
export function cerrar() { if ($("#capa .modal")) movida = Date.now(); const capa = $("#capa"); const fn = capa._alCerrar; capa._alCerrar = null; capa.innerHTML = ""; if (previo) regresar(previo); previo = null; fn && fn(); }
export function confirmar(titulo, texto, boton = "Confirmar", peligro = false) {
  return new Promise((ok) => {
    modal(`<h2>${esc(titulo)}</h2><p class="muted" style="margin:0">${texto}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-no>Cancelar</button><button class="btn ${peligro ? "danger" : "primary"}" data-si>${esc(boton)}</button></div>`, { alCerrar: () => ok(false) });
    $("#capa [data-si]").onclick = () => { $("#capa")._alCerrar = null; cerrar(); ok(true); };
    $("#capa [data-no]").onclick = () => cerrar();
  });
}
document.addEventListener("click", (e) => { const v = e.target.closest("[data-veil]"); if (v && e.target === v && !$("#capa")._fija) cerrar(); if (e.target.closest("[data-cerrar]")) cerrar(); });
/* Con teclado también se cierra la celebración, y solo ella: la ventana que quedó debajo sigue ahí */
document.addEventListener("keydown", (e) => {
  const f = $(".fiesta"); if (!f) { if (e.key === "Escape" && $("#capa")?.innerHTML && !$("#capa")._fija) cerrar(); return; }
  if (["Escape", "Enter", " "].includes(e.key)) { e.preventDefault(); if (!e.repeat) f.click(); }
});
/* Con una ventana, la pantalla de lectura o una celebración abierta, Tab se queda dentro de ella */
document.addEventListener("keydown", (e) => {
  const m = e.key === "Tab" && ($(".fiesta") || $("#capa .modal") || $("#foco")); if (!m) return;
  const f = [...m.querySelectorAll("a[href],button:not(:disabled),input:not([type=hidden]):not(:disabled),select,textarea,summary")].filter((x) => x.offsetParent), k = f.indexOf(document.activeElement);
  if (f.length && (e.shiftKey ? k <= 0 : k < 0 || k === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
});

const sinMov = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };
export function confeti(fuerza = 1, { lluvia = false } = {}) {
  if (sinMov()) return;
  let c = $("#confeti"); if (!c) { c = document.createElement("canvas"); c.id = "confeti"; document.body.appendChild(c); }
  const dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr; const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cs = getComputedStyle(document.documentElement), col = ["--p1", "--p2", "--p3", "--p4", "--p5", "--p6", "--accent", "--warm", "--nv4"].map((v) => cs.getPropertyValue(v).trim());
  const formas = ["rect", "rect", "circ", "estrella", "cinta"];
  const nace = (desde) => ({ x: desde === "izq" ? -10 : desde === "der" ? W + 10 : lluvia ? Math.random() * W : W / 2 + (Math.random() - 0.5) * W * 0.3, y: lluvia ? -20 - Math.random() * H * 0.5 : desde ? H * 0.75 : H * 0.55, vx: desde === "izq" ? 6 + Math.random() * 9 : desde === "der" ? -6 - Math.random() * 9 : (Math.random() - 0.5) * (lluvia ? 2 : 15), vy: lluvia ? 2 + Math.random() * 3 : -(0.5 + Math.random() * 0.5) * Math.sqrt(2 * 0.33 * H * (desde ? 0.75 : 0.55)), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25, w: 6 + Math.random() * 8, h: 3 + Math.random() * 6, c: col[Math.floor(Math.random() * col.length)], f: formas[Math.floor(Math.random() * formas.length)], osc: Math.random() * 6 });
  const n = Math.round(140 * fuerza), P = lluvia ? [...Array(n)].map(() => nace()) : [...Array(Math.round(n * 0.4))].map(() => nace()).concat([...Array(Math.round(n * 0.3))].map(() => nace("izq")), [...Array(Math.round(n * 0.3))].map(() => nace("der")));
  const estrella = (r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); };
  const dur = lluvia ? 260 : 190; let t = 0;
  (function paso() {
    x.clearRect(0, 0, W, H);
    P.forEach((p) => { p.vy += lluvia ? 0.05 : 0.33; p.vx *= 0.99; p.x += p.vx + Math.sin((t + p.osc * 10) / 12) * (lluvia ? 0.8 : 0.3); p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, Math.min(1, (dur - t) / 40)); if (p.f === "circ") { x.beginPath(); x.arc(0, 0, p.w / 2.2, 0, 7); x.fill(); } else if (p.f === "estrella") estrella(p.w / 1.4); else if (p.f === "cinta") { x.scale(1, Math.cos(t / 6 + p.osc)); x.fillRect(-p.w, -1.5, p.w * 2, 3); } else { x.scale(1, Math.cos(t / 8 + p.osc)); x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } x.restore(); });
    if (++t < dur) requestAnimationFrame(paso); else x.clearRect(0, 0, W, H);
  })();
  vibrar(fuerza > 1 ? [40, 60, 40] : 30);
}
const ORD = ["", "primer", "segundo", "tercer", "cuarto", "quinto", "sexto", "séptimo", "octavo", "noveno", "décimo", "undécimo", "duodécimo"];
export const ordinal = (n) => (ORD[n] ? ORD[n] + " libro" : `libro número ${n}`);
export function celebracion({ emoji = "🎉", titulo, texto = "", numero = null, pie = "Toca para continuar" }) {
  return new Promise((ok) => {
    document.querySelector(".fiesta")?.remove();
    const el = document.createElement("div"), volver = recordarFoco(); el.className = "fiesta"; el._volver = volver; el.tabIndex = -1; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = `<div class="tarjeta-f"><div class="emoji" aria-hidden="true">${emoji}</div><div class="felic">¡Felicidades!</div>${numero != null ? `<div class="num-grande">${numero}</div>` : ""}<h2>${titulo}</h2>${texto ? `<p>${texto}</p>` : ""}<button type="button" class="pie-f">${pie}</button></div>`;
    el.setAttribute("aria-label", [[...el.querySelectorAll(".felic,.num-grande,h2")].map((x) => x.textContent).join(" "), el.querySelector("p")?.textContent].filter(Boolean).join(". "));
    document.body.appendChild(el); el.focus({ preventScroll: true });
    confeti(2.2); setTimeout(() => confeti(1.4, { lluvia: true }), 650);
    let ya = false; const fin = () => { if (ya) return; ya = true; el.style.transition = "opacity .3s"; el.style.opacity = "0"; setTimeout(() => { const m = $("#capa .modal"); el.remove(); if (m) m.focus({ preventScroll: true }); else regresar(volver); ok(); }, 300); };
    el.addEventListener("click", fin); setTimeout(() => { if (el.isConnected) fin(); }, 7000);
  });
}
export function vibrar(ms) { try { navigator.vibrate?.(ms); } catch {} }
export function contar(el) { const fin = Number(el.dataset.count) || 0; if (sinMov()) { el.textContent = fmtN(fin); return; } const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 900); el.textContent = fmtN(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }

/* ---------- desbloqueos por nivel ---------- */
/* m: muestra; marca: paletas nuevas, las que puede llevar un tema del mes */
const tira = (...c) => `linear-gradient(90deg,${c.map((x, k) => `${x} ${(k * 100) / c.length}% ${((k + 1) * 100) / c.length}%`).join(",")})`;
export const FONDOS = [
  { k: "vino", n: "Vino", nivel: 0, d: "Vino sobre azul cielo", marca: 1, m: tira("#4C0C29", "#DDECFA", "#E5A3AD") },
  { k: "beige", n: "Beige", nivel: 0, d: "El color de antes", m: "#F1EADF" },
  { k: "trueno", n: "Cielo y trueno", nivel: 1, d: "Azules de tormenta", marca: 1, m: tira("#434F70", "#9AA7C0", "#E5E0D1") },
  { k: "peonia", n: "Peonía", nivel: 1, d: "Rosa con ciruela", marca: 1, m: tira("#E5A3AD", "#F8DFE3", "#4C0C29") },
  { k: "salvia", n: "Salvia", nivel: 1, d: "Verde suave", m: "#E7EDE4" },
  { k: "cielo", n: "Cielo", nivel: 1, d: "Azul grisáceo claro", m: "#E6ECF1" },
  { k: "olivo", n: "Olivo y limón", nivel: 2, d: "Verde seco y amarillo", marca: 1, m: tira("#83854E", "#EACE94", "#E5E0D1") },
  { k: "bambu", n: "Bambú y ciprés", nivel: 2, d: "Verdes de jardín", marca: 1, m: tira("#667436", "#C6C954", "#FFEC8E") },
  { k: "lavanda", n: "Lavanda", nivel: 2, d: "Lila tenue", m: "#ECE8F3" },
  { k: "durazno", n: "Durazno", nivel: 2, d: "Cálido y suave", m: "#F5E9E1" },
  { k: "mora", n: "Mora y crisantemo", nivel: 3, d: "Vino oscuro para la noche", marca: 1, m: tira("#621E3E", "#D9828D", "#3E1027") },
  { k: "papel", n: "Papel antiguo", nivel: 3, d: "Textura de hoja vieja", m: "#EFE3CC" },
  { k: "noche", n: "Noche", nivel: 3, d: "Oscuro para leer de noche", m: "#1D222A" },
  { k: "ylang", n: "Ylang ylang", nivel: 4, d: "Amarillo de flor", marca: 1, m: tira("#FFEC8E", "#EACE94", "#D9828D") },
  { k: "dorado", n: "Dorado", nivel: 4, d: "Brillo que se mueve", m: "linear-gradient(120deg,#F3EAD3,#EFE0BA,#F7EFD9)" },
];
export const DESBLOQUEOS = [
  [],
  ["Bingo grande de 25 casillas", "Colores Cielo y trueno, Peonía, Salvia y Cielo", "Marco pastel en tu foto"],
  ["Resumen de cada mes", "Mapa de calor de tu año lector", "Colores Olivo y limón, Bambú y ciprés, Lavanda y Durazno", "Sonido de lluvia"],
  ["Cambiar una casilla del bingo al mes", "Tarjeta para compartir estilo revista", "Colores Mora y crisantemo, Papel antiguo y Noche", "Sonidos de chimenea y cafetería"],
  ["Proponer el tema del mes para que toda la comunidad vote", "Colores Ylang ylang y Dorado", "Marco legendario y corona"],
];
export const nivelActual = () => (S.yo?.admin ? 4 : nivelDe(xpDe()).i); // quien creó la app tiene todo abierto; su XP y su lugar en la liga siguen siendo los reales
export function aplicarFondo() {
  let f = ls.get("lm-fondo", "vino"); const fo = FONDOS.find((x) => x.k === f);
  if (!fo || (fo.nivel > nivelActual() && S.tema?.paleta !== f)) f = "vino"; // los colores del tema del mes los puede usar cualquiera mientras dure
  document.documentElement.dataset.fondo = f;
  document.documentElement.dataset.theme = f === "noche" || f === "mora" ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#DDECFA");
}
export const marcoClase = (nivel) => (nivel >= 4 ? "marco-leyenda" : nivel >= 1 ? "marco-pastel" : "");

/* ---------- sonidos de ambiente (generados, sin archivos) ---------- */
let ctx = null, nodo = null;
export const SONIDOS = [{ k: "lluvia", n: "Lluvia", nivel: 2 }, { k: "chimenea", n: "Chimenea", nivel: 3 }, { k: "cafe", n: "Cafetería", nivel: 3 }];
export function sonar(tipo) {
  pararSonido(); if (!tipo) return;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  const sr = ctx.sampleRate, len = sr * 4, buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (tipo === "lluvia") { d[i] = w * 0.35; }
    else if (tipo === "chimenea") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2 + (Math.random() < 0.0004 ? (Math.random() - 0.5) * 1.6 : 0); }
    else { last = (last + 0.05 * w) / 1.05; d[i] = last * 2.4 + Math.sin(i / sr * 2 * Math.PI * 180) * 0.004 * Math.random(); }
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filt = ctx.createBiquadFilter(); filt.type = tipo === "lluvia" ? "highpass" : "lowpass"; filt.frequency.value = tipo === "lluvia" ? 900 : tipo === "chimenea" ? 700 : 1400;
  const g = ctx.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(tipo === "lluvia" ? 0.25 : 0.5, ctx.currentTime + 1.2);
  src.connect(filt).connect(g).connect(ctx.destination); src.start(); nodo = { src, g };
}
export function pararSonido() { if (nodo) { try { nodo.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4); const s = nodo.src; setTimeout(() => s.stop(), 450); } catch {} nodo = null; } }

/* ---------- foto a dataURL comprimido ---------- */
export function comprimir(file, max = 600, q = 0.82) {
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); let out = c.toDataURL("image/jpeg", q); if (out.length > 380000) out = c.toDataURL("image/jpeg", 0.6); ok(out); };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error("No se pudo leer la imagen.")); };
    img.src = url;
  });
}
