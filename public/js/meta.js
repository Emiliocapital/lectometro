// Lectómetro · meta de lectura: la figura que se completa cada día, el calendario del mes y los libros del año
import { $, $$, esc, fmtN, pl, metaEn, dayKey, addDays, weekStart, S, api, ErrorApi, cargarYo, nativa, avisarNativa, minutosDe, minutosConActiva, diasCumplidos, rachaMeta, pastel, FLAMA, IC } from "./base.js";
import { modal, cerrar, toast, decir, vibrar } from "./ui.js";
import { render, marco } from "./app.js";
import { anillo } from "./widgets.js";

/* Los dibujos pesan más que toda la meta: se piden al entrar y quien solo ve la portada no los descarga.
   Si aquí ya se había entrado (hay service worker), se piden de una vez, junto con los datos */
let FIGURAS;
export const cargarFiguras = () => import("./figuras.js").then((m) => { FIGURAS = m.FIGURAS; }, () => { throw new ErrorApi("Sin conexión. Revisa tu internet e intenta de nuevo.", 0); });
if (nativa() || navigator.serviceWorker?.controller) cargarFiguras().catch(() => {});

const hoyKey = () => dayKey(Date.now());
/* El día al que se suma la lectura en curso: el que tenía al empezar, aunque ya pasara la medianoche */
export const diaSesion = () => (S.activa ? dayKey(S.activa.i) : hoyKey());
/* La meta que cuenta hoy: si la subes después de cumplir, la nueva empieza mañana */
export const metaMin = () => metaEn(hoyKey());
export const avanceDe = (dia) => Math.max(0, Math.min(1, minutosDe(dia) / metaEn(dia)));
/* Minutos completos: así «12 de 20» y «te faltan 8» siempre suman */
export const minDe = (dia) => Math.floor(minutosDe(dia));
export const minHoy = () => minDe(hoyKey());
/* «de hoy», «de ayer» o «del 20 de diciembre» */
export function deDia(dia) { const h = hoyKey(); if (dia === h) return "de hoy"; if (dia === addDays(h, -1)) return "de ayer"; const [y, m, d] = dia.split("-").map(Number); return "del " + new Date(y, m - 1, d).toLocaleDateString("es-MX", { day: "numeric", month: "long" }); }

/* ---------- figuras: todo su avance sale de la variable CSS --av (0 a 1) ---------- */
const FIG0 = "bebida:cafe";
export function figuraDe(v = S.yo?.meta_fig) {
  const [k, t] = String(v || FIG0).split(":"), F = Object.hasOwn(FIGURAS, k) ? FIGURAS[k] : FIGURAS[FIG0.split(":")[0]], T = F.tonos.find((x) => x[0] === t) || F.tonos[0];
  return { F, T, v: `${F.k}:${T[0]}` };
}
/* La figura que se vio cada día: sin elegir, el café. Los días de antes de que hubiera figuras toman la primera que se eligió */
export function figuraEn(dia) { const h = S.yo?.figs || []; let v = h.length && dia < "2026-12-24" ? h[0][1] : FIG0; for (const [d, f] of h) if (d <= dia) v = f; return v; }
const tintes = (T) => Object.entries(T[2]).map(([c, x]) => `--f${c}:${x}`).join(";");
let nFig = 0; // cada dibujo lleva ids propios: puede haber varios en la misma pantalla
export function dibujo(v, av = 1, dia = "") {
  const { F, T } = figuraDe(v);
  return `<span class="fig fg-${F.k}${av >= 1 ? " llena" : ""}" style="--av:${av};${tintes(T)}"${dia ? ` data-fig-dia="${dia}"` : ""}><svg viewBox="0 0 120 120" aria-hidden="true">${F.svg("fg" + ++nFig, T[0])}</svg></span>`;
}
const mini = (v) => { const { F, T } = figuraDe(v); return `<span class="fig-mini fg-${F.k}" style="${tintes(T)}"><svg viewBox="0 0 24 24" aria-hidden="true">${F.mini(T[0])}</svg></span>`; };
/* Lleva un dibujo hasta su avance; el premio final (clase llena) espera a que termine de llenarse */
export function llenar(el, av) {
  void el.offsetWidth; // fija el punto de partida para que la transición corra
  el.style.setProperty("--av", av); clearTimeout(el._premio);
  if (av < 1) el.classList.remove("llena"); else if (!el.classList.contains("llena")) el._premio = setTimeout(() => el.classList.add("llena"), 1000);
}
const visto = {}; // último avance mostrado de cada día: la próxima vez la figura sube desde ahí
let tQuieta;
export function animarHoy() {
  $$("[data-fig-dia]").forEach((el) => llenar(el, avanceDe(el.dataset.figDia)));
  for (const d of [hoyKey(), diaSesion()]) visto[d] = avanceDe(d);
  despertar();
}
/* La figura de Inicio se mueve unos segundos y luego descansa: animarla sin parar gasta batería */
function despertar() { const f = $(".hero .fig"); if (!f) return; f.classList.remove("quieta"); clearTimeout(tQuieta); tQuieta = setTimeout(() => f.classList.add("quieta"), 14000); }
/* Cada segundo con el cronómetro corriendo; responde "meta" cuando se acaba de cumplir y "minuto" cuando hoy suma otro. La figura avanza de medio en medio punto para no gastar batería */
export function tickHoy() {
  const n = String(minHoy()); let paso = "";
  $$("[data-hoymin]").forEach((el) => { if (el.textContent !== n) { paso = "minuto"; el.textContent = n; el.closest("button")?.setAttribute("aria-label", etiquetaHoy()); } });
  const c = paso && $(".semana .es-hoy"), arco = c?.querySelector?.("[data-w-arc]"); if (c) c.title = n + " min"; arco?.setAttribute("stroke-dashoffset", (arco.dataset.wArc * (1 - avanceDe(hoyKey()))).toFixed(2));
  const d = diaSesion(), av = avanceDe(d), antes = visto[d]; if (antes !== undefined && Math.abs(av - antes) < 0.005 && av >= 1 === antes >= 1) return paso;
  $$(`[data-fig-dia="${d}"]`).forEach((el) => llenar(el, av)); visto[d] = av;
  if (antes === undefined || antes >= 1 || av < 1) return paso;
  vibrar(40); toast(`Cumpliste tu meta ${deDia(d)}.`); return "meta";
}

/* ---------- Inicio y pantalla de lectura ---------- */
const etiquetaHoy = () => `Llevas ${minHoy()} de ${metaMin()} minutos hoy. ${S.yo.meta_fig ? "Cambiar la meta o la figura" : "Elegir figura o cambiar la meta"}`;
export function metaHero() {
  const d = hoyKey(), n = minHoy(), meta = metaMin(), clasica = figuraDe().F.k === "anillo";
  const abre = `<button class="${clasica ? "meta-ring" : "meta-fig"}${n >= meta ? " lista" : ""}" data-editar-meta aria-label="${etiquetaHoy()}">${dibujo(undefined, visto[d] || 0, d)}`;
  if (clasica) return `${abre}<span class="centro"><b data-hoymin>${n}</b><span>de ${meta} min</span></span></button>`;
  return `${abre}<span class="meta-num"><b class="num" data-hoymin>${n}</b> <span>de ${meta} min</span></span>${S.yo.meta_fig ? "" : `<span class="meta-pista">Elegir figura</span>`}</button>`;
}
export function figuraLectura() { const d = diaSesion(), v = figuraEn(d); return figuraDe(v).F.k === "anillo" ? "" : dibujo(v, visto[d] || 0, d); }
export function semanaHTML() {
  const m = minutosConActiva(), ini = weekStart(Date.now()), hoy = hoyKey(); let hechos = 0;
  const dias = [..."LMMJVSD"].map((l, k) => { const d = dayKey(ini + k * 864e5 + 3 * 3600e3), v = m[d] || 0, q = Math.min(1, v / metaEn(d)); if (q >= 1) hechos++; return `<span class="${d === hoy ? "es-hoy" : ""}${d > hoy ? "fut" : ""}"${d > hoy ? "" : ` title="${Math.floor(v)} min"`}>${q < 1 ? anillo(q, "var(--warm)", 42, 11) : mini(figuraEn(d))}<small>${l}</small></span>`; }).join("");
  return `<button class="semana" data-ver-mes aria-label="Esta semana ${hechos ? `cumpliste tu meta ${pl(hechos, "día", "días")}` : "aún no cumples tu meta"}. Ver tu mes">${dias}</button>`;
}
export function rachaHTML() {
  const r = rachaMeta();
  return `<div class="hero-racha">${FLAMA.replace('class="flama"', `class="flama${r.actual ? "" : " off"}"`)}<span><b class="num">${r.actual}</b> ${r.actual === 1 ? "día" : "días"} de racha<small>${r.mejor ? `Tu mejor: ${r.mejor}` : "Cumple tu meta para empezar"}</small></span><button class="btn ghost sm" data-ver-mes>Ver mes</button></div>`;
}

/* ---------- ventana: minutos y figura ---------- */
let elegida = "", tonoDe = {}; // figura marcada en la ventana, aún sin guardar, y el último tono visto de cada una
/* Bajarla cierra el plazo, aunque queden días: por eso «una sola vez». También se lee en Ajustes */
export function metaTexto(me) {
  if (!me) return "";
  const dd = (n) => pl(n, "día", "días");
  if (me.abierta) return `Puedes subirla cuando quieras y bajarla una sola vez${me.ajuste && me.piso > 5 ? `, hasta ${me.piso} min` : ""}: tienes ${dd(me.cierraEn)}. Luego hay que esperar ${dd(me.espera)}.`;
  return `Puedes subirla cuando quieras; para bajarla ${me.abreEn === 1 ? "falta" : "faltan"} ${dd(me.abreEn)}. Esa espera crece con tu nivel.`;
}
const figTexto = () => `${figuraDe(elegida).F.d} Mañana empieza de nuevo.`;
const tonosHTML = () => { const { F, T } = figuraDe(elegida); return F.tonos.map((t) => `<button type="button" data-fig-tono="${t[0]}" aria-pressed="${t === T}">${mini(`${F.k}:${t[0]}`)}${esc(t[1])}</button>`).join(""); };
function modalMeta() {
  const me = S.yo.meta, act = S.yo.meta_diaria || 20, deHoy = metaMin(), min = me?.abierta ? me.piso || 5 : act;
  elegida = figuraDe().v; tonoDe = { [elegida.split(":")[0]]: elegida };
  const desde = act !== deHoy ? `Hoy cuenta tu meta de ${deHoy} min; la de ${act} empieza mañana.` : minutosDe(hoyKey()) >= deHoy ? "Hoy ya cumpliste: si la subes, la nueva empieza mañana." : "El cambio cuenta desde hoy; tus días anteriores no cambian.";
  modal(`<div class="row between modal-cab"><div><div class="eyebrow">Meta diaria</div><h2>¿Cuánto quieres leer al día?</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <form class="meta-paso" id="fMeta"><button type="button" class="icon-btn" data-meta-paso="-5" aria-label="Menos">−</button><label><input id="metaNueva" type="number" min="${min}" max="240" value="${act}" inputmode="numeric" aria-label="Minutos al día"><span class="muted small">minutos al día</span></label><button type="button" class="icon-btn" data-meta-paso="5" aria-label="Más">+</button></form>
  <div class="w-chips" role="group" aria-label="Minutos al día" style="justify-content:center">${[10, 15, 20, 30, 45, 60, 90].map((n) => `<button type="button" data-meta-elige="${n}" aria-pressed="${n === act}" ${n < min ? "disabled" : ""}>${n}</button>`).join("")}</div>
  <p class="notice">${metaTexto(me)} ${desde}</p>
  <div class="fig-sec"><div><h3 id="figT">¿Qué quieres ir completando?</h3><span class="muted small" id="figD" aria-live="polite">${figTexto()}</span></div>
  <div class="fig-grid" role="group" aria-labelledby="figT">${Object.values(FIGURAS).map((F) => { const si = elegida.startsWith(F.k + ":"); return `<button type="button" data-fig="${F.k}" aria-pressed="${si}">${dibujo(si ? elegida : F.k, 1)}<span>${esc(F.n)}</span></button>`; }).join("")}</div>
  <div class="fig-tonos" role="group" aria-label="Estilo de la figura">${tonosHTML()}</div></div>
  <div class="row modal-pie"><button class="btn" data-cerrar>Cancelar</button><button class="btn primary" data-guardar-meta>Guardar</button></div>`);
}
/* Al tocar una figura se vacía y se vuelve a llenar: así se ve cómo avanza */
function mostrarElegida() {
  const k = elegida.split(":")[0], b = $(`.fig-grid [data-fig="${k}"]`); if (!b) return; tonoDe[k] = elegida;
  $$(".fig-grid [data-fig]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  b.querySelector(".fig").outerHTML = dibujo(elegida, 0); llenar(b.querySelector(".fig"), 1);
}
const marcar = (campo, dato) => { const v = $(campo)?.value; $$(`[data-${dato}]`).forEach((x) => x.setAttribute("aria-pressed", x.getAttribute(`data-${dato}`) === v)); };
/* Cierra la ventana desde la que se guardó, no otra que se haya abierto mientras respondía el servidor */
const cerrarEsta = (w) => { if ($("#capa .modal") === w) cerrar(); };
async function guardarMeta(b) {
  const n = Math.round(Number($("#metaNueva").value)), v = Math.min(240, n), body = {}, { F, T, v: fig } = figuraDe(elegida), w = $("#capa .modal");
  if (!(n >= 5)) return toast("Escribe cuántos minutos, de 5 a 240.");
  if (v !== S.yo.meta_diaria) body.meta_diaria = v;
  if (fig !== S.yo.meta_fig) body.meta_fig = fig;
  if (Object.keys(body).length) {
    b.disabled = true; await api("yo", { method: "PATCH", body }); await cargarYo();
    toast([body.meta_diaria && `Meta diaria: ${v} min${metaMin() === v ? "" : " desde mañana"}.`, body.meta_fig && `Tu figura: ${F.n}, ${T[1]}.`].filter(Boolean).join(" "));
  }
  cerrarEsta(w); render();
}

/* ---------- ventana: los días cumplidos del mes ---------- */
let mesEn = "";
const mesDe = (k) => k.slice(0, 7), lista = (l) => new Intl.ListFormat("es", { type: "conjunction" }).format(l.map(String));
function modalMes() {
  mesEn = mesDe(hoyKey());
  modal(`<div class="row between modal-cab"><div class="eyebrow">Los días que cumpliste tu meta</div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <div class="mes-cab"><button class="icon-btn" data-mes-mover="-1" aria-label="Mes anterior">‹</button><h2 id="mesT" aria-live="polite"></h2><button class="icon-btn" data-mes-mover="1" aria-label="Mes siguiente">›</button></div>
  <div id="mesC"></div>`);
  pintarMes();
}
function pintarMes() {
  const [y, mo] = mesEn.split("-").map(Number), hoy = hoyKey(), m = minutosConActiva(), cuenta = new Map(), si = [], casi = [];
  const primero = mesDe([hoy, ...Object.keys(m)].sort()[0]), f = new Date(y, mo - 1, 1), nombre = f.toLocaleDateString("es-MX", { month: "long" }), hueco = (f.getDay() + 6) % 7;
  const dias = [...Array(new Date(y, mo, 0).getDate())].map((_, k) => {
    const d = `${mesEn}-${String(k + 1).padStart(2, "0")}`, v = m[d] || 0, q = v / metaEn(d), fig = figuraEn(d);
    if (q >= 1) { const { F } = figuraDe(fig); si.push(k + 1); cuenta.set(F, (cuenta.get(F) || 0) + 1); } else if (v > 0) casi.push(k + 1);
    return `<div class="${d === hoy ? "es-hoy" : ""}${d > hoy ? "fut" : ""}"${d > hoy ? "" : ` title="${v ? Math.floor(v) + " min" : "Sin lectura"}"`}><small>${k + 1}</small>${q >= 1 ? mini(fig) : v > 0 ? anillo(q, "var(--warm)", 40, 12) : "<i></i>"}</div>`;
  }).join("");
  const total = diasCumplidos().length, r = rachaMeta(), foco = document.activeElement;
  $("#mesT").textContent = nombre[0].toUpperCase() + nombre.slice(1) + " " + y;
  $('[data-mes-mover="-1"]').disabled = mesEn <= primero; $('[data-mes-mover="1"]').disabled = mesEn >= mesDe(hoy);
  if (foco?.dataset?.mesMover && foco.disabled) ($("[data-mes-mover]:not(:disabled)") || $("#capa .modal")).focus();
  $("#mesC").innerHTML = `<div class="mes-fig" role="img" aria-label="${si.length ? `Cumpliste tu meta ${si.length === 1 ? "el día" : "los días"} ${lista(si)}.` : `Sin días cumplidos en ${nombre}.`}${casi.length ? ` A medias: ${lista(casi)}.` : ""}">${[..."LMMJVSD"].map((l) => `<b>${l}</b>`).join("")}${"<span></span>".repeat(hueco)}${dias}</div>
  <p class="mes-total"><span>${si.length ? `${lista([...cuenta].map(([F, n]) => `<b class="num">${n}</b> ${n === 1 ? F.uno : F.varios}`))} en ${nombre}` : total ? `Sin días cumplidos en ${nombre}.` : "Cumple tu meta un día y aquí aparecerá tu primera figura."}</span>${total ? `<span class="muted small">${fmtN(total)} ${total === 1 ? "día" : "días"} en total · tu mejor racha: ${pl(r.mejor, "día", "días")}</span>` : ""}</p>`;
}

/* ---------- libros del año (el mismo número que usan los widgets del teléfono y la Mac) ---------- */
const listaW = () => (Array.isArray(S.yo?.widgets) ? S.yo.widgets : []);
const metaAnual = () => { const n = listaW().find((w) => w?.t === "reto")?.n; return n > 0 ? n : 0; };
/* Por fecha de término: releer un libro no lo quita del año */
const delAnio = (a) => Object.entries(S.estante).filter(([id, b]) => b.fin && new Date(b.fin).getFullYear() === a && S.libros[id]).sort((x, y) => x[1].fin - y[1].fin).map(([id]) => S.libros[id]);
/* ¿Este libro es el que completa la meta del año? Del año en que se terminó: en enero aún se puede registrar uno de diciembre */
export const cumplioAnual = (id) => { const n = metaAnual(), f = S.estante[id]?.fin, L = n && f ? delAnio(new Date(f).getFullYear()) : []; return n > 0 && L.length === n && L.some((b) => b.id === id); };
const TOPE = 52; // lomos que caben en el librero
export function anualHTML() {
  const hoy = new Date(), a = hoy.getFullYear(), n = metaAnual(), L = delAnio(a);
  if (!n) return `<div class="anual sin"><div><b>¿Cuántos libros quieres leer al año?</b><span class="muted small">Cada libro que termines ocupa su lugar en tu librero.</span></div><button class="btn sm" data-meta-anual>Poner meta</button></div>`;
  const ini = new Date(a, 0, 1), fin = new Date(a + 1, 0, 1), quedan = Math.max(1, Math.ceil((fin - hoy) / 864e5)), dif = L.length - Math.floor((n * (hoy - ini)) / (fin - ini)), falta = n - L.length, cada = Math.floor(quedan / Math.max(1, falta));
  /* En diciembre solo se da por cerrado si ya no alcanza: menos de la mitad de los días por libro que pide la meta (y nunca más de 5) */
  const cierra = hoy.getMonth() === 11 && quedan / falta < Math.min(5, 182 / n);
  const msg = falta <= 0 ? "¡Meta del año cumplida!" : cierra ? `${quedan === 1 ? "Queda" : "Quedan"} ${pl(quedan, "día", "días")} de ${a}. En enero empieza tu librero de ${a + 1}.` : dif > 0 ? `Vas ${pl(dif, "libro", "libros")} adelante.` : dif === 0 ? "Vas a tiempo." : `Te ${falta === 1 ? "falta" : "faltan"} ${pl(falta, "libro", "libros")}${cada > 1 ? `: uno cada ${cada} días` : ""}.`;
  const lugares = Math.min(TOPE, Math.max(n, L.length)), llenos = falta <= 0 ? lugares : n > TOPE ? Math.min(TOPE - 1, Math.ceil((L.length / n) * TOPE)) : L.length, ultimos = L.slice(L.length - llenos);
  const lomo = (k) => { const b = ultimos[k]; if (!b) return `<i class="falta" style="--h:${58 + ((k * 37) % 30)}%"></i>`; const p = b.paginas || 200; return `<i style="--h:${Math.round(56 + Math.min(44, p / 14))}%;--c:${pastel(b.titulo)};--g:${Math.min(2.2, 0.8 + p / 420).toFixed(2)};--k:${k}" title="${esc(b.titulo)}"></i>`; };
  return `<div class="anual"><div class="row between"><div><div class="eyebrow">Tu ${a} en libros</div><b><span class="num">${L.length}</span> de ${n}</b></div><button class="btn ghost sm" data-meta-anual>Cambiar</button></div><div class="librero" style="--n:${lugares}" aria-hidden="true">${[...Array(lugares)].map((_, k) => lomo(k)).join("")}</div><span class="muted small">${msg}</span></div>`;
}
function modalAnual() {
  const n = metaAnual(), v = n || 12;
  modal(`<div class="row between modal-cab"><div><div class="eyebrow">Meta del año</div><h2>¿Cuántos libros quieres leer al año?</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <form class="meta-paso" id="fAnual"><button type="button" class="icon-btn" data-anual-paso="-1" aria-label="Menos">−</button><label><input id="anualN" type="number" min="1" max="500" value="${v}" inputmode="numeric" aria-label="Libros al año"><span class="muted small">libros al año</span></label><button type="button" class="icon-btn" data-anual-paso="1" aria-label="Más">+</button></form>
  <div class="w-chips" role="group" aria-label="Libros al año" style="justify-content:center">${[6, 12, 18, 24, 36, 52].map((x) => `<button type="button" data-anual-elige="${x}" aria-pressed="${x === v}">${x}</button>`).join("")}</div>
  <p class="notice">Cuentan los libros que terminas o marcas como leídos en el año. Si uno es de antes, cambia su fecha en la ficha del libro. Cada enero tu librero empieza vacío.</p>
  <div class="row modal-pie">${n ? `<button class="btn ghost danger" data-anual-quitar>Quitar meta</button>` : ""}<button class="btn" data-cerrar>Cancelar</button><button class="btn primary" data-anual-guardar>Guardar</button></div>`);
}
async function guardarAnual(b, n) {
  if (!(n >= 0)) return toast("Escribe cuántos libros, desde 1.");
  const w = $("#capa .modal"), widgets = [{ t: "reto", ...(n ? { n } : {}) }, ...listaW().filter((x) => x?.t !== "reto")].slice(0, 24); b.disabled = true;
  await api("yo", { method: "PATCH", body: { widgets } }); S.yo.widgets = widgets; avisarNativa(); cerrarEsta(w); toast(n ? `Meta del año: ${pl(n, "libro", "libros")}.` : "Meta del año quitada."); render();
}

/* ---------- eventos ---------- */
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if ("editarMeta" in d) return modalMeta();
    if (d.metaPaso) { const c = $("#metaNueva"), q = Number(c.value) / 5 || 0, p = Number(d.metaPaso); c.value = Math.max(Number(c.min), Math.min(240, (p > 0 ? Math.floor(q) : Math.ceil(q)) * 5 + p)); return marcar("#metaNueva", "meta-elige"); } // al múltiplo de 5 que sigue: de 22 sube a 25 y baja a 20
    if (d.metaElige) { $("#metaNueva").value = d.metaElige; return marcar("#metaNueva", "meta-elige"); }
    if (d.fig) { if (!elegida.startsWith(d.fig + ":")) elegida = tonoDe[d.fig] || figuraDe(d.fig).v; mostrarElegida(); $(".fig-tonos").innerHTML = tonosHTML(); $("#figD").textContent = figTexto(); return; }
    if (d.figTono) { elegida = `${elegida.split(":")[0]}:${d.figTono}`; $$("[data-fig-tono]").forEach((x) => x.setAttribute("aria-pressed", x === b)); return mostrarElegida(); }
    if ("guardarMeta" in d) return await guardarMeta(b);
    if ("verMes" in d) return modalMes();
    if (d.mesMover) { const [y, m] = mesEn.split("-").map(Number); mesEn = mesDe(dayKey(new Date(y, m - 1 + Number(d.mesMover), 1).getTime())); return pintarMes(); }
    if ("metaAnual" in d) return modalAnual();
    if (d.anualPaso) { const c = $("#anualN"); c.value = Math.max(1, Math.min(500, (Math.round(Number(c.value)) || 0) + Number(d.anualPaso))); return marcar("#anualN", "anual-elige"); }
    if (d.anualElige) { $("#anualN").value = d.anualElige; return marcar("#anualN", "anual-elige"); }
    if ("anualGuardar" in d) { const n = Math.round(Number($("#anualN").value)); return await guardarAnual(b, n >= 1 ? Math.min(500, n) : NaN); }
    if ("anualQuitar" in d) return await guardarAnual(b, 0);
  } catch (er) { toast(er.message); b.disabled = false; if (b.isConnected && document.activeElement === document.body) b.focus(); }
});
/* Más y Menos cambian un número que está en otro lado: a quien usa lector de pantalla se le dice cuánto quedó */
document.addEventListener("click", (e) => { const p = e.target.closest("[data-meta-paso],[data-anual-paso]")?.dataset; if (p) decir(p.metaPaso ? `${$("#metaNueva").value} minutos al día` : `${pl($("#anualN").value, "libro", "libros")} al año`); });
document.addEventListener("input", (e) => { if (e.target.id === "metaNueva") marcar("#metaNueva", "meta-elige"); if (e.target.id === "anualN") marcar("#anualN", "anual-elige"); });
document.addEventListener("submit", (e) => { const f = { fMeta: "[data-guardar-meta]", fAnual: "[data-anual-guardar]" }[e.target.id]; if (f) { e.preventDefault(); $(f)?.click(); } });
/* Si la app se quedó abierta desde ayer, hoy empieza vacía, haya internet o no. Y si leíste en otro aparato o pausaste con el widget, se nota al volver */
let dia = hoyKey();
const sello = () => JSON.stringify([S.activa && [S.activa.i, S.activa.corriendo, S.activa.acum], S.lecturas.length, S.lecturas.at(-1)?.id, S.estante, S.yo.metas, S.yo.figs]);
const pintar = () => (S.focoAbierto || /^\/(leer)?$/.test(location.pathname) ? render() : marco());
function revisarDia() {
  if (document.visibilityState !== "visible") return; const d = hoyKey(), otro = d !== dia; dia = d; if (!S.yo) return despertar();
  if (otro) pintar(); else { despertar(); if (Date.now() - S.cargado < 60e3) return; }
  const antes = otro || sello(); cargarYo().then(() => { if (S.yo && sello() !== antes) pintar(); }).catch(() => {});
}
document.addEventListener("visibilitychange", revisarDia); window.addEventListener("online", revisarDia);
setInterval(() => { if (hoyKey() !== dia) revisarDia(); }, 60e3);
