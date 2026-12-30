// Lectómetro · motor de animación propio: reloj, curvas y un dibujante 3D de hojas de papel sobre canvas. Sin bibliotecas.
// Una hoja es una tira de papel cortada en rebanadas: cada una tiene su ángulo, se proyecta con perspectiva y recibe luz según hacia dónde mira.
import { crear3d, polvo } from "./motor3d.js";
import { hojeo, caida } from "./papel.js";
const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (t) => { t = lim(t); return t * t * t * (t * (t * 6 - 15) + 10); }, tramo = (t, a, b) => lim((t - a) / (b - a));
export const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- geometría: probada aparte, no toca la pantalla ---------- */
/* ang: 0 = acostada a la derecha, π = acostada a la izquierda. Devuelve los cortes ya proyectados: x, escala y luz */
export function perfil(ancho, ang, { cortes = 26, foco = 1100, comba = 1 } = {}) {
  const r = [{ x: 0, k: 1, luz: 1 }], paso = ancho / cortes; let X = 0, Z = 0;
  for (let i = 0; i < cortes; i++) {
    const s = (i + 0.5) / cortes, a = lim(ang - Math.sin(ang) * comba * (s - 0.35) * 0.9, 0, PI); // la orilla libre se queda atrás, como papel de verdad
    X += Math.cos(a) * paso; Z += Math.sin(a) * paso; const k = foco / (foco - Math.min(Z, foco * 0.6)); r.push({ x: X * k, k, luz: 0.62 + 0.38 * Math.abs(Math.cos(a - 0.25)) });
  }
  return r;
}

/* ---------- dibujante ---------- */
function pintarHoja(c, cara, reverso, x0, y0, w, h, ang, op) {
  const p = perfil(w, ang, op), n = p.length - 1, medio = y0 + h / 2;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[i + 1], dx = b.x - a.x; if (Math.abs(dx) < 0.05) continue;
    const frente = dx > 0, t = frente ? cara : reverso, k = (a.k + b.k) / 2, sw = t.width / n, sx = frente ? i * sw : t.width - (i + 1) * sw, x = x0 + Math.min(a.x, b.x), an = Math.abs(dx) + 0.7, al = h * k, y = medio - al / 2;
    c.drawImage(t, sx, 0, sw, t.height, x, y, an, al); const luz = (a.luz + b.luz) / 2; if (luz < 0.985) { c.fillStyle = `rgba(48,8,26,${((1 - luz) * 0.75).toFixed(3)})`; c.fillRect(x, y, an, al); }
  }
}
const lienzo = (w, h, f) => { const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); f(c.getContext("2d"), c.width, c.height); return c; };
/* Grano: ruido procedural en un mosaico chico que se repite */
let mosaico = null;
const grano = () => (mosaico ||= lienzo(96, 96, (c) => { const d = c.createImageData(96, 96); let z = 7; for (let i = 0; i < d.data.length; i += 4) { z = (z * 16807) % 2147483647; const v = z % 100 < 50 ? 60 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = (z >> 8) % 16; } c.putImageData(d, 0, 0); }));
/* Papel con renglones; el lado del lomo lleva sombra */
const papel = (w, h, { color = "#FFFDF6", tinta = "rgba(76,12,41,.2)", izq = false, semilla = 1 } = {}) => lienzo(w, h, (c, W, H) => {
  c.fillStyle = color; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(izq ? W : 0, 0, izq ? W * 0.7 : W * 0.3, 0); g.addColorStop(0, "rgba(76,12,41,.2)"); g.addColorStop(1, "rgba(76,12,41,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = tinta; const alto = Math.max(9, H / 22), m = W * 0.13; let z = semilla; for (let y = alto * 2.5; y < H - alto * 2; y += alto) { z = (z * 16807) % 2147483647; const fin = z % 7 === 0 ? 0.45 : 0.9 + (z % 10) / 100; c.fillRect(m, y, (W - 2 * m) * Math.min(1, fin), Math.max(1.5, alto * 0.16)); }
  c.fillStyle = c.createPattern(grano(), "repeat"); c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(76,12,41,.35)"; c.lineWidth = 1.5; c.strokeRect(0.75, 0.75, W - 1.5, H - 1.5);
});
const tapa = (w, h, { img, tela = "#621E3E", tinta = "#F6D9DE", titulo = "" }) => lienzo(w, h, (c, W, H) => {
  c.fillStyle = tela; c.fillRect(0, 0, W, H);
  if (img) { const e = Math.max(W / img.naturalWidth, H / img.naturalHeight), a = img.naturalWidth * e, b = img.naturalHeight * e; c.drawImage(img, (W - a) / 2, (H - b) / 2, a, b); }
  else { c.strokeStyle = tinta; c.globalAlpha = 0.6; c.lineWidth = Math.max(1, W / 160); c.strokeRect(W * 0.1, H * 0.06, W * 0.82, H * 0.88); c.globalAlpha = 1; c.fillStyle = tinta; c.textAlign = "center"; c.font = `400 ${W * 0.115}px Fraunces, Georgia, serif`; const l = []; let r = ""; for (const x of titulo.split(" ")) { if (c.measureText(r + " " + x).width > W * 0.68 && r) { l.push(r); r = x; } else r = (r + " " + x).trim(); } l.push(r); l.slice(0, 5).forEach((x, i) => c.fillText(x, W * 0.51, H * 0.34 + i * W * 0.145, W * 0.72)); }
  const g = c.createLinearGradient(0, 0, W * 0.12, 0); g.addColorStop(0, "rgba(0,0,0,.35)"); g.addColorStop(0.5, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, W * 0.12, H);
});

/* ---------- reloj: una escena a la vez; se apaga sola y nunca detiene un toque ---------- */
let viva = null;
export const parar = () => viva?.fin();
function escena({ caja, dura, dibuja, fija = false, gl = null }) {
  parar(); const z = document.createElement("canvas"), W = caja.w, H = caja.h, d = Math.min(2, devicePixelRatio || 1); z.width = Math.round(W * d); z.height = Math.round(H * d); z.setAttribute("aria-hidden", "true"); z.className = "motor" + (fija ? " fija" : "");
  z.style.cssText = `left:${caja.x}px;top:${caja.y}px;width:${W}px;height:${H}px`; caja.en.appendChild(z); let g3 = null; if (gl) { try { g3 = crear3d(z, { W, H, d, ...gl.datos }); } catch (e) { console.warn("motor3d", e?.message); } if (!g3) { z.remove(); return null; } } const c = g3 ? null : z.getContext("2d");
  return new Promise((ok) => {
    let t0 = 0, id = 0, tope = 0; const yo = { fin() { if (viva !== yo) return; viva = null; cancelAnimationFrame(id); clearTimeout(tope); document.removeEventListener("visibilitychange", yo.fin); g3?.soltar(); z.remove(); ok(); } }; viva = yo;
    const cuadro = (t) => { if (viva !== yo) return; if (!z.isConnected) return yo.fin(); t0 ||= t; const p = (t - t0) / dura; if (p >= 1) return yo.fin(); try { if (g3) gl.dibuja(g3, p, t - t0, z); else { c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); dibuja(c, p, W, H, t - t0); } } catch (e) { console.error("motor", e); return yo.fin(); } id = requestAnimationFrame(cuadro); };
    document.addEventListener("visibilitychange", yo.fin); tope = setTimeout(yo.fin, dura + 1500); id = requestAnimationFrame(cuadro); // si el teléfono va lento, no se queda encima
  });
}

/* Sombra suave de la hoja sobre lo que queda debajo */
function sombra(c, x0, w, h, a) { const f = Math.sin(a), e = Math.cos(a) * w * 0.9, izq = Math.min(0, e) - w * 0.12 * f, der = Math.max(0, e) + w * 0.12 * f, g = c.createLinearGradient(x0 + izq, 0, x0 + der, 0); g.addColorStop(0, "rgba(48,8,26,0)"); g.addColorStop(0.5, `rgba(48,8,26,${(0.2 * f).toFixed(3)})`); g.addColorStop(1, "rgba(48,8,26,0)"); c.fillStyle = g; c.fillRect(x0 + izq, 0, der - izq, h); }

/* ---------- escenas ---------- */
/* Pasa hojas encima de un elemento. lomo: 0.5 = libro abierto; 0 = una sola página */
export function pasarHojas(el, { hojas = 3, lomo = 0.5, dura = 850, color, tinta, atras = false } = {}) {
  if (!el || quieto()) return Promise.resolve(); const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return Promise.resolve();
  const x0 = W * lomo, w = W * (1 - lomo), ts = [...Array(hojas)].map((_, i) => [papel(w, H, { color, tinta, semilla: 11 + i * 97 }), papel(w, H, { color, tinta, izq: true, semilla: 53 + i * 31 })]);
  return escena({ caja: { en: el, x: 0, y: 0, w: W, h: H }, dura, dibuja: (c, p) => {
    const an = ts.map((_, i) => { const u = suave(tramo(p, (i * 0.42) / hojas, 0.58 + (i * 0.42) / hojas)); return PI * (atras ? 1 - u : u); }), ver = (i) => { if (an[i] > 0.02 && an[i] < PI - 0.02) sombra(c, x0, w, H, an[i]), pintarHoja(c, ts[i][0], ts[i][1], x0, 0, w, H, an[i], { foco: Math.max(900, W * 2.2) }); };
    for (let i = hojas - 1; i >= 0; i--) if (an[i] <= PI / 2) ver(i); for (let i = 0; i < hojas; i++) if (an[i] > PI / 2) ver(i);
  } });
}
const propia = (s) => (/^https:/.test(s || "") ? "/api/img?u=" + encodeURIComponent(s) : s); // por nuestro servidor: la tarjeta gráfica no acepta imágenes de otros sitios
const cargar = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(), t = setTimeout(() => ok(null), 500); i.onload = () => { clearTimeout(t); ok(i.naturalWidth ? i : null); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src; });
/* El libro llega, se abre y suelta letras; al revés, se cierra. Va encima de todo y no recibe toques */
export async function libro({ portada, titulo = "", cerrar = false } = {}) {
  if (quieto()) return; if (cerrar) { [0.1, 0.2, 0.32, 0.46].forEach((en) => hojeo({ en, fuerza: 0.4, dura: 0.24 })); caida({ en: 1.15, tapa: true, fuerza: 0.7 }); } else { hojeo({ en: 0.2, fuerza: 0.35, dura: 0.45 }); [0.5, 0.62, 0.73, 0.85, 0.98].forEach((en, i) => hojeo({ en, fuerza: 0.55 - i * 0.05, dura: 0.27 })); caida({ en: 1.12, fuerza: 0.35 }); }
  const img = await cargar(propia(portada)), W = innerWidth, H = innerHeight, w = Math.min(230, W * 0.4, H * 0.36), h = w * 1.5, fondo = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#DDECFA", tinta = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#621E3E";
  const N = 6, T = tapa(w * 2, h * 2, { img, titulo }), guarda = lienzo(w * 2, h * 2, (c, a, b) => { c.fillStyle = "#D9828D"; c.fillRect(0, 0, a, b); }), hs = [...Array(N)].map((_, i) => [papel(w * 2, h * 2, { semilla: 7 + i * 13 }), papel(w * 2, h * 2, { izq: true, semilla: 91 + i * 17 })]);
  const abc = "abcdefghijklmnñopqrstuvwxyz¿?¡!«»".split(""), ls = [...Array(26)].map((_, i) => ({ l: abc[(i * 7) % abc.length], a: -PI / 2 + ((i % 13) / 12 - 0.5) * 1.7, v: 0.55 + ((i * 37) % 50) / 100, n: 0.34 + ((i * 29) % 40) / 160, s: 15 + ((i * 11) % 16), g: ((i * 53) % 100) / 50 - 1 }));
  const caja = { en: document.body, x: 0, y: 0, w: W, h: H }, P = polvo(66, 32); let ult = 0, prev = [];
  const texturas = { tapa: T, guarda, base: lienzo(8, 8, (c) => { c.fillStyle = "#4C0C29"; c.fillRect(0, 0, 8, 8); }) }; hs.forEach((x, i) => { texturas["a" + i] = x[0]; texturas["b" + i] = x[1]; });
  const luces = escena({ caja, dura: 1700, fija: true, gl: { datos: { texturas, fondo, tinta, letras: abc }, dibuja(g, q, ms, z) {
    const dt = (ms - ult) / 1000; ult = ms; const p = cerrar ? 1 - q : q, ab = suave(tramo(p, 0.14, 0.56)), velo = 1 - suave(tramo(q, 0.84, 1)), llega = cerrar ? 1 : 1 - Math.pow(1 - tramo(q, 0, 0.18), 3), e = (0.84 + llega * 0.16) * (1 + (cerrar ? 0 : suave(tramo(q, 0.76, 1)) * 1.2)), w1 = w * e, h1 = h * e, y = H / 2 + (1 - llega) * 70 - Math.sin(PI * tramo(p, 0.1, 0.7)) * 8, x0 = W / 2 - (w1 / 2) * (1 - ab);
    z.style.opacity = velo; g.fondo({ x: W / 2, y: y + h1 * 0.53, rx: w1 * (0.62 + ab * 0.62), ry: h1 * 0.085, luz: ab * (1 - tramo(q, 0.86, 1)) * 1.05, t: ms / 1000 }); const fo = { foco: 1000 * Math.max(1, e) };
    const an = hs.map((_, i) => PI * suave(tramo(p, 0.24 + i * 0.045, 0.6 + i * 0.045))), ta = PI * ab, v = (a, i) => Math.min(6, Math.abs(a - (prev[i] ?? a)) / Math.max(dt, 0.008) / 2.2), tapa3 = () => g.hoja("tapa", "guarda", x0, y, w1 * 1.025, h1 * 1.03, ta, { ...fo, comba: 0, tapa: 1, vel: v(ta, 99), abre: ab, sem: 3 });
    g.hoja("base", "base", x0, y, w1 * 1.025, h1 * 1.03, 0, { ...fo, comba: 0, tapa: 1, abre: ab }); g.hoja("a" + (N - 1), "b0", x0, y, w1, h1, 0, { ...fo, comba: 0, abre: ab }); if (ta > PI / 2) tapa3();
    const una = (i) => g.hoja("a" + i, "b" + i, x0, y, w1, h1, an[i], { ...fo, vel: v(an[i], i), abre: ab, sem: i + 5 }); for (let i = N - 2; i >= 0; i--) if (an[i] > 0.015 && an[i] <= PI / 2) una(i); for (let i = 0; i < N - 1; i++) if (an[i] > PI / 2) una(i); if (ta <= PI / 2) tapa3();
    prev = [...an]; prev[99] = ta; P.paso(dt, { x: x0, y, w: w1, h: h1, abre: ab, sopla: cerrar ? 0 : tramo(p, 0.3, 0.66) }); g.puntos(P.lista);
  } } });
  if (luces) return luces;
  return escena({ caja: { en: document.body, x: 0, y: 0, w: W, h: H }, dura: 1500, fija: true, dibuja: (c, q) => { // aparatos sin WebGL
    const p = cerrar ? 1 - q : q, ab = suave(tramo(p, 0.16, 0.6)), velo = cerrar ? 1 - suave(tramo(q, 0.86, 1)) : 1 - suave(tramo(q, 0.8, 1)), llega = cerrar ? 1 : 1 - Math.pow(1 - tramo(q, 0, 0.2), 3), zoom = 1 + (cerrar ? 0 : suave(tramo(q, 0.74, 1)) * 1.3);
    c.canvas.style.opacity = velo; c.fillStyle = fondo; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2 + (1 - llega) * 60); c.scale(zoom * (0.86 + llega * 0.14), zoom * (0.86 + llega * 0.14));
    const x0 = -w / 2 + (w / 2) * ab, y0 = -h / 2; c.fillStyle = "rgba(48,8,26,.16)"; c.beginPath(); c.ellipse(x0 + (w / 2) * (1 - ab), h / 2 + 14, w * (0.55 + ab * 0.5), 11, 0, 0, 7); c.fill();
    c.fillStyle = "#4C0C29"; c.fillRect(x0, y0 - 3, w + 5, h + 6); c.drawImage(hs[N - 1][0], x0, y0, w, h);
    const an = hs.map((_, i) => PI * suave(tramo(p, 0.26 + i * 0.045, 0.62 + i * 0.045))), op = { foco: 1000 }, ta = PI * ab; if (ta > PI / 2) pintarHoja(c, T, guarda, x0, y0 - 3, w + 5, h + 6, ta, { ...op, comba: 0 });
    for (let i = N - 2; i >= 0; i--) if (an[i] > 0.02 && an[i] <= PI / 2) pintarHoja(c, hs[i][0], hs[i][1], x0, y0, w, h, an[i], op); for (let i = 0; i < N - 1; i++) if (an[i] > PI / 2) pintarHoja(c, hs[i][0], hs[i][1], x0, y0, w, h, an[i], op);
    if (ta <= PI / 2) pintarHoja(c, T, guarda, x0, y0 - 3, w + 5, h + 6, ta, { ...op, comba: 0 });
    c.fillStyle = tinta; c.textAlign = "center"; for (const l of ls) { const u = tramo(p, l.n, l.n + 0.42); if (u <= 0 || u >= 1) continue; const r = l.v * h * 1.15 * (1 - Math.pow(1 - u, 2)); c.save(); c.translate(x0 + Math.cos(l.a) * r + Math.sin(u * 5 + l.g) * 8, Math.sin(l.a) * r); c.rotate(l.g * u * 1.4); c.globalAlpha = Math.sin(u * PI) * 0.85; c.font = `400 ${l.s}px Fraunces, Georgia, serif`; c.fillText(l.l, 0, 0); c.restore(); }
    c.restore(); c.globalAlpha = 1;
  } });
}

/* ---------- escenas que se repiten (guías): solo corren mientras se ven ---------- */
const VW = 280, VH = 330, SER = "Fraunces, Georgia, serif", SAN = "Manrope, system-ui, sans-serif";
export function bucle(z, dibuja, dura) {
  const d = Math.min(2, devicePixelRatio || 1), c = z.getContext("2d"); z.width = VW * d; z.height = VH * d; let id = 0, t0 = 0, ve = false;
  const pinta = (p) => { c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, VW, VH); dibuja(pincel(c), p); }, cuadro = (t) => { if (!z.isConnected) return ojo.disconnect(); if (!ve) return; t0 ||= t; pinta(((t - t0) % dura) / dura); id = requestAnimationFrame(cuadro); };
  const ojo = new IntersectionObserver(([e]) => { ve = e.isIntersecting && !quieto(); cancelAnimationFrame(id); t0 = 0; if (ve) id = requestAnimationFrame(cuadro); }); pinta(0.93); ojo.observe(z); // quieto muestra el paso ya terminado
  document.fonts?.ready.then(() => !ve && z.isConnected && pinta(0.93));
}
/* Pincel de la guía: teléfono, botones, texto y el dedo */
function pincel(c) {
  const T = { ink: "#4C0C29", vino: "#621E3E", cielo: "#DDECFA", papel: "#FFFDF6", rosa: "#E5A3AD", oro: "#EACE94", gris: "#75505F" }, g = {
    c, T, caja(x, y, w, h, r, f, a = 1) { c.globalAlpha = a; c.fillStyle = f; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); c.globalAlpha = 1; },
    txt(s, x, y, t = 11, f = T.ink, { al = "left", w = 500, fam = SAN, a = 1 } = {}) { c.globalAlpha = a; c.fillStyle = f; c.textAlign = al; c.textBaseline = "middle"; c.font = `${w} ${t}px ${fam}`; c.fillText(s, x, y); c.globalAlpha = 1; },
    linea(ps, f, w = 2) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); },
    aro(x, y, r, p, f, w = 3) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.arc(x, y, r, -PI / 2, -PI / 2 + 2 * PI * p); c.stroke(); },
    tel(fondo, dentro) { g.caja(52, 6, 176, 318, 30, "rgba(76,12,41,.16)"); g.caja(50, 2, 176, 318, 30, "#2B0717"); c.save(); g.caja(56, 8, 164, 306, 24, fondo); c.clip(); dentro(); c.restore(); g.caja(115, 14, 46, 12, 6, "#2B0717"); },
    icono(x, y, s, f, l, ft = "#fff") { g.caja(x, y, s, s, s * 0.24, f); g.txt(l, x + s / 2, y + s / 2 + 1, s * 0.42, ft, { al: "center", w: 700 }); },
    libroI(x, y, s) { g.caja(x, y, s, s, s * 0.24, "#C5D0E4"); const k = s / 32; g.linea([[8, 10.5], [16, 11.5], [24, 10.5], [24, 22], [16, 23], [8, 22], [8, 10.5]].map(([a, b]) => [x + a * k, y + b * k]), T.ink, 1.3 * k); g.linea([[x + 16 * k, y + 11.5 * k], [x + 16 * k, y + 23 * k]], T.ink, 1.2 * k); },
    boton(x, y, w, h, s, f, ft, hund = 0) { const e = 1 - hund * 0.06; g.caja(x + (w * (1 - e)) / 2, y + (h * (1 - e)) / 2, w * e, h * e, (h * e) / 2, f); g.txt(s, x + w / 2, y + h / 2 + 1, 11, ft, { al: "center", w: 700 }); },
    /* camino: [[momento, x, y, toca]]: el dedo viaja entre puntos y al tocar suelta una onda */
    dedo(p, camino) {
      let i = camino.findIndex((k) => k[0] > p); if (i === 0) return; const b = i < 0 ? camino.at(-1) : camino[i], a = i < 0 ? b : camino[i - 1], u = i < 0 ? 1 : suave(tramo(p, a[0], b[0])), x = a[1] + (b[1] - a[1]) * u, y = a[2] + (b[2] - a[2]) * u;
      for (const k of camino) if (k[3]) { const o = tramo(p, k[0], k[0] + 0.07); if (o > 0 && o < 1) { c.globalAlpha = 1 - o; g.aro(k[1], k[2], 9 + o * 17, 1, T.vino, 2.5); c.globalAlpha = 1; } }
      const ap = camino.some((k) => k[3] && p > k[0] - 0.012 && p < k[0] + 0.03) ? 0.82 : 1; g.caja(x - 11 * ap, y - 11 * ap, 22 * ap, 22 * ap, 11 * ap, "#fff", 0.95); g.aro(x, y, 11 * ap, 1, T.vino, 2.2); g.caja(x - 4 * ap, y - 4 * ap, 8 * ap, 8 * ap, 4 * ap, T.rosa);
    }, tocado: (p, m) => (p > m - 0.012 && p < m + 0.05 ? 1 : 0) }; return g;
}
export const curva = suave;
export const parte = tramo;
