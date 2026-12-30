// Lectómetro · los niveles como una colección de cinco tomos: el librero, el tomo abierto y las portadas pequeñas
import { $, $$, esc, fmtN, S, NIVELES, nivelDe, xpDe } from "./base.js";
import { DESBLOQUEOS, nivelActual } from "./ui.js";
import { hojaViva, HAY_SONIDO, conSonido, ponSonido } from "./papel.js";
/* Tela, tinta del grabado y tamaño del lomo: cada tomo es más grueso y alto que el anterior */
const TOMOS = [
  { tela: "#9AA7C0", tinta: "#3E0820", a: 42, h: 184, lema: "Aquí empieza la historia", arte: '<path d="M14 8h20v32l-10-8-10 8z"/><path d="M19 15h10M19 20h10"/>' },
  { tela: "#E5A3AD", tinta: "#3E0820", a: 50, h: 194, lema: "Ya no sueltas el libro", arte: '<circle cx="15" cy="26" r="7.5"/><circle cx="33" cy="26" r="7.5"/><path d="M22.5 25q1.5-2 3 0M7.500 25 4 17M40.500 25 44 17"/>' },
  { tela: "#667436", tinta: "#FFF8E8", a: 60, h: 204, lema: "Lees entre líneas", arte: '<path d="M39 7C24 9 14 19 12 36c9-1 23-8 27-29z"/><path d="M8 42c5-13 13-21 23-27M17 30l9 .5M21 24l9 0"/>' },
  { tela: "#621E3E", tinta: "#F6D9DE", a: 70, h: 214, lema: "Tu librero ya habla de ti", arte: '<path d="M18 34h12M19 38h10M21 42h6M24 34v-9M15.500 24a10 10 0 1 1 17 0c-2 3-3 5-3 10h-11c0-5-1-7-3-10zM20 21l4 4 4-4"/><path d="M24 3v3M8 10l2 2M40 10l-2 2M4 22h3M41 22h3"/>' },
  { tela: "#EACE94", tinta: "#4C0C29", a: 82, h: 226, lema: "De ti se cuentan historias", arte: '<path d="M9 35 6 15l10 8 8-14 8 14 10-8-3 20zM9 40h30"/><circle cx="24" cy="29" r="2.500"/><circle cx="6" cy="12" r="1.500"/><circle cx="24" cy="6" r="1.500"/><circle cx="42" cy="12" r="1.500"/>' },
];
const grabado = (k) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TOMOS[k].arte}</svg>`, tela = (k) => `--tela:${TOMOS[k].tela};--tinta:${TOMOS[k].tinta}`;
const PRIMERO = ["Cronómetro, notas y estadísticas", "Liga y mensajes con fotos y audios", "Bingo de 9 casillas y resumen del año", "Buzón y voto por el tema del mes", "Colores Vino y Beige"];
export const portadaNivel = (k, cls = "") => `<span class="tomo-p ${cls}" style="${tela(k)}" aria-hidden="true">${grabado(k)}<b>${NIVELES[k].l}</b></span>`;

/* El canto de las páginas se llena conforme juntas XP y el listón marca dónde vas */
const canto = (pct, t) => `<div class="nl-canto" role="img" aria-label="${t}"><i style="width:${(pct * 100).toFixed(1)}%"></i><u style="left:${(pct * 100).toFixed(1)}%"></u></div>`;
export function nivelHTML() {
  const xp = xpDe(), n = nivelDe(xp), yo = nivelActual(), k = Math.max(n.i, yo);
  return `<a class="nivel-lib" data-nav href="/perfil?s=premios">${portadaNivel(k)}<span class="stack" style="gap:7px;min-width:0"><span><span class="eyebrow">Tomo ${NIVELES[k].l} de ${NIVELES.length}</span><b class="n-nom">${NIVELES[k].n}</b></span>${canto(n.pct, n.next ? `${Math.round(n.pct * 100)}% del camino a ${n.next.n}` : "Colección completa")}<span class="muted small">${n.next ? `<span class="num">${fmtN(xp)}</span> XP · faltan <span class="num">${fmtN(n.falta)}</span> para ${n.next.n}` : `<span class="num">${fmtN(xp)}</span> XP · colección completa`}</span></span></a>`;
}
export function libreroHTML() {
  const yo = nivelActual();
  return `<div class="nl-librero"><div class="nl-repisa" role="tablist" aria-label="Los cinco niveles">${NIVELES.map((n, k) => `<button class="nl-lomo${k > yo ? " cerrado" : ""}" role="tab" id="lomo${k}" aria-controls="tomo" aria-selected="${k === yo}" tabindex="${k === yo ? 0 : -1}" data-tomo="${k}" style="${tela(k)};--a:${TOMOS[k].a};--h:${TOMOS[k].h}px" aria-label="Nivel ${n.n}${k > yo ? ", por desbloquear" : k === yo ? ", tu nivel" : ", desbloqueado"}"><i>${n.l}</i><span>${n.n}</span>${grabado(k)}</button>`).join("")}</div><div class="tabla-l"></div></div><div class="nl-abierto" id="tomo" role="tabpanel" tabindex="0">${paginas(yo)}</div><div class="row between nl-pie"><span class="muted small">Arrastra la hoja para pasarla.</span>${HAY_SONIDO ? `<button class="btn sm" data-son-hojas aria-pressed="${conSonido()}">Sonido de hojas: ${conSonido() ? "sí" : "no"}</button>` : ""}</div>`;
}
function paginas(k) {
  const yo = nivelActual(), xp = xpDe(), n = NIVELES[k], sig = NIVELES[k + 1], hecho = k <= yo, falta = n.min - xp, l = k ? DESBLOQUEOS[k] : PRIMERO, pct = Math.max(0, Math.min(1, k <= nivelDe(xp).i ? (sig ? (xp - n.min) / (sig.min - n.min) : 1) : xp / n.min));
  const pie = S.yo.admin && falta > 0 ? "Lo tienes abierto porque Lectómetro es tuyo." : !hecho ? `Te faltan <b class="num">${fmtN(falta)}</b> XP para abrirlo.` : sig && k === nivelDe(xp).i ? `Faltan <b class="num">${fmtN(sig.min - xp)}</b> XP para el siguiente tomo.` : "Este tomo ya es tuyo.";
  return `<div class="nl-pag izq" style="${tela(k)}">${portadaNivel(k, "g")}<span class="eyebrow">Tomo ${n.l}</span><h3>${n.n}</h3><p>${TOMOS[k].lema}</p>${canto(pct, `${Math.round(pct * 100)}%`)}<span class="small">${pie}</span></div>
  <div class="nl-pag der"><span class="eyebrow">Índice</span><ol>${l.map((x) => `<li class="${hecho ? "ok" : ""}"><span>${esc(x)}</span><i aria-hidden="true"></i><b>${hecho ? "Abierto" : "Cerrado"}</b></li>`).join("")}</ol><span class="muted small">${n.min ? `Se abre con ${fmtN(n.min)} XP` : "Se abre al crear tu cuenta"}</span></div>`;
}
const cual = () => $$(".nl-lomo").findIndex((b) => b.getAttribute("aria-selected") === "true");
const poner = (k) => { $$(".nl-lomo").forEach((b, j) => { b.setAttribute("aria-selected", String(j === k)); b.tabIndex = j === k ? 0 : -1; }); const t = $("#tomo"); t.setAttribute("aria-labelledby", "lomo" + k); [...t.children].forEach((x) => x.classList.contains("motor") || x.remove()); t.insertAdjacentHTML("afterbegin", paginas(k)); };
/* El tomo se hojea con el dedo; de un salto largo pasa una sola hoja y llega directo */
let salto = null;
const viva = (t) => (t._hoja ||= hojaViva(t, { margen: 14, lomo: () => (matchMedia("(max-width:640px)").matches ? 0 : 0.5), hay: (d) => !!NIVELES[salto ?? cual() + d], cambia: (d) => { const de = cual(), a = t._vuelve ?? salto ?? de + d; t._vuelve = t._vuelve == null ? de : null; poner(a); }, alPasar: () => { t._vuelve = null; salto = null; } }));
export const activarTomos = () => { const t = $("#tomo"); if (t) viva(t); };
const abrir = (k, foco) => { const a = cual(), t = $("#tomo"), h = viva(t); if (h.activa) return; if (k !== a) { salto = k; t._vuelve = null; if (!h.pasar(k > a ? 1 : -1)) { salto = null; t._vuelve = null; } } if (foco) $("#lomo" + k).focus(); };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-son-hojas]"); if (!b) return; ponSonido(!conSonido()); b.setAttribute("aria-pressed", String(conSonido())); b.textContent = conSonido() ? "Sonido de hojas: sí" : "Sonido de hojas: no"; });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-tomo]"); if (b) abrir(Number(b.dataset.tomo)); });
document.addEventListener("keydown", (e) => { const b = e.target.closest?.("[data-tomo]"), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (b && d) { e.preventDefault(); abrir((Number(b.dataset.tomo) + d + NIVELES.length) % NIVELES.length, true); } });
