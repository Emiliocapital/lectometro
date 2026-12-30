// Lectómetro · sonido de papel hecho por código (sin archivos) y hojas que se toman con el dedo
import { ls } from "./base.js";
import { crearPliegue, pliegue } from "./pliegue.js";
const PI = Math.PI, lim = (x, a, b) => Math.min(b, Math.max(a, x)), quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- sonido: no es ruido parejo. Una hoja suena a crujidos sueltos de sus fibras, un soplo de aire y una palmada al caer ---------- */
let ctx = null;
/* En pausa: lo sintetizado no convenció. Cuando haya una grabación real de papel, poner HAY_SONIDO en true y usarla en lugar de recetas() */
export const HAY_SONIDO = false;
export const conSonido = () => HAY_SONIDO && ls.get("lm-hojas-son", 1) !== 0;
export const ponSonido = (v) => ls.set("lm-hojas-son", v ? 1 : 0);
const az = (a, b) => a + Math.random() * (b - a);
/* Pasar una hoja no es un golpe: es roce continuo de papel contra papel. Ruido que cambia de brillo mientras la hoja viaja,
   con un temblor fino por las fibras. Sin chasquidos sueltos ni palmadas: esos suenan a madera */
function rozarPapel(d, sr, f, brillo, amp, grano = 0.35) {
  const e = [0, 0, 0, 0], banda = (k, x, fc, q) => { const w = Math.tan((Math.PI * Math.min(fc, sr * 0.42)) / sr), a = 1 / (1 + w * (w + q)), v3 = x - e[k + 1], v1 = a * (e[k] + w * v3), v2 = e[k + 1] + w * v1; e[k] = 2 * v1 - e[k]; e[k + 1] = 2 * v2 - e[k + 1]; return v1 * q; }; // filtro que no se desboca aunque el brillo cambie rápido
  let tm = 0.7, tq = 0.7, c = 0, len = 0.8, lq = 0.8, cl = 0;
  for (let i = 0; i < d.length; i++) { const p = i / d.length, x = Math.random() * 2 - 1, fc = brillo(p); if (--c < 0) { c = sr * az(0.0015, 0.006) | 0; tq = 1 - grano * Math.random() * 1.6; } tm += (tq - tm) * 0.03; if (--cl < 0) { cl = sr * az(0.03, 0.07) | 0; lq = az(0.6, 1); } len += (lq - len) * 0.0012; d[i] += (banda(0, x, fc, 1.5) * 0.9 + banda(2, x, fc * 2.3, 1.7)) * f(p) * tm * len * amp; }
}
function acabar(d, sr, tope) { let m = 0, a = 0; for (let i = 0; i < d.length; i++) { a += (d[i] - a) * 0.06; d[i] -= a * 0.55; m = Math.max(m, Math.abs(d[i])); } const n = sr * 0.012 | 0; for (let i = 0; i < n; i++) { const e = Math.sin((Math.PI / 2) * (i / n)); d[i] *= e; d[d.length - 1 - i] *= e; } if (m) for (let i = 0; i < d.length; i++) d[i] = (d[i] / m) * tope; return d; }
/* Cada sonido se calcula muestra por muestra en varias versiones, para que no se repita igual */
export function recetas(sr) {
  const nuevo = (s) => new Float32Array(sr * s | 0), g = (p, c, a) => Math.exp(-Math.pow((p - c) / a, 2));
  return {
    vuelta() { const d = nuevo(az(0.52, 0.64)), m = az(0.38, 0.46), c = az(0.7, 0.76); rozarPapel(d, sr, (p) => 0.28 * g(p, 0.1, 0.09) + g(p, m, 0.17) + 0.62 * g(p, c, 0.075), (p) => 1900 + 2300 * g(p, m, 0.2) + 900 * g(p, c, 0.08), 1); return acabar(d, sr, 0.8); },
    cruje() { const d = nuevo(0.2), b = az(2200, 3400); rozarPapel(d, sr, (p) => Math.pow(Math.sin(Math.PI * p), 1.5), () => b, 1, 0.5); return acabar(d, sr, 0.6); },
    cae() { const d = nuevo(0.17); rozarPapel(d, sr, (p) => g(p, 0.28, 0.17) + 0.25 * g(p, 0.6, 0.2), (p) => 2600 - 1300 * p, 1, 0.25); return acabar(d, sr, 0.6); },
    tapa() { const d = nuevo(0.26); rozarPapel(d, sr, (p) => g(p, 0.25, 0.16) + 0.2 * g(p, 0.6, 0.2), (p) => 900 - 400 * p, 1, 0.2); return acabar(d, sr, 0.7); },
  };
}
/* Se preparan de uno en uno en ratos libres, para no trabar el primer toque */
const SR = 32000, HECHO = { vuelta: [], cruje: [], cae: [], tapa: [] }; let preparando = false;
export function preparar() {
  if (preparando || !conSonido()) return; preparando = true; const R = recetas(SR), cola = ["cruje", "vuelta", "cae", "cruje", "tapa", "cruje", "vuelta", "cruje", "cae", "cruje", "vuelta", "cruje", "cruje", "cae"], libre = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 40);
  const uno = () => { const k = cola.shift(); if (!k) return; HECHO[k].push(R[k]()); libre(uno); }; libre(uno);
}
/* Solo se enciende dentro de un toque: así lo permiten los navegadores */
function audio() {
  if (!conSonido()) return null; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume()?.catch?.(() => {}); } catch { return null; }
preparar(); return ctx;
}
function tocar(que, { fuerza = 0.5, en = 0, vel = 1, lado = 0 } = {}) { const c = audio(), l = HECHO[que]; if (!c || !l.length) return; const i = Math.random() * l.length | 0, s = c.createBufferSource(), g = c.createGain(); if (l[i] instanceof Float32Array) { const b = c.createBuffer(1, l[i].length, SR); b.getChannelData(0).set(l[i]); l[i] = b; } s.buffer = l[i]; s.playbackRate.value = vel * az(0.93, 1.08); g.gain.value = fuerza; let f = s.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.6, Math.min(0.6, lado)); f = f.connect(p); } f.connect(c.destination); s.start(c.currentTime + en); }
export const hojeo = ({ fuerza = 0.6, dura = 0.6, en = 0 } = {}) => tocar("vuelta", { fuerza: fuerza * 0.7, en, vel: Math.min(1.9, Math.max(0.85, 0.6 / dura)) });
export const caida = ({ fuerza = 0.6, tapa = false, en = 0 } = {}) => tocar(tapa ? "tapa" : "cae", { fuerza: fuerza * 0.8, en });
/* Al arrastrar, cada tramo que se mueve el papel suelta un crujido: si el dedo se detiene, hay silencio */
let falta = 0;
function rozar(dist, vel, lado) { falta -= dist; if (falta > 0) return; falta = az(9, 16); tocar("cruje", { fuerza: 0.03 + Math.min(0.3, vel / 5200), vel: az(0.82, 1.18), lado }); }

/* ---------- foto de una página: se redibuja su texto, colores y grabados para imprimirlos en la hoja ---------- */
export function fotoDe(el, W, H, d, papel) {
  const z = document.createElement("canvas"); z.width = Math.round(W * d); z.height = Math.round(H * d); const c = z.getContext("2d"), o = el.getBoundingClientRect(); c.scale(d, d); c.fillStyle = papel; c.fillRect(0, 0, W, H);
  const caja = (r, cs) => { const x = r.left - o.left, y = r.top - o.top, w = r.width, h = r.height, q = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2); c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); };
  const camina = (e, al) => {
    if (e.nodeType === 3) { if (!e.data.trim()) return; const cs = getComputedStyle(e.parentElement), mayus = cs.textTransform === "uppercase", rg = document.createRange(); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.fillStyle = cs.color; c.textBaseline = "alphabetic"; c.textAlign = "left"; if ("letterSpacing" in c) c.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing; c.globalAlpha = al;
      for (const m of e.data.matchAll(/\S+/g)) { rg.setStart(e, m.index); rg.setEnd(e, m.index + m[0].length); const r = rg.getClientRects()[0]; if (!r?.width) continue; const s = mayus ? m[0].toUpperCase() : m[0], a = c.measureText(s).fontBoundingBoxAscent || r.height * 0.8; c.fillText(s, r.left - o.left, r.top - o.top + a); } return; }
    if (e.nodeType !== 1 || e.classList.contains("motor") || e.classList.contains("voz")) return; const cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (cs.display === "none" || cs.visibility === "hidden" || !r.width) return; al *= Number(cs.opacity);
    if (e.tagName === "svg") { const v = e.viewBox.baseVal, k = v?.width ? r.width / v.width : 1; c.save(); c.globalAlpha = al; c.translate(r.left - o.left, r.top - o.top); c.scale(k, k); c.lineCap = c.lineJoin = "round"; e.querySelectorAll("path,circle,rect").forEach((q) => { const qs = getComputedStyle(q); let p; if (q.tagName === "path") p = new Path2D(q.getAttribute("d")); else if (q.tagName === "circle") { p = new Path2D(); p.arc(+q.getAttribute("cx"), +q.getAttribute("cy"), +q.getAttribute("r"), 0, 7); } else { p = new Path2D(); p.rect(+q.getAttribute("x") || 0, +q.getAttribute("y") || 0, +q.getAttribute("width") || 0, +q.getAttribute("height") || 0); } if (qs.fill !== "none") { c.fillStyle = qs.fill; c.fill(p); } if (qs.stroke !== "none") { c.strokeStyle = qs.stroke; c.lineWidth = parseFloat(qs.strokeWidth) || 1; c.stroke(p); } }); c.restore(); return; }
    if (e !== el) { c.globalAlpha = al; if (!/^(transparent|rgba\(.*, 0\))$/.test(cs.backgroundColor)) { caja(r, cs); c.fillStyle = cs.backgroundColor; c.fill(); } const b = parseFloat(cs.borderTopWidth); if (b && cs.borderTopStyle !== "none" && parseFloat(cs.borderLeftWidth)) { caja(r, cs); c.strokeStyle = cs.borderTopColor; c.lineWidth = b; c.stroke(); } }
    if (e.tagName === "IMG") { if (e.complete && e.naturalWidth && new URL(e.currentSrc || e.src, location.href).origin === location.origin) { c.globalAlpha = al; const k = Math.max(r.width / e.naturalWidth, r.height / e.naturalHeight), w = r.width / k, h = r.height / k; c.drawImage(e, (e.naturalWidth - w) / 2, (e.naturalHeight - h) / 2, w, h, r.left - o.left, r.top - o.top, r.width, r.height); } return; }
    const paso = Number(e.dataset.renglon); if (paso) { c.globalAlpha = al; c.fillStyle = "rgba(98,30,62,.2)"; for (let y = paso; y <= r.height + 1; y += paso) c.fillRect(r.left - o.left, r.top - o.top + y - 1, r.width, 1); }
    if (e.tagName === "TEXTAREA") { c.globalAlpha = al; c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.fillStyle = e.value ? cs.color : "rgba(117,80,95,.7)"; c.textBaseline = "alphabetic"; let y = r.top - o.top + paso * 0.74; for (const par of (e.value || e.placeholder).split("\n")) { let l = ""; for (const w of par.split(" ")) { if (l && c.measureText(l + " " + w).width > r.width) { c.fillText(l, r.left - o.left, y); y += paso; l = w; } else l = l ? l + " " + w : w; } c.fillText(l, r.left - o.left, y); y += paso; } return; }
    e.childNodes.forEach((h) => camina(h, al));
  };
  try { camina(el, 1); } catch (x) { console.warn("foto", x?.message); } return z;
}
const corte = (z, a, b) => { const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(z.width * (b - a))); c.height = z.height; c.getContext("2d").drawImage(z, -Math.round(z.width * a), 0); return c; };
const blanca = (z, papel) => { const c = document.createElement("canvas"); c.width = Math.max(2, z.width >> 1); c.height = Math.max(2, z.height >> 1); const x = c.getContext("2d"); x.fillStyle = papel; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 0.07; x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(z, 0, 0, c.width, c.height); return c; }; // el reverso deja ver, muy tenue, la tinta del otro lado

/* ---------- la hoja viva ---------- */
/* cambia(d) pone en el elemento la página siguiente (1) o la anterior (-1); hay(d) dice si existe. lomo() = 0.5 libro abierto, 0 una sola página */
export function hojaViva(el, { hay, cambia, lomo = () => 0, papel = () => "#FFFDF6", margen = 0, alPasar } = {}) {
  let v = null, toque = null, arrastro = 0;
  function empezar(d, tomada, fy = 0.9) {
    if (v) v.fin(true); if (!hay(d)) return false; if (quieto()) { cambia(d); alPasar?.(); return false; }
    const W = el.clientWidth, H0 = el.clientHeight, dp = Math.min(2, devicePixelRatio || 1), sc = el.scrollTop, pa = papel(), A = fotoDe(el, W, H0, dp, pa); el.style.minHeight = H0 + "px"; cambia(d); const H = Math.max(H0, el.clientHeight), pb = papel(), Bf = fotoDe(el, W, H, dp, pb), l = lomo(), z = document.createElement("canvas"), cw = W + margen * 2, ch = H + margen * 2;
    z.width = Math.round(cw * dp); z.height = Math.round(ch * dp); z.className = "motor"; z.setAttribute("aria-hidden", "true"); z.style.cssText = `left:${-margen}px;top:${sc - margen}px;width:${cw}px;height:${ch}px;border-radius:0`;
    const alto = (c, p) => { if (c.height >= Math.round(H * dp)) return c; const n = document.createElement("canvas"); n.width = c.width; n.height = Math.round(H * dp); const x = n.getContext("2d"); x.fillStyle = p; x.fillRect(0, 0, n.width, n.height); x.drawImage(c, 0, 0); return n; }, a = alto(A, pa), b = alto(Bf, pb);
    // libro abierto: la hoja lleva una página de cada lado. Una página: el reverso es papel
    const tx = l ? (d > 0 ? { cara: corte(a, l, 1), rev: corte(b, 0, l), fija: corte(a, 0, l) } : { cara: corte(b, l, 1), rev: corte(a, 0, l), fija: corte(a, l, 1) }) : d > 0 ? { cara: a, rev: blanca(a, pa) } : { cara: b, rev: blanca(b, pb), fija: a };
    let g = null; try { g = crearPliegue(z, { W: cw, H: ch, texturas: tx }); } catch (e) { console.warn("hoja", e?.message); }
    if (!g) { el.style.minHeight = ""; hojeo(); alPasar?.(); return false; }
    el.appendChild(z); const x0 = margen + W * l, w = W * (1 - l), y0 = margen, C = { x: w, y: fy < 0.35 ? 0 : H }, sube = C.y ? -1 : 1, ini = d > 0 ? w : -w, fin = -ini, LISA = { dx: 1, dy: 0, p0: 1e6, r: 1 };
    let x = ini, y = C.y, vx = 0, vy = 0, mx = tomada ? ini : fin, my = 0, ult = 0, id = 0, sono = false, calma = 0;
    const yo = { w, l, tomada, mover(px, py) { mx = lim(ini + px * (l ? 1.12 : 1.95), -w, w); my = lim(py, -H * 0.6, H * 0.6); },
      soltar(anula) { yo.tomada = false; my = 0; const prev = x + vx * 0.18, pasa = !anula && (d > 0 ? prev < w * 0.2 : prev > -w * 0.2); mx = pasa ? fin : ini; yo.vuelve = !pasa; if (pasa && Math.abs(x - fin) > w * 0.5) hojeo({ fuerza: 0.45 + Math.min(0.35, Math.abs(vx) / 4000) }); },
      fin(ya) { if (v !== yo) return; v = null; cancelAnimationFrame(id); if (yo.vuelve || (ya && yo.tomada)) cambia(-d); else alPasar?.(); g.soltar(); z.remove(); el.style.minHeight = ""; } }; v = yo;
    const cuadro = (t) => {
      if (v !== yo) return; if (!z.isConnected) { v = null; return g.soltar(); } const dt = ult ? Math.min(0.034, (t - ult) / 1000) : 0.016; ult = t; const ax = x, ay = y;
      const K = yo.tomada ? 300 : 30, D = yo.tomada ? 31 : 9.4; for (let i = 0; i < 4; i++) { const q = lim((w - x) / (2 * w), 0, 1), ty = C.y + sube * H * (yo.tomada ? 0.13 : 0.2) * Math.sin(PI * q) + my; vx += ((mx - x) * K - vx * D) * (dt / 4); vy += ((ty - y) * (K * 1.5) - vy * D * 1.25) * (dt / 4); x += vx * (dt / 4); y += vy * (dt / 4); } // la esquina sube en arco, como cuando la llevas con la mano
      x = lim(x, -w, w); const dist = Math.hypot(x - ax, y - ay), falta = Math.abs(mx - x); if (yo.tomada && dist > 0.2) rozar(dist, dist / dt, x / w);
      if (!yo.tomada && !sono && falta < w * 0.07) { sono = true; if (Math.abs(vx) > 60) { caida({ fuerza: 0.2 + Math.min(0.4, Math.abs(vx) / 3200) }); try { navigator.vibrate?.(8); } catch {} } }
      if (!yo.tomada && falta < 1.2 && Math.abs(vx) < 30 && ++calma > 1) return yo.fin();
      const p = pliegue(w, H, C, { x, y }), luz = Math.min(1, Math.sin(PI * p.q) * 3.2); g.limpiar(); if (tx.fija) { if (l && d > 0) g.hoja("fija", "fija", x0 - w, y0, w, H, LISA, { lado: -1, sem: 2 }); else g.hoja("fija", "fija", x0, y0, w, H, LISA, { sem: 2 }); }
      g.sombra(x0, y0, w, H, p, { sola: !l, luz }); g.hoja("cara", "rev", x0, y0, w, H, p, { sem: 5, luz, hondo: true }); id = requestAnimationFrame(cuadro);
    }; id = requestAnimationFrame(cuadro); return true;
  }
  const abajo = (e) => { if (e.button || e.target.closest("button,a,input,textarea,select,summary,label")) return; const r = el.getBoundingClientRect(); audio(); toque = { id: e.pointerId, x: e.clientX, y: e.clientY, fy: (e.clientY - r.top) / r.height, on: false }; };
  const mueve = (e) => {
    if (!toque || e.pointerId !== toque.id) return; const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    if (!toque.on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.1) { if (Math.abs(dy) > 14) toque = null; return; } const d = dx < 0 ? 1 : -1; if (!empezar(d, true, toque.fy)) { toque = null; arrastro = Date.now(); return; } toque.on = true; try { el.setPointerCapture(e.pointerId); } catch {} }
    v?.mover(dx, dy);
  };
  const arriba = (e) => { if (!toque || e.pointerId !== toque.id) return; if (toque.on) { arrastro = Date.now(); v?.soltar(e.type === "pointercancel"); } toque = null; };
  el.addEventListener("pointerdown", abajo); el.addEventListener("pointermove", mueve); el.addEventListener("pointerup", arriba); el.addEventListener("pointercancel", arriba);
  el.addEventListener("click", (e) => { if (Date.now() - arrastro < 350) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); el.addEventListener("dragstart", (e) => e.preventDefault()); el.classList.add("hoja-viva"); preparar();
  return { pasar(d) { const r = empezar(d, false); if (r) hojeo({ fuerza: 0.65 }); return r; }, get activa() { return !!v; } };
}
