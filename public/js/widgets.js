// Lectómetro · widgets de Inicio: avance con anillo, portada que se revela, cronómetro y temporizador
import { $, $$, esc, fmtN, pl, fmtDur, fmtClock, fecha, dayKey, addDays, weekStart, ls, S, api, transcurrido, faltaLeer, metaEn, minutosPorDia, rachaMeta, xpDe, nivelDe, pagsDe, gustos, pastel, portada, LOGO, FLAMA, IC } from "./base.js";
import { modal, cerrar, toast, vibrar, confeti } from "./ui.js";

const TIPOS = {
  avance: { n: "Avance del libro", d: "Tu libro, tu página y un anillo con el porcentaje.", libro: true },
  llegada: { n: "¿Cuándo termino?", d: "La fecha en que acabas tu libro a tu ritmo real.", libro: true },
  revelar: { n: "Portada que se revela", d: "La portada aparece conforme lees.", libro: true },
  reto: { n: "Reto del año", d: "Un librero que se llena con cada libro que terminas.", unico: true },
  torre: { n: "Torre de páginas", d: "Qué tan alta es la pila de todo lo que has leído.", unico: true },
  racha: { n: "Racha", d: "Tu flama crece con los días seguidos.", unico: true },
  semana: { n: "Tu semana", d: "Minutos por día, tu meta y cómo vas contra la semana pasada.", unico: true },
  mes: { n: "Tu mes", d: "Un calendario que se pinta los días que lees.", unico: true },
  nivel: { n: "Nivel", d: "Cuánto te falta para el siguiente nivel.", unico: true },
  gustos: { n: "Lo que más lees", d: "Tus géneros y tu autor favorito.", unico: true },
  nota: { n: "Tu frase", d: "Una de tus notas, distinta cada día.", unico: true },
  cronometro: { n: "Cronómetro", d: "Cuánto llevas ahora; pausa o sigue desde aquí.", unico: true },
  temporizador: { n: "Temporizador", d: "«Hoy quiero leer 20 min»: te avisa al llegar.", unico: true },
};
const clave = () => "lm-widgets-" + (S.yo?.id || "");
let editando = false;
let tSel = null; // minutos elegidos en el temporizador

/* ---------- configuración: se guarda en tu cuenta (usuarios.widgets) ---------- */
let pendiente = null, tGuardar = null; // cambios aún no confirmados por el servidor
function lista() {
  const g = pendiente || (Array.isArray(S.yo?.widgets) ? S.yo.widgets : ls.get(clave())); // ls: orden viejo guardado en el dispositivo
  if (Array.isArray(g)) return g.filter((w) => TIPOS[w?.t]).map((w) => ({ ...w }));
  return libroActual() ? [{ t: "avance" }, { t: "reto" }, { t: "semana" }, { t: "llegada" }, { t: "cronometro" }, { t: "temporizador" }, { t: "revelar" }] : [{ t: "cronometro" }, { t: "temporizador" }];
}
function guardar(l) {
  pendiente = l; if (S.yo) S.yo.widgets = l;
  clearTimeout(tGuardar);
  tGuardar = setTimeout(async () => {
    const env = pendiente;
    try { await api("yo", { method: "PATCH", body: { widgets: env } }); if (pendiente === env) { pendiente = null; if (S.yo) S.yo.widgets = env; } try { localStorage.removeItem(clave()); } catch {} }
    catch { toast("No se pudieron guardar tus widgets en tu cuenta. Revisa tu conexión."); }
  }, 400);
}
export function libroActual() {
  if (S.activa && S.libros[S.activa.l]) return S.activa.l;
  const ley = Object.keys(S.estante).filter((id) => S.estante[id].estado === "leyendo" && S.libros[id]);
  const ult = (id) => Math.max(0, S.estante[id].ini || 0, ...S.lecturas.filter((s) => s.l === id).map((s) => s.i));
  return ley.sort((a, b) => ult(b) - ult(a))[0] || null;
}
const libroDe = (w) => (w.l && S.libros[w.l] ? w.l : libroActual());

/* ---------- temporizador (ligado a la sesión de lectura) ---------- */
const tempo = () => ls.get("lm-tempo");
const ponerTempo = (t) => ls.set("lm-tempo", t);
const mismaSesion = (T, a) => !!a && (!T.l || T.l === a.l) && Math.abs(a.i - T.ses) < 5000;
function estadoTempo() {
  const T = tempo(), a = S.activa;
  if (!T) return { fase: "libre" };
  if (!T.ses) return { fase: "inicia", T };
  if (!mismaSesion(T, a)) return { fase: "libre" };
  const rest = T.seg - (transcurrido(a) - T.ini);
  return { fase: rest <= 0 ? "listo" : a.corriendo ? "corre" : "pausa", rest, T };
}
let ctx = null;
function audio() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); } catch {} }
let campanaPendiente = false; // Safari no suena sin un toque previo: si el aviso llega así, suena con el siguiente toque
document.addEventListener("pointerdown", () => { if (!tempo() && !campanaPendiente) return; audio(); if (campanaPendiente && ctx) { campanaPendiente = false; Promise.resolve(ctx.resume?.()).then(campana).catch(() => {}); } }, { capture: true, passive: true });
function campana() {
  audio(); if (!ctx) return;
  if (ctx.state !== "running") { campanaPendiente = true; return; }
  const t0 = ctx.currentTime;
  [[0, 880], [0.32, 1047], [0.64, 1319], [1.4, 880], [1.72, 1047], [2.04, 1319]].forEach(([d, f]) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.28, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.7);
    o.connect(g).connect(ctx.destination); o.start(t0 + d); o.stop(t0 + d + 0.75);
  });
}
const minTxt = (seg) => { const n = Math.round(seg / 60); return n === 1 ? "1 minuto" : n + " min"; };
function avisar(T) {
  campana(); vibrar([250, 120, 250, 120, 400]); confeti(0.8);
  toast(`⏰ ¡Listo! Leíste ${minTxt(T.seg)}. El cronómetro sigue si quieres continuar.`);
  try { if (document.hidden && "Notification" in window && Notification.permission === "granted") new Notification("Lectómetro", { body: `¡Cumpliste ${minTxt(T.seg)} de lectura!`, icon: "/icons/icono-192.png" }); } catch {}
}
function revisarTempo() {
  const T = tempo(); if (!T) return; const a = S.activa;
  if (!T.ses) {
    if (a) { T.ses = a.i; T.l = a.l; T.ini = a.desde >= T.pend - 2000 && !a.acum ? 0 : transcurrido(a); ponerTempo(T); }
    else if (Date.now() - T.pend > 20000) ponerTempo(null);
    return;
  }
  if (!mismaSesion(T, a)) return ponerTempo(null);
  if (!T.aviso && T.seg - (transcurrido(a) - T.ini) <= 0) { T.aviso = true; ponerTempo(T); avisar(T); }
}
/* Avance del temporizador de 0 a 1, o null si no hay uno corriendo */
export function progresoTempo() { const e = estadoTempo(); return ["corre", "pausa", "listo"].includes(e.fase) ? Math.max(0, Math.min(1, 1 - e.rest / e.T.seg)) : null; }
export const tieneAvance = () => lista().some((x) => x.t === "avance");
/* Texto para la pantalla de lectura */
export function tempoFoco() {
  const e = estadoTempo();
  if (e.fase === "corre" || e.fase === "pausa") return `⏲ Temporizador: quedan <b class="num">${fmtClock(e.rest)}</b> de ${Math.round(e.T.seg / 60)} min${e.fase === "pausa" ? " · en pausa" : ""}`;
  if (e.fase === "listo") return `<span style="color:var(--good)">⏰ ¡Cumpliste ${minTxt(e.T.seg)}!</span> <span class="num">+${fmtClock(-e.rest)}</span> extra`;
  return "";
}
function modalTempo(libro) {
  const e = estadoTempo(), id = libro && S.libros[libro] ? libro : libroActual(), min = tSel || Math.round((e.T?.seg || (S.yo?.meta_diaria || 20) * 60) / 60);
  modal(`<div class="row between"><div><div class="eyebrow">Temporizador</div><h2>¿Cuánto quieres leer?</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <div class="w-chips" style="gap:6px">${[10, 15, 20, 30, 45, 60, 90].map((n) => `<button type="button" data-tempo-elige="${n}" aria-pressed="${n === min}">${n} min</button>`).join("")}</div>
  <form class="form" id="fTempo"><label class="full">Minutos<input id="tempoIn" type="number" min="1" max="600" value="${min}" inputmode="numeric"></label></form>
  <span class="muted small">Cuenta el tiempo de tu sesión de lectura: si pausas, se pausa. Al llegar a cero suena y vibra (con Lectómetro abierto) y el cronómetro sigue contando si continúas.</span>
  ${!S.activa && !id ? `<p class="notice" style="margin:0">Primero agrega un libro que estés leyendo.</p>` : ""}
  <div class="row" style="justify-content:flex-end;gap:6px">${e.fase !== "libre" ? `<button class="btn ghost danger" data-tempo-quitar>Quitar temporizador</button>` : ""}<button class="btn" data-cerrar>Cancelar</button><button class="btn primary" data-tempo-poner ${S.activa ? "" : id ? `data-iniciar="${esc(id)}"` : "disabled"}>${S.activa ? "Poner temporizador" : "▶ Empezar a leer"}</button></div>`);
}
function arrancarTempo(min) {
  min = Math.max(1, Math.min(600, Math.round(Number(min) || 0))); if (!min) return;
  tSel = min; audio();
  try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch {}
  const a = S.activa;
  ponerTempo(a ? { seg: min * 60, ses: a.i, l: a.l, ini: transcurrido(a), aviso: false } : { seg: min * 60, ses: null, pend: Date.now(), aviso: false });
  if (a) toast(`Temporizador de ${min} min.`);
}

/* ---------- piezas ---------- */
export function anillo(p, color, r = 42, w = 8) {
  const C = 2 * Math.PI * r;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--line2)" stroke-opacity=".55" stroke-width="${w}"/><circle data-w-arc="${C.toFixed(2)}" cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - Math.max(0, Math.min(1, p)))).toFixed(2)}" transform="rotate(-90 50 50)" class="w-arc"/></svg>`;
}
function datosLibro(id) {
  const L = S.libros[id], e = S.estante[id] || {}, fin = e.estado === "terminado", pag = fin ? L.paginas : Math.min(L.paginas, e.pag || 0);
  return { L, fin, pag, p: Math.min(1, pag / (L.paginas || 1)), faltan: Math.max(0, L.paginas - pag) };
}
function vacioLibro(nombre) {
  return `<div class="w-eyebrow">${nombre}</div><div class="muted small">Aún no lees ningún libro.</div><a class="btn sm" data-nav href="/buscar">Buscar libro</a>`;
}

function wAvance(w) {
  const id = libroDe(w); if (!id) return { cls: "w-ancho", html: vacioLibro("Avance") };
  const { L, fin, pag, p, faltan } = datosLibro(id);
  const seg = faltaLeer(id), eta = seg ? fmtDur(seg) : "";
  return { cls: "w-ancho w-avance", html: `<div class="w-av-txt">
    <div class="w-marca">${LOGO}Lectómetro</div>
    <div class="stack" style="gap:2px;min-width:0"><div class="w-eyebrow">${fin ? "¡Libro terminado!" : "Voy leyendo"}</div><a class="w-titulo" data-nav href="/libro/${esc(id)}">${esc(L.titulo)}</a><span class="muted small w-1l">${esc(L.autor || "")}</span></div>
    <div class="w-av-prog"><div class="w-anillo">${anillo(p, fin ? "var(--good)" : "var(--warm)")}<b class="num">${Math.round(p * 100)}%</b></div>
      <div class="stack" style="gap:0;min-width:0"><span class="num">pág. ${fmtN(pag)} de ${fmtN(L.paginas)}</span><span class="muted small">${fin ? "Completo" : `Faltan ${fmtN(faltan)} págs.${eta ? ` · ≈ ${eta}` : ""}`}</span></div></div></div>
    <a class="w-av-cover" data-nav href="/libro/${esc(id)}" aria-label="${esc(L.titulo)}">${portada(L)}</a>` };
}
function wRevelar(w) {
  const id = libroDe(w); if (!id) return { html: vacioLibro("Portada") };
  const { L, p } = datosLibro(id), pct = Math.round(p * 100);
  return { cls: "w-revela", html: `<div class="w-rv"><a class="revela ${p >= 1 ? "completa" : ""}" data-nav href="/libro/${esc(id)}" style="--p:${(p * 100).toFixed(2)}%" aria-label="${esc(L.titulo)}: ${pct}% leído"><div class="fantasma">${portada(L)}</div><div class="visible">${portada(L)}</div>${p > 0 && p < 1 ? `<span class="corte"></span>` : ""}</a>
    <div class="stack" style="gap:3px;min-width:0"><div class="w-eyebrow">Portada · ${pct}%</div><span class="w-rv-t">${esc(L.titulo)}</span><span class="muted small">${p >= 1 ? "Portada completa" : pct ? "Lee para descubrir el resto" : "Empieza a leer para descubrirla"}</span></div></div>` };
}
const firmaCrono = () => { const a = S.activa && S.libros[S.activa.l] ? S.activa : null; return a ? (a.corriendo ? "corre" : "pausa") + a.i : "no" + libroActual(); };
function wCrono() {
  const a = S.activa && S.libros[S.activa.l] ? S.activa : null, id = libroActual();
  return { cls: "w-crono " + (a ? (a.corriendo ? "corre" : "pausa") : ""), vivo: "crono", firma: firmaCrono(), html: `<div class="row between"><div class="w-eyebrow">Cronómetro</div><span class="small ${a ? "" : "muted"}">${a ? (a.corriendo ? `<span class="live-dot"></span> Leyendo` : "En pausa") : "Detenido"}</span></div>
    <div class="w-reloj num" data-w-reloj>${fmtClock(a ? transcurrido(a) : 0)}</div>
    <span class="muted small w-1l">${a ? esc(S.libros[a.l].titulo) : "No estás leyendo ahora"}</span>
    <div class="row w-acc">${a ? `<button class="btn sm" data-pausa>${a.corriendo ? "Pausar" : "Seguir"}</button><button class="btn sm primary" data-foco>Abrir</button>` : id ? `<button class="btn sm primary" data-iniciar="${esc(id)}">▶ Leer</button>` : `<a class="btn sm" data-nav href="/buscar">Buscar libro</a>`}</div>` };
}
const firmaTempo = () => { const e = estadoTempo(); return e.fase + (tSel || "") + (S.activa ? "a" : "") + (e.T?.seg || ""); };
function wTempo() {
  const e = estadoTempo(), id = libroActual(), base = { cls: "w-tempo " + e.fase, vivo: "tempo", firma: firmaTempo() };
  const cab = `<div class="row between"><div class="w-eyebrow">Temporizador</div>${e.fase === "libre" ? "" : `<button class="w-x" data-tempo-quitar aria-label="Quitar temporizador" title="Quitar">${IC.cerrar}</button>`}</div>`;
  if (e.fase === "libre") {
    const sel = tSel || S.yo?.meta_diaria || 20, puede = S.activa || id;
    return { ...base, html: `${cab}<b class="w-preg">¿Cuánto quieres leer hoy?</b>
      <div class="w-chips">${[...new Set([10, 20, 30, 45, 60, sel])].sort((a, b) => a - b).map((n) => `<button type="button" data-tempo-min="${n}" aria-pressed="${n === sel}">${n}</button>`).join("")}<button type="button" data-tempo-otro aria-label="Otro tiempo" title="Otro tiempo">+</button></div>
      <div class="row w-acc"><button class="btn sm primary" data-tempo-ir="${sel}" ${S.activa ? "" : id ? `data-iniciar="${esc(id)}"` : "disabled"}>${S.activa ? `⏲ ${sel} min` : `▶ ${sel} min`}</button></div>${puede ? "" : `<span class="muted small">Agrega un libro que estés leyendo.</span>`}` };
  }
  if (e.fase === "inicia") return { ...base, html: `${cab}<div class="muted small">Iniciando tu sesión…</div>` };
  const listo = e.fase === "listo", tot = e.T.seg, p = listo ? 1 : 1 - e.rest / tot;
  return { ...base, html: `${cab}<div class="w-tempo-ring">${anillo(p, listo ? "var(--good)" : "var(--accent)", 44, 6)}<div class="centro"><b class="num" data-w-tempo>${listo ? "¡Listo!" : fmtClock(e.rest)}</b><span class="muted" data-w-tempo-sub>${listo ? `+${fmtClock(-e.rest)} extra` : `de ${Math.round(tot / 60)} min`}</span></div></div>
    <div class="row w-acc" style="justify-content:center">${listo ? `<button class="btn sm" data-tempo-quitar>Otro</button>` : e.fase === "pausa" ? `<button class="btn sm" data-pausa>Seguir</button>` : `<span class="muted small">Leyendo…</span>`}${S.focoAbierto ? "" : `<button class="btn sm primary" data-foco>Abrir</button>`}</div>` };
}
/* ---------- widgets de progreso ---------- */
const eyebrow = (t, der = "") => `<div class="row between" style="gap:6px"><div class="w-eyebrow">${t}</div>${der ? `<span class="muted small num">${der}</span>` : ""}</div>`;
function wReto(w) {
  const a = new Date().getFullYear(), n = w.n || 12, L = Object.entries(S.estante).filter(([id, b]) => b.estado === "terminado" && b.fin && new Date(b.fin).getFullYear() === a && S.libros[id]).sort((x, y) => x[1].fin - y[1].fin).map(([id]) => S.libros[id]);
  const hoy = Date.now(), ini = new Date(a, 0, 1).getTime(), parte = (hoy - ini) / (new Date(a + 1, 0, 1).getTime() - ini), dif = L.length - Math.floor(n * parte), total = Math.min(36, Math.max(n, L.length));
  const lomo = (k) => { const b = L[L.length > 36 ? k + L.length - 36 : k]; if (!b) return `<i class="falta" style="--h:${58 + ((k * 37) % 30)}%"></i>`; const h = 56 + Math.min(44, (b.paginas || 200) / 14); return `<i style="--h:${Math.round(h)}%;--c:${pastel(b.titulo)};--g:${Math.min(2.2, 0.8 + (b.paginas || 200) / 420).toFixed(2)};--k:${k}" title="${esc(b.titulo)}"></i>`; };
  const msg = L.length >= n ? "¡Reto cumplido!" : dif > 0 ? `Vas ${pl(dif, "libro", "libros")} adelante` : dif === 0 ? "Vas a tiempo" : `${pl(n - L.length, "libro", "libros")} más y lo logras`;
  return { cls: "w-ancho w-reto", html: `${eyebrow(`Reto ${a}`, `${L.length} de ${n}`)}<div class="librero" aria-hidden="true">${[...Array(total)].map((_, k) => lomo(k)).join("")}</div><div class="row between" style="gap:6px"><b class="w-frase">${msg}</b><button class="btn ghost sm" style="padding:0" data-w-reto>Cambiar reto</button></div>` };
}
function wSemana() {
  const m = minutosPorDia(), hoy = dayKey(Date.now()), ini = weekStart(Date.now()), ds = [...Array(7)].map((_, k) => dayKey(ini + k * 864e5 + 3 * 3600e3));
  if (S.activa) m[hoy] = (m[hoy] || 0) + transcurrido(S.activa) / 60;
  const meta = S.yo?.meta_diaria || 20, max = Math.max(meta * 1.25, ...ds.map((d) => m[d] || 0)), tot = ds.reduce((a, d) => a + (m[d] || 0), 0), hechos = ds.filter((d) => d <= hoy).length, prev = ds.slice(0, hechos).reduce((a, d) => a + (m[addDays(d, -7)] || 0), 0), dif = Math.round(tot - prev);
  return { cls: "w-semana", html: `${eyebrow("Tu semana")}<div class="w-cifra"><b class="num">${fmtDur(tot * 60).replace(/^0 s$/, "0 min")}</b><span class="muted small">${prev < 1 ? "esta semana" : dif === 0 ? "igual que la pasada" : `${Math.abs(dif)} min ${dif > 0 ? "más" : "menos"} que a estas alturas de la pasada`}</span></div>
    <div class="barras" style="--meta:${(meta / max).toFixed(3)}">${ds.map((d, k) => `<div class="${d === hoy ? "es-hoy" : ""} ${(m[d] || 0) >= metaEn(d) ? "si" : ""}" title="${Math.round(m[d] || 0)} min"><i style="--v:${(((m[d] || 0) / max) * 100).toFixed(1)}%;--k:${k}"></i><small>${"LMMJVSD"[k]}</small></div>`).join("")}</div>` };
}
function wRacha() {
  const q = rachaMeta(), hitos = [3, 7, 14, 30, 60, 100, 200, 365, 1000], sig = hitos.find((h) => h > q.actual), p = q.actual / sig, t = Math.min(84, 46 + Math.sqrt(q.actual) * 6);
  return { cls: "w-racha", html: `${eyebrow("Racha", q.mejor > q.actual ? `mejor ${q.mejor}` : "")}<div class="w-flama" style="--t:${t.toFixed(0)}px">${FLAMA.replace('class="flama"', `class="flama${q.actual ? "" : " off"}"`)}<div><b class="num">${q.actual}</b><span class="muted small">${q.actual === 1 ? "día" : "días"}</span></div></div>
    <div class="stack" style="gap:5px"><div class="bar warm grueso"><i style="width:${Math.round(p * 100)}%"></i></div><span class="muted small">${q.enRiesgo ? "Lee hoy para no perderla" : `${pl(sig - q.actual, "día", "días")} para llegar a ${sig}`}</span></div>` };
}
function wNivel() {
  const xp = xpDe(), q = nivelDe(xp);
  return { cls: "w-nivel", html: `${eyebrow("Nivel", `${fmtN(xp)} XP`)}<div class="w-tempo-ring">${anillo(q.pct, `var(--nv${q.i})`, 44, 7)}<div class="centro"><b class="num" style="font-size:1.7rem">${q.cur.l}</b></div></div><div class="stack" style="gap:0;text-align:center"><b class="w-frase">${q.cur.n}</b><span class="muted small">${q.next ? `${fmtN(q.falta)} XP para ${q.next.n}` : "Nivel máximo"}</span></div>` };
}
function wMes() {
  const h = new Date(), a = h.getFullYear(), mes = h.getMonth(), m = minutosPorDia(), hoy = dayKey(Date.now()), n = new Date(a, mes + 1, 0).getDate(), hueco = (new Date(a, mes, 1).getDay() + 6) % 7;
  const ds = [...Array(n)].map((_, k) => dayKey(new Date(a, mes, k + 1, 12).getTime())), leidos = ds.filter((d) => m[d]).length;
  return { cls: "w-mes", html: `${eyebrow(h.toLocaleDateString("es-MX", { month: "long" }), pl(leidos, "día", "días"))}<div class="mes">${"LMMJVSD".split("").map((x) => `<small>${x}</small>`).join("")}${"<span></span>".repeat(hueco)}${ds.map((d, k) => { const v = m[d] || 0, q = v / metaEn(d); return `<span class="${q >= 1 ? "l3" : q >= 0.5 ? "l2" : v > 0 ? "l1" : ""} ${d === hoy ? "es-hoy" : ""} ${d > hoy ? "fut" : ""}" title="${Math.round(v)} min">${k + 1}</span>`; }).join("")}</div>` };
}
/* Una página mide unos 0.05 mm de grueso (dos por hoja) */
const COSAS = [[2.3, "un lápiz acostado… bueno, dos"], [6, "una taza de café"], [12, "una lata de refresco"], [21, "un libro de pie"], [30, "una botella de vino"], [45, "un gato sentado"], [75, "una mesa"], [100, "una guitarra"], [170, "una persona"], [330, "un avestruz y algo más"], [550, "una jirafa"], [1200, "un edificio de cuatro pisos"]];
function wTorre() {
  const por = {}; S.lecturas.forEach((x) => (por[x.l] = (por[x.l] || 0) + pagsDe(x)));
  Object.entries(S.estante).forEach(([id, b]) => { if (S.libros[id] && b.estado !== "lista") por[id] = Math.max(por[id] || 0, b.estado === "terminado" ? S.libros[id].paginas : b.pag || 0); });
  const l = Object.entries(por).filter(([id, n]) => n > 0 && S.libros[id]), tot = l.reduce((a, [, n]) => a + n, 0), cm = tot * 0.005, pasada = COSAS.filter(([c]) => c <= cm).pop(), sig = COSAS.find(([c]) => c > cm);
  const pisos = l.slice(-9), maxP = Math.max(1, ...pisos.map(([, n]) => n));
  return { cls: "w-torre", html: `${eyebrow("Torre de páginas")}<div class="torre" aria-hidden="true">${pisos.map(([id, n], k) => `<i style="--c:${pastel(S.libros[id].titulo)};--a:${(5 + (n / maxP) * 11).toFixed(1)}px;--w:${68 + ((k * 29) % 30)}%;--x:${((k * 17) % 9) - 4}px;--k:${k}" title="${esc(S.libros[id].titulo)}"></i>`).join("") || `<i class="falta" style="--a:14px;--w:80%"></i>`}</div>
    <div class="w-cifra"><b class="num">${cm < 100 ? cm.toFixed(1) + " cm" : (cm / 100).toFixed(2) + " m"}</b><span class="muted small">${fmtN(tot)} páginas apiladas. ${tot ? (pasada ? `Ya pasa ${pasada[1]}.` : `Te falta poco para ${sig[1]}.`) : "Tu primer libro pone la base."}</span></div>` };
}
function wLlegada(w) {
  const id = libroDe(w); if (!id) return { cls: "w-ancho", html: vacioLibro("¿Cuándo termino?") };
  const { L, fin, pag, p, faltan } = datosLibro(id), desde = Date.now() - 14 * 864e5, rec = S.lecturas.filter((x) => x.i >= desde), pags = rec.reduce((a, x) => a + pagsDe(x), 0), primero = Math.min(...rec.map((x) => x.i)), dias = rec.length ? Math.max(3, Math.min(14, (Date.now() - primero) / 864e5)) : 0, ritmo = dias ? pags / dias : 0;
  const n = ritmo >= 0.5 ? Math.max(1, Math.ceil(faltan / ritmo)) : 0, f = n && n <= 730 ? new Date(Date.now() + n * 864e5) : null;
  const cuando = fin ? "Terminado" : f ? f.toLocaleDateString("es-MX", { day: "numeric", month: "long", ...(f.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) }) : "Aún no lo sé";
  return { cls: "w-ancho w-llegada", html: `${eyebrow("¿Cuándo termino?", `${Math.round(p * 100)}%`)}<div class="w-cifra"><b>${cuando}</b><span class="muted small w-1l">${esc(L.titulo)}</span></div>
    <div class="ruta" style="--p:${(p * 100).toFixed(1)}%"><i></i><span class="aqui"></span><span class="meta-fin" aria-hidden="true">⚑</span></div>
    <span class="muted small">${fin ? "¡Bien hecho! Elige el siguiente." : f ? `Lees ${pl(Math.round(ritmo) || 1, "página", "páginas")} al día. ${faltan > 20 ? `Con ${Math.max(5, Math.round(ritmo * 0.3))} más, llegas ${pl(Math.max(1, n - Math.ceil(faltan / (ritmo + Math.max(5, Math.round(ritmo * 0.3))))), "día", "días")} antes.` : "Ya casi."}` : "Lee un par de días y calculamos tu fecha."}</span>` };
}
function wGustos() {
  const g = gustos(); if (!g.generos.length) return { cls: "w-gustos", html: `${eyebrow("Lo que más lees")}<span class="muted small">Registra tus libros y aquí verás tus géneros y autores favoritos.</span>` };
  const c = ["--p1", "--p3", "--p4", "--p2"], t = g.generos.slice(0, 4);
  return { cls: "w-gustos", html: `${eyebrow("Lo que más lees")}<div class="mezcla" aria-hidden="true">${t.map((x, k) => `<i style="--c:var(${c[k]});flex:${(x.pct * 100).toFixed(1)}"></i>`).join("")}</div><div class="stack" style="gap:4px">${t.slice(0, 3).map((x, k) => `<span class="small w-gen"><i style="--c:var(${c[k]})"></i><span class="w-1l">${esc(x.n)}</span><span class="num muted">${Math.round(x.pct * 100)}%</span></span>`).join("")}</div>${g.autores[0] ? `<span class="muted small w-1l">Tu autor: <b style="color:var(--ink);font-weight:500">${esc(g.autores[0].n)}</b></span>` : ""}` };
}
function wNota() {
  const l = (S.notas || []).filter((n) => n.t.length >= 12), imp = l.filter((n) => n.imp), de = imp.length ? imp : l, n = de[Math.floor(Date.now() / 864e5) % (de.length || 1)];
  return { cls: "w-ancho w-nota", html: n ? `${eyebrow("Tu frase")}<blockquote>${esc(n.t.length > 180 ? n.t.slice(0, 178) + "…" : n.t)}</blockquote><span class="muted small w-1l">${esc(S.libros[n.book_id]?.titulo || "")}${n.pag ? ` · pág. ${fmtN(n.pag)}` : ""}</span>` : `${eyebrow("Tu frase")}<span class="muted small">Guarda notas mientras lees y aquí te mostramos una distinta cada día.</span>` };
}
const PINTA = { avance: wAvance, revelar: wRevelar, cronometro: wCrono, temporizador: wTempo, reto: wReto, semana: wSemana, racha: wRacha, nivel: wNivel, mes: wMes, torre: wTorre, llegada: wLlegada, gustos: wGustos, nota: wNota };

function widgetHTML(w, i, total) {
  const r = PINTA[w.t](w);
  const ctl = editando ? `<div class="w-ctl">${i > 0 ? `<button data-w-mover="${i}" data-d="-1" aria-label="Mover antes" title="Mover antes">←</button>` : ""}${i < total - 1 ? `<button data-w-mover="${i}" data-d="1" aria-label="Mover después" title="Mover después">→</button>` : ""}${TIPOS[w.t].libro ? `<button data-w-libro="${i}" aria-label="Cambiar libro" title="Cambiar libro">📖</button>` : ""}<button data-w-quitar="${i}" aria-label="Quitar widget" title="Quitar">✕</button></div>` : "";
  return `<article class="w ${r.cls || ""}" data-w-i="${i}" data-w-t="${w.t}" ${r.vivo ? `data-w-vivo="${r.vivo}" data-w-firma="${esc(r.firma)}"` : ""}>${ctl}${r.html}</article>`;
}
export function seccionWidgets() {
  if (S.yo && S.yo.widgets == null && !pendiente && Array.isArray(ls.get(clave()))) guardar(lista()); // sube a tu cuenta el orden que tenías en este dispositivo
  const l = lista();
  return `<section class="sec" id="widgets"><div class="row between"><h2>Tus widgets</h2><div class="row" style="gap:6px">${l.length ? `<button class="btn ghost sm" data-w-editar>${editando ? "Listo" : "Editar"}</button>` : ""}<button class="btn sm ${ls.get("lm-w-visto", 0) < 2 ? "novedad" : ""}" data-w-nuevo>${IC.mas} Agregar</button></div></div>
  ${l.length ? `<div class="widgets ${editando ? "editando" : ""}">${l.map((w, i) => widgetHTML(w, i, l.length)).join("")}</div>` : `<div class="empty"><span>No tienes widgets.</span><button class="btn sm" data-w-nuevo>${IC.mas} Agregar widget</button></div>`}</section>`;
}
export function repintar() { const el = $("#widgets"); if (el) el.outerHTML = seccionWidgets(); }

/* ---------- modales ---------- */
function opcionesLibro(sel = "") {
  const ids = Object.keys(S.estante).filter((id) => S.libros[id] && ["leyendo", "terminado"].includes(S.estante[id].estado)).sort((a, b) => (S.estante[a].estado === "leyendo" ? 0 : 1) - (S.estante[b].estado === "leyendo" ? 0 : 1));
  return `<option value="">Libro actual (cambia solo)</option>${ids.map((id) => `<option value="${esc(id)}" ${id === sel ? "selected" : ""}>${esc(S.libros[id].titulo)}${S.estante[id].estado === "terminado" ? " · leído" : ""}</option>`).join("")}`;
}
function modalNuevo() {
  const l = lista(); ls.set("lm-w-visto", 2);
  modal(`<div class="row between" style="flex-wrap:nowrap"><div><div class="eyebrow">Widgets</div><h2>Elige los que te gusten</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <div class="w-cat">${Object.entries(TIPOS).map(([k, t]) => { const ya = t.unico && l.some((w) => w.t === k), q = PINTA[k]({ t: k }); return `<article class="w-op"><div class="w-prev" aria-hidden="true" inert><div class="w ${q.cls || ""}">${q.html}</div></div><div class="w-op-t"><b>${t.n}</b><span>${t.d}</span></div><button class="btn sm ${ya ? "" : "primary"}" data-w-agregar="${k}" ${ya ? "disabled" : ""} aria-label="Agregar ${esc(t.n)}">${ya ? "✓ Ya está" : "Agregar"}</button></article>`; }).join("")}</div>
  <span class="muted small">Los de libro siguen al que estés leyendo. Para fijarles otro, toca Editar en Inicio.</span>`, { ancho: true });
}
function modalReto() {
  const l = lista(), w = l.find((x) => x.t === "reto"); if (!w) return;
  modal(`<div class="eyebrow">Reto ${new Date().getFullYear()}</div><h2>¿Cuántos libros quieres leer este año?</h2><div class="w-chips" style="justify-content:center">${[6, 12, 18, 24, 36, 52].map((n) => `<button type="button" data-reto-n="${n}" aria-pressed="${n === (w.n || 12)}">${n}</button>`).join("")}</div>
  <form class="meta-paso" id="fReto"><label><input id="retoN" type="number" min="1" max="500" value="${w.n || 12}" inputmode="numeric" aria-label="Libros este año"><span class="muted small">libros</span></label></form>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-cerrar>Cancelar</button><button class="btn primary" data-reto-ok>Guardar</button></div>`);
}
function modalLibro(i) {
  const w = lista()[i]; if (!w) return;
  modal(`<div class="eyebrow">${esc(TIPOS[w.t].n)}</div><h2>¿Qué libro muestra?</h2>
  <div class="form"><label class="full">Libro<select id="wLibroCambio">${opcionesLibro(w.l || "")}</select></label></div>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-cerrar>Cancelar</button><button class="btn primary" data-w-libro-ok="${i}">Guardar</button></div>`);
}

/* ---------- eventos ---------- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || !S.yo) return; const d = b.dataset;
  if ("wNuevo" in d) return modalNuevo();
  if ("wEditar" in d) { editando = !editando; return repintar(); }
  if (d.wAgregar) { const l = lista(); l.push({ t: d.wAgregar }); guardar(l); cerrar(); toast(`Widget agregado: ${TIPOS[d.wAgregar].n}.`); repintar(); $("#widgets .w:last-child")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); return; }
  if (d.wQuitar) { const l = lista(); l.splice(Number(d.wQuitar), 1); guardar(l); if (!l.length) editando = false; return repintar(); }
  if (d.wMover) { const l = lista(), i = Number(d.wMover), j = i + Number(d.d); if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; guardar(l); return repintar(); }
  if (d.wLibro) return modalLibro(Number(d.wLibro));
  if (d.wLibroOk) { const l = lista(), w = l[Number(d.wLibroOk)]; if (w) { const v = $("#wLibroCambio").value; if (v) w.l = v; else delete w.l; guardar(l); } cerrar(); return repintar(); }
  if ("wReto" in d) return modalReto();
  if (d.retoN) { $("#retoN").value = d.retoN; $$("[data-reto-n]").forEach((x) => x.setAttribute("aria-pressed", x === b)); return; }
  if ("retoOk" in d) { const l = lista(), w = l.find((x) => x.t === "reto"), n = Math.max(1, Math.min(500, Math.round(Number($("#retoN").value) || 12))); if (w) { w.n = n; guardar(l); } cerrar(); toast(`Reto: ${pl(n, "libro", "libros")} este año.`); return repintar(); }
  if (d.tempoMin) { tSel = Number(d.tempoMin); return pintarVivos(true); }
  if ("tempoOtro" in d || "tempoAbrir" in d) return modalTempo(d.tempoAbrir);
  if (d.tempoElige) { $("#tempoIn").value = d.tempoElige; $$("[data-tempo-elige]").forEach((x) => x.setAttribute("aria-pressed", x === b)); return; }
  if (d.tempoIr) { arrancarTempo(d.tempoIr); return pintarVivos(true); } // si no hay sesión, app.js la inicia con data-iniciar
  if ("tempoPoner" in d) { arrancarTempo($("#tempoIn")?.value); cerrar(); return pintarVivos(true); }
  if ("tempoQuitar" in d) { ponerTempo(null); cerrar(); return pintarVivos(true); }
});
document.addEventListener("submit", (e) => { if (e.target.id === "fReto") { e.preventDefault(); return $("[data-reto-ok]")?.click(); } if (e.target.id === "fTempo") { e.preventDefault(); $("[data-tempo-poner]")?.click(); } });
document.addEventListener("input", (e) => { if (e.target.id === "tempoIn") $$("[data-tempo-elige]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.tempoElige === e.target.value)); });

/* ---------- reloj: cada segundo ---------- */
function pintarVivos(forzar = false) {
  $$("[data-w-vivo]").forEach((el) => {
    const i = Number(el.dataset.wI), l = lista(), w = l[i]; if (!w || w.t !== el.dataset.wT) return;
    const firma = el.dataset.wVivo === "crono" ? firmaCrono() : firmaTempo();
    if (forzar || firma !== el.dataset.wFirma) { el.outerHTML = widgetHTML(w, i, l.length); return; }
    if (el.dataset.wVivo === "crono" && S.activa) { const r = el.querySelector("[data-w-reloj]"); if (r) r.textContent = fmtClock(transcurrido(S.activa)); }
    if (el.dataset.wVivo === "tempo") {
      const e = estadoTempo(); if (!e.T || !e.T.ses) return;
      const arc = el.querySelector("[data-w-arc]"), C = Number(arc?.dataset.wArc || 0), listo = e.rest <= 0;
      if (arc) arc.setAttribute("stroke-dashoffset", (C * (listo ? 0 : e.rest / e.T.seg)).toFixed(2));
      const t = el.querySelector("[data-w-tempo]"), s = el.querySelector("[data-w-tempo-sub]");
      if (t) t.textContent = listo ? "¡Listo!" : fmtClock(e.rest);
      if (s && listo) s.textContent = `+${fmtClock(-e.rest)} extra`;
    }
  });
  const f = $("[data-tempo-foco]"); if (f) { const h = tempoFoco(); if (f.innerHTML !== h) f.innerHTML = h; f.hidden = !h; }
}
setInterval(() => { if (!S.yo) return; revisarTempo(); pintarVivos(); }, 1000);
