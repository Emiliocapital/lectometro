// Lectómetro · ventanas, avisos, recompensas, fondos y sonidos
import { $, esc, ls, nivelDe, xpDe, fmtN } from "./base.js";

let tToast;
export function toast(t) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(tToast); tToast = setTimeout(() => (el.hidden = true), 3400); }
export function modal(html, { ancho = false, alCerrar } = {}) {
  const capa = $("#capa"); capa.innerHTML = `<div class="veil" data-veil><div class="modal${ancho ? " ancho" : ""}" role="dialog" aria-modal="true">${html}</div></div>`;
  capa._alCerrar = alCerrar;
  const f = capa.querySelector("input:not([type=file]):not([type=checkbox]):not([type=radio]),textarea"); if (f && matchMedia("(min-width:700px)").matches) setTimeout(() => f.focus(), 40);
  return capa.querySelector(".modal");
}
export function cerrar() { const capa = $("#capa"); const fn = capa._alCerrar; capa._alCerrar = null; capa.innerHTML = ""; fn && fn(); }
export function confirmar(titulo, texto, boton = "Confirmar", peligro = false) {
  return new Promise((ok) => {
    modal(`<h2>${esc(titulo)}</h2><p class="muted" style="margin:0">${texto}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-no>Cancelar</button><button class="btn ${peligro ? "danger" : "primary"}" data-si>${esc(boton)}</button></div>`, { alCerrar: () => ok(false) });
    $("#capa [data-si]").onclick = () => { $("#capa")._alCerrar = null; cerrar(); ok(true); };
    $("#capa [data-no]").onclick = () => cerrar();
  });
}
document.addEventListener("click", (e) => { const v = e.target.closest("[data-veil]"); if (v && e.target === v) cerrar(); if (e.target.closest("[data-cerrar]")) cerrar(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#capa")?.innerHTML) cerrar(); });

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
    const el = document.createElement("div"); el.className = "fiesta"; el.setAttribute("role", "dialog"); el.setAttribute("aria-live", "assertive");
    el.innerHTML = `<div class="tarjeta-f"><div class="emoji" aria-hidden="true">${emoji}</div><div class="felic">¡Felicidades!</div>${numero != null ? `<div class="num-grande">${numero}</div>` : ""}<h2>${titulo}</h2>${texto ? `<p>${texto}</p>` : ""}<div class="pie-f">${pie}</div></div>`;
    document.body.appendChild(el);
    confeti(2.2); setTimeout(() => confeti(1.4, { lluvia: true }), 650);
    const fin = () => { el.style.transition = "opacity .3s"; el.style.opacity = "0"; setTimeout(() => { el.remove(); ok(); }, 300); };
    el.addEventListener("click", fin); setTimeout(() => { if (el.isConnected) fin(); }, 7000);
  });
}
export function vibrar(ms) { try { navigator.vibrate?.(ms); } catch {} }
export function contar(el) { const fin = Number(el.dataset.count) || 0; if (sinMov()) { el.textContent = fmtN(fin); return; } const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 900); el.textContent = fmtN(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }

/* ---------- desbloqueos por nivel ---------- */
export const FONDOS = [
  { k: "beige", n: "Beige", nivel: 0, d: "El fondo de siempre" },
  { k: "salvia", n: "Salvia", nivel: 1, d: "Verde suave" },
  { k: "cielo", n: "Cielo", nivel: 1, d: "Azul grisáceo claro" },
  { k: "lavanda", n: "Lavanda", nivel: 2, d: "Lila tenue" },
  { k: "durazno", n: "Durazno", nivel: 2, d: "Cálido y suave" },
  { k: "papel", n: "Papel antiguo", nivel: 3, d: "Textura de hoja vieja" },
  { k: "noche", n: "Noche", nivel: 3, d: "Oscuro para leer de noche" },
  { k: "dorado", n: "Dorado", nivel: 4, d: "Brillo que se mueve" },
];
export const DESBLOQUEOS = [
  [],
  ["Fondos Salvia y Cielo", "Marco pastel en tu foto"],
  ["Fondos Lavanda y Durazno", "Mapa de calor de tu año lector", "Sonido de lluvia para concentrarte"],
  ["Fondos Papel antiguo y Noche", "Sonidos de chimenea y cafetería", "Tarjeta para compartir estilo revista"],
  ["Fondo Dorado animado", "Marco legendario animado", "Corona en tu perfil y en la liga"],
];
export const nivelActual = () => nivelDe(xpDe()).i;
export function aplicarFondo() {
  let f = ls.get("lm-fondo", "beige"); const fo = FONDOS.find((x) => x.k === f);
  if (!fo || fo.nivel > nivelActual()) f = "beige";
  document.documentElement.dataset.fondo = f;
  document.documentElement.dataset.theme = f === "noche" ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#F1EADF");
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
