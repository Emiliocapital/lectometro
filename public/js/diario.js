// Lectómetro · Diario: un cuaderno por libro para anotar lo que quieres recordar y releerlo pasando las hojas
import { $, esc, fmtN, fecha, pl, S, api, portada, IC } from "./base.js";
import { modal, cerrar, toast, confirmar } from "./ui.js";
import { hojaViva, HAY_SONIDO, conSonido } from "./papel.js";
const FILAS = 12, ancho = () => matchMedia("(min-width:760px)").matches;
/* Reparte una anotación en hojas de doce renglones, sin cortar palabras */
export function repartir(t, cols = 31, filas = FILAS) {
  const hojas = [], l = []; for (const par of String(t || "").split("\n")) { let r = ""; for (let w of par.split(" ")) { while (w.length > cols) { if (r) { l.push(r); r = ""; } l.push(w.slice(0, cols)); w = w.slice(cols); } if (r && (r + " " + w).length > cols) { l.push(r); r = w; } else r = r ? r + " " + w : w; } l.push(r); } // cada renglón cuenta
  for (let i = 0; i < l.length; i += filas) hojas.push(l.slice(i, i + filas).join("\n")); return hojas.length ? hojas : [""];
}
export async function abrirDiario(id, { escribir = false } = {}) {
  const [d] = await Promise.all([api("notas?book=" + encodeURIComponent(id)), document.fonts?.load("500 22px Caveat").catch(() => {})]); if (!S.libros[id]) S.libros[id] = (await api("libros/" + id)).libro;
  const L = S.libros[id], src = /^https:/.test(L.portada || "") ? "/api/img?u=" + encodeURIComponent(L.portada) : L.portada; let notas = d.notas.slice().reverse(), k = 0, borrador = { t: "", pag: S.estante[id]?.pag || "" }, edita = null, C = [];
  const armar = () => { C = [
    { h: `<div class="di-tapa">${src ? `<img src="${esc(src)}" alt="Portada de ${esc(L.titulo)}">` : `<strong>${esc(L.titulo)}</strong><span>${esc(L.autor)}</span>`}</div>` },
    { h: `<div class="di-hoja di-centro"><small>Diario de lectura</small><h3>${esc(L.titulo)}</h3><p>${esc(L.autor)}</p><small>${notas.length ? pl(notas.length, "anotación", "anotaciones") : "Tu primera anotación va en la siguiente hoja"}<br>Solo tú lo puedes leer en la app</small></div>` },
    ...notas.flatMap((n) => { const hs = repartir(n.t); return hs.map((t, i) => ({ n: n.id, h: `<div class="di-hoja"><header><span>${fecha(n.f)}</span><span>${n.pag ? `pág. ${fmtN(n.pag)}` : ""}</span></header><div class="di-texto" data-renglon="30">${esc(t)}</div><footer>${i < hs.length - 1 ? `<span>sigue…</span>` : `<button data-di="editar" data-n="${esc(n.id)}">Editar</button><button data-di="borrar" data-n="${esc(n.id)}">Borrar</button>`}</footer></div>` })); }),
    { nueva: 1, h: "" },
  ]; };
  const papelNuevo = () => { const b = edita || borrador; return `<div class="di-hoja di-nueva"><header><span>${edita ? "Editar anotación" : "Hoy, " + fecha(Date.now())}</span><label>pág. <input id="diPag" inputmode="numeric" maxlength="5" value="${esc(String(b.pag || ""))}" aria-label="Página del libro"></label></header><textarea id="diTxt" data-renglon="30" maxlength="2000" aria-label="Tu anotación" placeholder="¿Qué quieres recordar?">${esc(b.t)}</textarea><footer>${edita ? `<button data-di="cancelar">Cancelar</button>` : "<span></span>"}<button class="di-guardar" data-di="guardar">Guardar</button></footer></div>`; };
  const m = modal(`<div class="row between"><h2>Mi diario</h2><div class="row" style="gap:6px">${HAY_SONIDO ? `<button class="btn sm" data-son-hojas aria-pressed="${conSonido()}">Sonido de hojas: ${conSonido() ? "sí" : "no"}</button>` : ""}<button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div></div><div class="di" tabindex="-1"></div><div class="row between"><button class="btn sm" data-di="-1">Anterior</button><button class="btn primary sm" data-di="escribir">Escribir</button><button class="btn sm" data-di="1">Siguiente</button></div>`, { ancho: true }), z = m.querySelector(".di"); m.classList.add("diario");
  const por = () => (ancho() ? 2 : 1), total = () => Math.ceil(C.length / por()), cara = (i) => { const c = C[i]; return !c ? `<div class="di-hoja"></div>` : c.nueva || (edita && c.n === edita.id) ? papelNuevo() : c.h; };
  const recuerda = () => { const t = $("#diTxt"); if (!t) return; const b = edita || borrador; b.t = t.value; b.pag = $("#diPag").value; };
  const ver = () => { recuerda(); [...z.children].forEach((x) => x.classList.contains("motor") || x.remove()); const n = por(); z.classList.toggle("doble", n === 2); z.insertAdjacentHTML("afterbegin", [...Array(n)].map((_, i) => `<div class="di-cara">${cara(k * n + i)}</div>`).join("")); m.querySelector('[data-di="-1"]').disabled = !k; m.querySelector('[data-di="1"]').disabled = k >= total() - 1; m.querySelector('[data-di="escribir"]').hidden = !!$("#diTxt"); };
  const v = hojaViva(z, { margen: 22, lomo: () => (ancho() ? 0.5 : 0), hay: (x) => (destino ?? k + x) >= 0 && (destino ?? k + x) < total(), cambia: (x) => { if (previa != null) { k = previa; previa = null; } else { previa = k; k = destino ?? k + x; } ver(); }, alPasar: () => { previa = destino = null; } });
  let destino = null, previa = null; const ir = (a) => { if (v.activa || a === k || a < 0 || a >= total()) return; destino = a; previa = null; if (!v.pasar(a > k ? 1 : -1)) destino = previa = null; if (document.activeElement?.disabled) z.focus({ preventScroll: true }); };
  const donde = (f) => Math.floor(C.findIndex(f) / por());
  const alDia = (l) => { notas = l; S.notas = [...(S.notas || []).filter((n) => n.book_id !== id), ...l].sort((a, b) => b.f - a.f); armar(); };
  m.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-di]"); if (!b) return; const q = b.dataset.di, n = notas.find((x) => x.id === b.dataset.n);
    try {
      if (q === "1" || q === "-1") return ir(k + Number(q)); if (q === "escribir") { edita = null; armar(); return ir(donde((c) => c.nueva)); }
      if (q === "editar") { edita = { id: n.id, t: n.t, pag: n.pag || "" }; const i = donde((c) => c.n === n.id); C = C.filter((c, j) => c.n !== n.id || C.findIndex((o) => o.n === n.id) === j); k = i; ver(); return $("#diTxt").focus(); }
      if (q === "cancelar") { $("#diTxt").remove(); edita = null; armar(); return ver(); }
      if (q === "borrar") { if (!window.confirm("¿Borrar esta anotación? No se puede deshacer.")) return; await api("notas/" + n.id, { method: "DELETE" }); alDia(notas.filter((x) => x.id !== n.id)); k = Math.min(k, total() - 1); ver(); return toast("Anotación borrada."); }
      if (q === "guardar") { recuerda(); const x = edita || borrador; if (!x.t.trim()) return toast("Escribe algo primero."); b.disabled = true; const r = edita ? await api("notas/" + edita.id, { method: "PATCH", body: { t: x.t, pag: x.pag } }) : await api("notas", { method: "POST", body: { book_id: id, t: x.t, pag: x.pag } }); $("#diTxt").remove(); if (edita) edita = null; else borrador = { t: "", pag: r.nota.pag || "" }; alDia(notas.some((y) => y.id === r.nota.id) ? notas.map((y) => (y.id === r.nota.id ? r.nota : y)) : [...notas, r.nota]); k = donde((c) => c.n === r.nota.id); ver(); toast("Guardado en tu diario."); }
    } catch (er) { b.disabled = false; toast(er.message); }
  });
  m.addEventListener("keydown", (e) => { const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (x && !/INPUT|TEXTAREA/.test(e.target.tagName)) ir(k + x); });
  if (src) { const i = new Image(); i.src = src; } armar(); ver(); if (escribir) setTimeout(() => ir(donde((c) => c.nueva)), 450);
}
/* Todos los cuadernos: primero los que ya tienen algo */
export async function verDiarios() {
  const { notas } = await api("notas"); S.notas = notas; const n = {}; notas.forEach((x) => (n[x.book_id] = (n[x.book_id] || 0) + 1)); const ids = [...new Set([...notas.map((x) => x.book_id), ...Object.entries(S.estante).filter(([, b]) => b.estado === "leyendo").map(([i]) => i)])].filter((i) => S.libros[i]);
  const m = modal(`<div class="row between"><h2>Mis diarios</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>${ids.length ? `<div class="lista elige">${ids.map((i) => `<button class="persona" data-cuaderno="${esc(i)}">${portada(S.libros[i], "mini")}<div><b>${esc(S.libros[i].titulo)}</b><div class="d">${n[i] ? pl(n[i], "anotación", "anotaciones") : "Sin empezar"}</div></div></button>`).join("")}</div>` : `<p class="muted" style="margin:0">Empieza un libro y aquí tendrás su diario.</p>`}`);
  m.addEventListener("click", (e) => { const b = e.target.closest("[data-cuaderno]"); if (b) abrirDiario(b.dataset.cuaderno).catch((er) => toast(er.message)); });
}
