// Lectómetro · red social, perfil, liga, premios y tarjetas para compartir
import { $, $$, esc, fmtN, pl, metaEn, fmtDur, ago, fecha, dayKey, addDays, ls, NIVELES, nivelDe, REACCIONES, VIS, S, api, cargarYo, pagsDe, rachaMeta, ppmDe, leido, xpDe, insignias, gustos, minutosConActiva, portada, avatar, IC, LOGO, FLAMA, IAS, iaConf, iaLogo, preguntarIA, statsLibro } from "./base.js";
import { toast, modal, cerrar, confirmar, confeti, aplicarFondo, nivelActual, FONDOS, DESBLOQUEOS, SONIDOS, comprimir, marcoClase } from "./ui.js";
import { ir, render, topbar, tarjetaLibro, selVis } from "./app.js";
import { vRecordatorios, soltarDispositivo, invitaMensajes } from "./avisos.js";
import { vWidgets } from "./pantalla.js";
import { vPanel } from "./panel.js";
import { libreroHTML, activarTomos } from "./niveles.js";
import { metaTexto } from "./meta.js";

export const nivelChip = (i) => `<span class="nivel-chip ${i >= 4 ? "leyenda" : ""}" style="--c:var(--nv${i})"><i>${NIVELES[i].l}</i>${NIVELES[i].n}</span>`;
export function avatarNivel(u, i, cls = "") { return `<span class="av-wrap ${marcoClase(i)}" style="--c:var(--nv${i})">${i >= 4 ? '<span class="corona" aria-hidden="true">👑</span>' : ""}${avatar(u, cls)}</span>`; }
const nv = (xp) => nivelDe(xp || 0).i;
const visIcono = (v) => ({ todos: "🌎", amistades: "👥", elegidos: "⭐", yo: "🔒" }[v] || "");

/* ---------- publicaciones ---------- */
export function postCard(p) {
  const L = p.libro, n = nv(p.xp), u = { id: p.user_id, nombre: p.nombre, usuario: p.usuario, avatar: p.avatar };
  const accion = L ? { terminado: "terminó un libro", resena: "reseñó un libro", opinion: "opinó de un libro", progreso: "compartió su avance", frase: "compartió una frase" }[p.tipo] || "publicó" : "publicó";
  const tot = Object.values(p.reacciones || {}).reduce((a, b) => a + b, 0), top = Object.entries(p.reacciones || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => REACCIONES.find((r) => r[0] === k)?.[1]).join("");
  const mia = REACCIONES.find((r) => r[0] === p.miReaccion);
  // «terminó un libro» sale solo: lo ve quien pueda ver tu perfil, aunque se haya publicado cuando estaba más abierto
  const ks = Object.keys(VIS), vis = p.mio && p.tipo === "terminado" ? ks[Math.max(ks.indexOf(p.visibilidad), ks.indexOf(S.yo.privacidad))] : p.visibilidad;
  return `<article class="post" data-post="${esc(p.id)}"><div class="cab"><a data-nav href="/u/${esc(p.usuario)}">${avatarNivel(u, n, "sm")}</a><div style="min-width:0"><div><a data-nav href="/u/${esc(p.usuario)}" style="color:var(--ink);text-decoration:none"><b>${esc(p.nombre)}</b></a> <span class="muted small">${accion}</span></div><div class="t">${p.xp != null ? nivelChip(n) + " · " : ""}${ago(p.creado)} · <span title="${esc(VIS[vis]?.[0] || "")}">${visIcono(vis)}</span></div></div>${p.mio ? `<button class="icon-btn mudo" data-borrar-post="${esc(p.id)}" aria-label="Borrar publicación" title="Borrar publicación">${IC.borrar}</button>` : `<button class="btn ghost sm mudo" data-reportar="post" data-id="${esc(p.id)}">Reportar</button>`}</div>
  ${p.estrellas ? `<span class="st" aria-label="${p.estrellas} de 5">${"★".repeat(p.estrellas)}${"☆".repeat(5 - p.estrellas)}</span>` : ""}
  ${p.texto ? `<p class="txt ${p.tipo === "frase" ? "frase" : ""}">${esc(p.texto)}</p>` : ""}
  ${p.datos?.pag ? `<div class="stack" style="gap:4px"><span class="small">Va en la página <b class="num">${fmtN(p.datos.pag)}</b> de ${fmtN(L?.paginas || 0)}</span><div class="bar warm"><i style="width:${Math.min(100, Math.round((p.datos.pag / (L?.paginas || 1)) * 100))}%"></i></div></div>` : ""}
  ${L ? `<a class="libro" data-nav href="/libro/${esc(L.id)}" style="text-decoration:none;color:var(--ink)">${portada(L, "mini")}<div style="min-width:0"><b style="font-weight:500">${esc(L.titulo)}</b><div class="muted small">${esc(L.autor)}${L.genero ? " · " + esc(L.genero) : ""}</div></div></a>` : ""}
  <div class="cuenta"><span>${tot ? `${top} ${tot}` : ""}</span><span>${p.comentarios ? `${p.comentarios} ${p.comentarios === 1 ? "comentario" : "comentarios"}` : ""}</span></div>
  <div class="acciones"><div class="reac-wrap"><button data-reaccionar="${esc(p.id)}" class="${mia ? "on" : ""}" aria-label="Reaccionar">${mia ? `${mia[1]} ${mia[2]}` : "👍 Me gusta"}</button></div><button data-comentar="${esc(p.id)}">💬 Comentar</button><button data-enviar-post="${esc(p.id)}" data-libro="${esc(L?.id || "")}">↗ Compartir</button></div>
  <div class="coments" hidden></div></article>`;
}
export function montarPost(raiz) {
  if (!raiz) return;
  $$(".reac-wrap button", raiz).forEach((b) => {
    if (b._montado) return; b._montado = true;
    let t; const abrir = () => { const w = b.parentElement; if (w.querySelector(".picker")) return; const pk = document.createElement("div"); pk.className = "picker"; pk.innerHTML = REACCIONES.map(([k, e, n]) => `<button data-reaccion="${k}" data-post-id="${esc(b.dataset.reaccionar)}" title="${n}" aria-label="${n}">${e}</button>`).join(""); w.appendChild(pk); setTimeout(() => document.addEventListener("click", function f(ev) { if (!pk.contains(ev.target)) { pk.remove(); document.removeEventListener("click", f); } }), 10); };
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") t = setTimeout(abrir, 450); });
    b.addEventListener("pointerleave", () => clearTimeout(t));
    b.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") t = setTimeout(() => { abrir(); b._largo = true; }, 420); });
    b.addEventListener("pointerup", () => clearTimeout(t));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  });
}
async function reaccionar(id, tipo) {
  const card = $(`[data-post="${CSS.escape(id)}"]`);
  try { const d = await api(`posts/${id}/reaccion`, { method: "POST", body: { tipo } }); if (card) { const nuevo = document.createElement("div"); nuevo.innerHTML = postCard(d.post); const abiertos = !card.querySelector(".coments").hidden; card.replaceWith(nuevo.firstElementChild); const c2 = $(`[data-post="${CSS.escape(id)}"]`); montarPost(c2.parentElement); if (abiertos) abrirComentarios(id); } if (tipo) { const n = document.createElement("span"); n.textContent = REACCIONES.find((r) => r[0] === tipo)[1]; Object.assign(n.style, { position: "fixed", left: "50%", top: "50%", fontSize: "3rem", transition: "all .8s", zIndex: 99, pointerEvents: "none" }); document.body.appendChild(n); requestAnimationFrame(() => { n.style.transform = "translateY(-120px) scale(1.6)"; n.style.opacity = "0"; }); setTimeout(() => n.remove(), 850); } }
  catch (e) { toast(e.message); }
}
async function abrirComentarios(id) {
  const card = $(`[data-post="${CSS.escape(id)}"]`); if (!card) return; const box = card.querySelector(".coments"); box.hidden = false;
  box.innerHTML = `<p class="muted small"><span class="cargando"></span></p>`;
  try { const d = await api(`posts/${id}/comentarios`); pintarComentarios(box, id, d.comentarios); } catch (e) { box.innerHTML = `<p class="muted small">${esc(e.message)}</p>`; }
}
function pintarComentarios(box, id, cs) {
  box.innerHTML = `${cs.map((c) => `<div class="coment">${avatarNivel({ id: c.user_id, nombre: c.nombre, avatar: c.avatar }, nv(c.xp), "sm")}<div class="burbuja"><div class="row between" style="gap:6px"><a data-nav href="/u/${esc(c.usuario)}" style="color:var(--ink);text-decoration:none;font-weight:600;font-size:.86rem">${esc(c.nombre)}</a><span class="muted small">${ago(c.creado)}${c.user_id === S.yo.id ? ` · <button class="btn ghost sm danger" style="padding:0" data-borrar-com="${esc(c.id)}" data-post-id="${esc(id)}">Borrar</button>` : ` · <button class="btn ghost sm" style="padding:0" data-reportar="comentario" data-id="${esc(c.id)}">Reportar</button>`}</span></div>${c.estrellas ? `<span class="st small">${"★".repeat(c.estrellas)}</span>` : ""}${c.texto ? `<p>${esc(c.texto)}</p>` : ""}</div></div>`).join("")}
  <form class="composer" data-form-com="${esc(id)}"><div class="row" style="flex-wrap:nowrap;gap:8px">${avatar(S.yo, "sm")}<input class="inp" name="t" maxlength="1500" placeholder="Escribe un comentario…" autocomplete="off"><button class="btn primary sm" type="submit">Enviar</button></div><div class="row" style="gap:6px"><span class="muted small">Califica el libro (opcional):</span><div class="stars" data-v="0">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-estrella="${n}" aria-label="${n} de 5" style="font-size:1rem">★</button>`).join("")}</div></div></form>`;
}
function modalEnviar(postId, libroId) {
  const amigos = S._amigosCache || [];
  modal(`<div class="row between"><h2>Compartir</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  ${libroId ? `<div class="row" style="gap:6px"><button class="btn" data-tarjeta-libro="${esc(libroId)}">${IC.compartir} Tarjeta para redes</button></div>` : ""}
  <span class="eyebrow">Enviar a una amistad por mensaje</span>
  ${amigos.length ? `<div class="lista">${amigos.map((u) => `<div class="persona">${avatar(u, "sm")}<div><b>${esc(u.nombre)}</b><div class="d">@${esc(u.usuario)}</div></div><button class="btn sm" data-mandar-libro="${esc(libroId)}" data-a="${esc(u.id)}">Enviar</button></div>`).join("")}</div>` : `<p class="muted small" style="margin:0">Cuando tengas amistades podrás enviarles libros por mensaje.</p>`}`);
}
async function cargarAmigos() { const d = await api("amistades"); S._amigosCache = d.personas.filter((p) => d.relaciones.find((r) => r.otro === p.id && r.estado === "aceptada")); return d; }

/* ---------- social ---------- */
let pollChat = null;
export async function vSocial(m, p, q) {
  clearInterval(pollChat);
  const seg = p.split("/")[2] || "muro", sub = p.split("/")[3];
  const segs = [["muro", "Muro"], ["amistades", `Amistades${S.recibidas.length ? ` (${S.recibidas.length})` : ""}`], ["mensajes", `Mensajes${S.noLeidos ? ` (${S.noLeidos})` : ""}`], ["liga", "Liga"]];
  m.innerHTML = `${topbar()}<div><div class="eyebrow">Tu comunidad lectora</div><h1>Social</h1></div><div class="seg">${segs.map(([k, n]) => `<a class="btn sm ${seg === k ? "primary" : ""}" style="border:0" data-nav href="/social${k === "muro" ? "" : "/" + k}">${n}</a>`).join("")}</div><div id="soc"></div>`;
  const el = $("#soc");
  if (seg === "muro") return vMuro(el, q);
  if (seg === "amistades") return vAmistades(el, q);
  if (seg === "mensajes") { if (!sub) return vChats(el); const c = await import("./chat.js"); pollChat = await c.vChat(el, sub); return; }
  if (seg === "liga") return vLiga(el, q);
}
async function vMuro(el, q) {
  const filtro = q.get("f") || "todo";
  const libros = Object.entries(S.estante).map(([id]) => S.libros[id]).filter(Boolean);
  el.innerHTML = `<div class="composer box"><div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:12px">${avatar(S.yo)}<textarea id="txtMuro" maxlength="3000" placeholder="¿Qué estás leyendo? Comparte una opinión o una frase…" style="min-height:70px"></textarea></div>
  <div class="row between"><div class="row" style="gap:6px"><select id="muroLibro" class="inp" style="width:auto;padding:6px 12px;font-size:.82rem" aria-label="Libro"><option value="">Sin libro</option>${libros.map((L) => `<option value="${esc(L.id)}">${esc(L.titulo.slice(0, 40))}</option>`).join("")}</select><select id="muroTipo" class="inp" style="width:auto;padding:6px 12px;font-size:.82rem" aria-label="Tipo"><option value="opinion">Opinión</option><option value="resena">Reseña con estrellas</option><option value="frase">Frase favorita</option><option value="progreso">Mi avance</option></select><div class="stars" id="estrellasMuro" data-v="0" hidden>${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-estrella="${n}" aria-label="${n} de 5" style="font-size:1.1rem">★</button>`).join("")}</div></div><div class="row" style="gap:6px">${selVis("visMuro")}<button class="btn primary" data-publicar-muro>Publicar</button></div></div></div>
  <div class="row between"><div class="seg"><a class="btn sm ${filtro === "todo" ? "primary" : ""}" style="border:0" data-nav href="/social">Todo lo que puedes ver</a><a class="btn sm ${filtro === "amigos" ? "primary" : ""}" style="border:0" data-nav href="/social?f=amigos">Solo amistades</a></div></div>
  <div class="stack" id="feed"><div class="post"><div class="skeleton" style="height:80px"></div></div></div><button class="btn block" id="masFeed" hidden>Ver más</button>`;
  cargarAmigos().catch(() => {});
  let antes = Date.now() + 1, primero = true;
  const cargar = async () => {
    const d = await api(`muro?antes=${antes}${filtro === "amigos" ? "&solo=amigos" : ""}`); const f = el.querySelector("#feed"); if (!el.isConnected || !f) return;
    if (primero) { f.innerHTML = ""; primero = false; }
    if (!d.posts.length && !f.children.length) f.innerHTML = `<div class="empty"><span>Todavía no hay publicaciones que puedas ver.</span><span class="small">Agrega amistades o publica tu primera opinión.</span><a class="btn sm" data-nav href="/social/amistades">Buscar amistades</a></div>`;
    f.insertAdjacentHTML("beforeend", d.posts.map(postCard).join("")); montarPost(f);
    if (d.posts.length) antes = d.posts.at(-1).creado; el.querySelector("#masFeed").hidden = d.posts.length < 20;
  };
  $("#masFeed").onclick = () => cargar().catch((e) => toast(e.message)); cargar().catch((e) => { const f = el.querySelector("#feed"); if (f) f.innerHTML = `<div class="empty">${esc(e.message)}<button class="btn sm" data-recargar>Reintentar</button></div>`; });
}
async function vAmistades(el, q) {
  el.innerHTML = `<form class="row" id="fPersonas" style="flex-wrap:nowrap"><input class="search" id="qPersonas" type="search" placeholder="Busca por nombre o @usuario" value="${esc(q.get("q") || "")}"><button class="btn primary" type="submit">Buscar</button></form><div id="resPersonas"></div><div id="amis"><p class="muted"><span class="cargando"></span></p></div>`;
  if (q.get("q")) buscarPersonas(q.get("q"));
  const d = await cargarAmigos(); const P = Object.fromEntries(d.personas.map((p) => [p.id, p]));
  const rec = d.relaciones.filter((r) => r.estado === "pendiente" && r.direccion === "recibida"), env = d.relaciones.filter((r) => r.estado === "pendiente" && r.direccion === "enviada"), ami = d.relaciones.filter((r) => r.estado === "aceptada");
  const fila = (r, botones) => { const u = P[r.otro]; if (!u) return ""; const res = d.resumen[u.id]; return `<div class="persona"><a data-nav href="/u/${esc(u.usuario)}">${avatarNivel(u, nv(res?.xp), "")}</a><div><a data-nav href="/u/${esc(u.usuario)}" style="color:var(--ink);text-decoration:none"><b>${esc(u.nombre)}</b></a> ${res ? nivelChip(nv(res.xp)) : ""}<div class="d">${esc(u.titular || "@" + u.usuario)}</div>${res ? `<div class="d">${FLAMA.replace('class="flama"', `class="flama${res.racha ? "" : " off"}" style="width:13px;height:13px"`)} ${res.racha} · ${res.terminados} libros</div>` : ""}</div><div class="row" style="gap:6px;justify-content:flex-end">${botones}</div></div>`; };
  $("#amis").innerHTML = `${rec.length ? `<section class="sec"><h2>Solicitudes para ti</h2><div class="lista">${rec.map((r) => fila(r, `<button class="btn primary sm" data-amistad="${esc(r.otro)}">Aceptar</button><button class="btn ghost sm" data-quitar-amistad="${esc(r.otro)}">Rechazar</button>`)).join("")}</div></section>` : ""}
  <section class="sec"><div class="row between"><h2>Tus amistades <span class="muted num small">${ami.length}</span></h2><span class="muted small">⭐ marca a quien ve lo que compartes con «Contactos elegidos»</span></div>${ami.length ? `<div class="lista">${ami.map((r) => fila(r, `<button class="btn sm ${S.elegidos.includes(r.otro) ? "warm" : ""}" data-elegir-contacto="${esc(r.otro)}" title="Contacto elegido">⭐</button><a class="btn sm" data-nav href="/social/mensajes/${esc(r.otro)}">Mensaje</a><button class="btn ghost sm danger" data-quitar-amistad="${esc(r.otro)}" data-confirmar="1">Quitar</button>`)).join("")}</div>` : `<div class="empty"><span>Aún no tienes amistades.</span><span class="small">Búscalas arriba por nombre o usuario, o comparte tu perfil.</span><button class="btn sm" data-tarjeta-perfil>${IC.compartir} Compartir mi perfil</button></div>`}</section>
  ${env.length ? `<section class="sec"><h2>Solicitudes enviadas</h2><div class="lista">${env.map((r) => fila(r, `<span class="muted small">Pendiente</span><button class="btn ghost sm" data-quitar-amistad="${esc(r.otro)}">Cancelar</button>`)).join("")}</div></section>` : ""}`;
}
async function buscarPersonas(qq) {
  const el = $("#resPersonas"); if (!el) return; el.innerHTML = `<p class="muted"><span class="cargando"></span></p>`;
  const d = await api("personas?q=" + encodeURIComponent(qq.replace(/^@/, "")));
  el.innerHTML = d.personas.length ? `<section class="sec"><h2>Resultados</h2><div class="lista">${d.personas.map((u) => { const am = S.amigos.includes(u.id), en = S.enviadas.includes(u.id), re = S.recibidas.includes(u.id); return `<div class="persona"><a data-nav href="/u/${esc(u.usuario)}">${avatarNivel(u, nv(u.xp))}</a><div><b>${esc(u.nombre)}</b> ${u.xp != null ? nivelChip(nv(u.xp)) : ""}<div class="d">@${esc(u.usuario)}${u.titular ? " · " + esc(u.titular) : ""}${u.ciudad ? " · " + esc(u.ciudad) : ""}</div></div>${am ? `<span class="chip terminado">Amistad</span>` : en ? `<span class="muted small">Solicitud enviada</span>` : `<button class="btn ${re ? "primary" : ""} sm" data-amistad="${esc(u.id)}">${re ? "Aceptar" : "Agregar"}</button>`}</div>`; }).join("")}</div></section>` : `<p class="muted">Nadie coincide con «${esc(qq)}».</p>`;
}
async function vChats(el) {
  el.innerHTML = `<p class="muted"><span class="cargando"></span></p>`;
  const [d, a] = await Promise.all([api("chats"), cargarAmigos()]); const P = Object.fromEntries(d.personas.map((p) => [p.id, p]));
  const sinChat = (S._amigosCache || []).filter((u) => !P[u.id]);
  el.innerHTML = `<div id="invitaMsg"></div>${d.chats.length ? `<div class="lista">${d.chats.map((c) => { const u = P[c.otro]; if (!u) return ""; const ult = c.ultimo; return `<a class="persona" data-nav href="/social/mensajes/${esc(u.id)}" style="text-decoration:none;color:var(--ink)">${avatarNivel(u, nv(u.xp))}<div><b>${esc(u.nombre)}</b><div class="d">${ult ? `${ult.de === S.yo.id ? "Tú: " : ""}${esc(ult.texto) || (ult.adj_tipo === "foto" ? "Foto" : ult.adj_tipo === "audio" ? "Audio" : ult.liga ? "Dónde comprar un libro" : ult.book_id ? "Un libro" : "")}` : ""}</div></div><div style="text-align:right"><div class="muted small">${ago(c.ult)}</div>${c.nl ? `<span class="badge" style="position:static">${c.nl}</span>` : ""}</div></a>`;
  invitaMensajes($("#invitaMsg")).catch(() => {}); }).join("")}</div>` : `<div class="empty"><span>Aún no tienes conversaciones.</span></div>`}
  ${sinChat.length ? `<section class="sec"><h2>Escríbele a</h2><div class="lista">${sinChat.map((u) => `<a class="persona" data-nav href="/social/mensajes/${esc(u.id)}" style="text-decoration:none;color:var(--ink)">${avatar(u)}<div><b>${esc(u.nombre)}</b><div class="d">@${esc(u.usuario)}</div></div><span class="btn sm">Mensaje</span></a>`).join("")}</div></section>` : ""}
  <p class="muted small">Solo puedes escribirle a tus amistades. Así nadie que no conozcas te manda mensajes.</p>`;
}
async function vLiga(el, q) {
  const alc = q.get("a") || "amigos", tipo = q.get("t") || "semana";
  el.innerHTML = `<p class="muted" style="margin:0;max-width:64ch">Aquí cuentan el tiempo y la constancia. La velocidad la ves en tu perfil, pero no da puntos: leer rápido no es leer mejor. La tabla semanal se reinicia cada lunes.</p>
  <div class="row" style="gap:8px"><div class="seg">${[["amigos", "Amistades"], ["global", "Todos"]].map(([k, n]) => `<a class="btn sm ${alc === k ? "primary" : ""}" style="border:0" data-nav href="/social/liga?a=${k}&t=${tipo}">${n}</a>`).join("")}</div><div class="seg">${[["semana", "Semana"], ["constancia", "Racha"], ["libros", "Libros"], ["nivel", "Nivel"]].map(([k, n]) => `<a class="btn sm ${tipo === k ? "primary" : ""}" style="border:0" data-nav href="/social/liga?a=${alc}&t=${k}">${n}</a>`).join("")}</div></div>
  <div id="rank"><p class="muted"><span class="cargando"></span></p></div>
  <section class="sec"><h2>Niveles</h2><div class="niveles">${NIVELES.map((n, k) => `<div class="nv ${nivelActual() === k ? "act" : ""}" style="border-top:3px solid var(--nv${k})"><span class="num">${n.l}</span><b>${n.n}</b><span class="num">desde ${fmtN(n.min)} XP</span><span>${n.d}</span></div>`).join("")}</div></section>`;
  const d = await api("liga?alcance=" + alc);
  const val = { semana: (u) => [u.semMin, u.semMin ? fmtDur(u.semMin * 60) : "0 min", `${u.semDias} de 7 días`], constancia: (u) => [u.racha + u.semDias / 100, `${u.racha} ${u.racha === 1 ? "día" : "días"}`, `mejor ${u.mejorRacha}`], libros: (u) => [u.terminados, `${u.terminados} ${u.terminados === 1 ? "libro" : "libros"}`, `${fmtN(u.xp)} XP`], nivel: (u) => [u.xp, `${fmtN(u.xp)} XP`, NIVELES[nv(u.xp)].n] }[tipo];
  const lst = d.lectores.map((u) => ({ u, v: val(u) })).sort((a, b) => b.v[0] - a.v[0]);
  $("#rank").innerHTML = `<div class="rank">${lst.map(({ u, v }, k) => `<div class="rk ${u.id === S.yo.id ? "yo" : ""} ${k === 0 && v[0] > 0 ? "top1" : ""}"><span class="pos">${k + 1}</span><a data-nav href="/u/${esc(u.usuario)}">${avatarNivel(u, nv(u.xp), "")}</a><div class="who"><b>${esc(u.nombre)}${u.id === S.yo.id ? " · tú" : ""}</b><span>${nivelChip(nv(u.xp))} ${esc(v[2])}${u.aplausos ? ` · 👏 ${u.aplausos}` : ""}</span></div><span class="val">${esc(v[1])}</span><span class="ap">${u.id !== S.yo.id ? `<button class="aplauso" data-aplaudir="${esc(u.id)}" aria-pressed="${S.aplaudidos.includes(u.id)}">👏 ${S.aplaudidos.includes(u.id) ? "Aplaudido" : "Aplaudir"}</button>` : ""}</span></div>`).join("")}</div>
  ${lst.length < 2 ? `<div class="empty"><span>${alc === "amigos" ? "Agrega amistades para competir con ellas." : "Pronto habrá más lectores aquí."}</span><button class="btn sm" data-tarjeta-perfil>${IC.compartir} Invitar con mi perfil</button></div>` : ""}`;
}

/* ---------- perfil propio ---------- */
/* Todo lo del perfil a la vista: antes era una fila que había que deslizar para descubrir */
const MENU = { widgets: "Tu libro en tu pantalla de inicio", recordatorios: "Que te recuerde leer", ano: "El resumen de lo que has leído", bingo: "Retos para leer distinto", premios: "Niveles, colores y sonidos", buzon: "Escríbenos una idea o un problema", ajustes: "Quién te ve, tu meta y tu cuenta", ia: "Conecta tu propia IA", panel: "Uso de la app" };
export async function vPerfil(m, q) {
  const s = q.get("s") || "";
  const yo = S.yo, xp = xpDe(), n = nivelDe(xp), r = rachaMeta(), ses = S.lecturas, tot = ses.reduce((a, x) => a + x.s, 0), pags = ses.reduce((a, x) => a + pagsDe(x), 0), ppm = ppmDe(ses), term = Object.entries(S.estante).filter(([id, b]) => leido(b) && S.libros[id]).sort((a, b) => (b[1].fin || 0) - (a[1].fin || 0));
  const bs = insignias();
  const secs = [["", "Resumen"], ["widgets", "Widgets"], ["recordatorios", "Avisos"], ["ano", "Tu año"], ["bingo", "Bingo"], ["premios", "Premios y tema"], ["buzon", "Buzón"], ["ajustes", "Privacidad y ajustes"], ["ia", "Mi IA"], ...(S.yo.admin ? [["panel", "Panel"]] : [])];
  m.innerHTML = `${topbar()}
  ${s ? `<div><a class="a-perfil" data-nav href="/perfil">‹ Perfil</a><h1>${secs.find((x) => x[0] === s)?.[1] || "Perfil"}</h1></div>` : `<section class="perfil-cab"><div class="portadilla" style="background:linear-gradient(120deg,var(--nv${n.i}),var(--p3) 55%,var(--p1))"></div><div class="datos"><div class="row between" style="align-items:flex-end">${avatarNivel(yo, nivelActual(), "xl")}<div class="row" style="gap:6px"><button class="btn sm" data-editar-perfil>Editar perfil</button><button class="btn sm" data-tarjeta-perfil>${IC.compartir} Compartir</button></div></div>
  <div><h1 style="font-size:1.7rem">${esc(yo.nombre)}</h1><div class="muted">@${esc(yo.usuario)}${yo.ciudad ? " · " + esc(yo.ciudad) : ""}</div>${yo.titular ? `<div style="margin-top:4px">${esc(yo.titular)}</div>` : ""}</div>
  <div class="row" style="gap:8px">${nivelChip(nivelActual())}<span class="chip">${S.amigos.length} ${S.amigos.length === 1 ? "amistad" : "amistades"}</span><span class="chip">${VIS[yo.privacidad][0] === "Todos" ? "🌎 Perfil público" : `${{ amistades: "👥", elegidos: "⭐", yo: "🔒" }[yo.privacidad]} Visible para: ${VIS[yo.privacidad][0]}`}</span></div>${yo.bio ? `<p style="margin:0;max-width:65ch;white-space:pre-wrap">${esc(yo.bio)}</p>` : ""}<div class="row" style="gap:6px"><button class="btn sm" data-actualizar>Buscar actualización</button><button class="btn sm" data-salir>Cerrar sesión</button></div></div></section>`}
  ${!s ? `<nav class="menu-p" aria-label="Secciones de tu perfil">${secs.slice(1).map(([k, t]) => `<a data-nav href="/perfil?s=${k}"><b>${t}</b><span>${MENU[k]}</span></a>`).join("")}</nav>` : `<div class="seg">${secs.map(([k, t]) => `<a class="btn sm ${s === k ? "primary" : ""}" style="border:0" data-nav href="/perfil${k ? "?s=" + k : ""}">${t}</a>`).join("")}</div>`}
  <div id="perf"></div>`;
  const el = $("#perf");
  if (s === "panel" && S.yo.admin) return vPanel(el);
  if (s === "widgets") return vWidgets(el);
  if (s === "recordatorios") return vRecordatorios(el);
  if (["ano", "bingo", "buzon"].includes(s)) { const c = await import("./club.js"); return { ano: c.vAno, bingo: c.vBingo, buzon: c.vBuzon }[s](el); }
  if (s === "premios") return vPremios(el);
  if (s === "ajustes") return vAjustes(el);
  if (s === "ia") return vIA(el);
  const m14 = minutosConActiva();
  el.innerHTML = `<section class="stats"><div><span>Tiempo total</span><b>${fmtDur(tot)}</b><span>${pl(ses.length, "registro", "registros")}</span></div><div><span>Páginas</span><b>${fmtN(pags)}</b><span>${pl(term.length, "libro leído", "libros leídos")}</span></div><div><span>Racha ${FLAMA}</span><b>${r.actual}</b><span>mejor: ${pl(r.mejor, "día", "días")}</span></div><div><span>Palabras por minuto</span><b>${ppm ? fmtN(ppm) : "—"}</b><span>promedio general</span></div><div><span>Nivel</span><b>${n.cur.l}</b><span>${fmtN(xp)} XP · ${n.cur.n}</span></div><div><span>Meta diaria</span><b>${yo.meta_diaria}</b><span>minutos</span></div></section>
  <section class="sec"><div class="row between"><h2>Esta semana</h2><span class="muted small">minutos por día</span></div>${semanaBarras()}</section>
  ${nivelActual() >= 2 ? `<section class="sec"><div class="row between"><h2>Tu año lector</h2><span class="muted small">Premio de nivel Avanzado</span></div>${mapaCalor(m14)}</section>` : `<section class="sec"><div class="row between"><h2>Tu año lector</h2><span class="chip">🔒 Se desbloquea en Avanzado</span></div></section>`}
  ${seccionGustos()}
  <section class="sec"><h2>Insignias <span class="muted num small">${bs.filter((b) => b.on).length}/${bs.length}</span></h2><div class="badges">${bs.map((b) => `<div class="bd ${b.on ? "on" : ""}"><span class="ic">${b.ic}</span><b>${b.n}</b><small>${b.d}</small></div>`).join("")}</div></section>
  <section class="sec"><h2>Leídos</h2>${term.length ? `<div class="shelf">${term.map(([id, b]) => tarjetaLibro(S.libros[id], `<span class="muted small">${b.fin ? fecha(b.fin) : ""}</span>`)).join("")}</div>` : `<p class="muted" style="margin:0">Cuando termines un libro aparecerá aquí.</p>`}</section>
  <section class="sec"><h2>Mis publicaciones</h2><div class="stack" id="misPosts"><p class="muted small"><span class="cargando"></span></p></div></section>`;
  api("muro?u=" + yo.id).then((d) => { const b = $("#misPosts"); if (!b) return; b.innerHTML = d.posts.length ? d.posts.map(postCard).join("") : `<p class="muted" style="margin:0">Aún no publicas nada.</p>`; montarPost(b); }).catch(() => {});
}
function seccionGustos() {
  const g = gustos(); if (!g.generos.length && !g.autores.length) return "";
  const fila = (x, k, max, c) => `<div class="gusto" style="--c:var(${c[k % c.length]});--w:${Math.max(6, Math.round((x.peso / max) * 100))}%"><span><b>${esc(x.n)}</b><small>${pl(x.libros, "libro", "libros")}${x.pags ? ` · ${pl(x.pags, "página", "páginas")}` : ""}</small></span><i></i></div>`;
  return `<section class="sec"><div class="row between"><h2>Lo que más lees</h2><span class="muted small">Con esto elegimos tus recomendaciones</span></div><div class="gustos">${g.generos.length ? `<div><span class="eyebrow">Géneros</span>${g.generos.slice(0, 5).map((x, k) => fila(x, k, g.generos[0].peso, ["--p1", "--p3", "--p4", "--p2", "--p5"])).join("")}</div>` : ""}<div><span class="eyebrow">Autores</span>${g.autores.slice(0, 5).map((x, k) => fila(x, k, g.autores[0].peso, ["--p4", "--p2", "--p1", "--p5", "--p3"])).join("")}</div></div></section>`;
}
function semanaBarras() {
  const ini = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); })(), hoy = dayKey(Date.now()), m = minutosConActiva();
  const ds = [...Array(7)].map((_, k) => { const key = dayKey(ini + k * 864e5 + 3600e3); return { key, m: m[key] || 0 }; }); const max = Math.max(S.yo.meta_diaria || 20, ...ds.map((d) => d.m));
  return `<div class="week">${ds.map((d) => `<div><em>${d.m ? Math.floor(d.m) : ""}</em><i class="${d.key === hoy ? "hoy" : ""}" style="height:${Math.max(2, Math.round((d.m / max) * 90))}px"></i></div>`).join("")}</div><div class="weekL">${["L", "M", "M", "J", "V", "S", "D"].map((x) => `<span>${x}</span>`).join("")}</div>`;
}
function mapaCalor(m) { const hoy = dayKey(Date.now()); const ini = new Date(); ini.setHours(0, 0, 0, 0); ini.setDate(ini.getDate() - 364 - ((ini.getDay() + 6) % 7)); const meta = S.yo.meta_diaria || 20; const ds = []; for (let k = 0; k < 371; k++) { const key = dayKey(ini.getTime() + k * 864e5 + 3600e3); if (key > hoy) break; ds.push([key, m[key] || 0]); } return `<div class="heat">${ds.map(([k, v]) => `<i class="${v >= metaEn(k) ? "l3" : v >= metaEn(k) / 2 ? "l2" : v > 0 ? "l1" : ""}" title="${k}: ${Math.floor(v)} min"></i>`).join("")}</div><span class="muted small">Verde intenso: días que cumpliste tu meta.</span>`; }
function vPremios(el) {
  const i = nivelActual(), act = document.documentElement.dataset.fondo;
  el.innerHTML = `<section class="sec" id="tema"><span class="cargando"></span></section><section class="sec"><h2>Tu colección</h2><p class="muted" style="margin:0;max-width:62ch">Cada nivel es un tomo con funciones nuevas. Se abren leyendo: 1 XP por minuto, 1 por página y 100 por libro terminado.</p>${libreroHTML()}</section>
  <section class="sec"><h2>Colores de la app</h2><div class="fondos">${FONDOS.map((f) => `<button class="fondo-op" data-fondo="${f.k}" aria-pressed="${act === f.k}" ${f.nivel > i && S.tema?.paleta !== f.k ? "disabled" : ""}><span class="m" style="background:${f.m}"></span><b style="font-weight:500">${f.nivel > i ? "🔒 " : ""}${f.n}</b><small>${f.nivel > i ? "Nivel " + NIVELES[f.nivel].n : f.d}</small></button>`).join("")}</div></section>
  <section class="sec"><h2>Sonidos para leer</h2><div class="row" style="gap:6px">${SONIDOS.map((x) => `<span class="chip">${x.nivel > i ? "🔒" : "✓"} ${x.n} · ${NIVELES[x.nivel].n}</span>`).join("")}</div><span class="muted small">Se activan dentro de la pantalla de lectura.</span></section>`;
  activarTomos();
  import("./club.js").then((c) => c.seccionTema($("#tema"))).catch(() => $("#tema")?.remove());
}
function vAjustes(el) {
  const yo = S.yo, amigos = S._amigosCache;
  el.innerHTML = `<section class="stack"><h2>¿Quién puede ver tus lecturas y tu progreso?</h2><p class="muted small" style="margin:0">Lo decide el servidor: si alguien no tiene permiso, sus datos ni siquiera llegan a su teléfono. Cada publicación puede tener además su propia visibilidad.</p>
  <div class="priv">${Object.entries(VIS).map(([k, [n, d]]) => `<label><input type="radio" name="priv" value="${k}" ${yo.privacidad === k ? "checked" : ""}><span><b style="font-weight:600">${{ todos: "🌎", amistades: "👥", elegidos: "⭐", yo: "🔒" }[k]} ${n}</b><br><span class="muted small">${d}</span></span></label>`).join("")}</div>
  <div class="box stack" id="elegidosBox"${yo.privacidad === "elegidos" ? "" : " hidden"}><b style="font-weight:500">Contactos elegidos</b><span class="muted small">Marca las amistades que sí pueden ver tus lecturas.</span><div id="listaElegidos"><span class="cargando"></span></div></div>
  <label class="check"><input type="checkbox" id="enLiga" ${yo.en_liga ? "checked" : ""}> Aparecer en la liga (solo para quienes pueden ver tu perfil)</label></section>
  <section class="sec"><h2>Meta diaria</h2><p class="muted small" style="margin:0">${metaTexto(yo.meta)}</p><div class="row"><span><b class="num" style="font-size:1.4rem">${yo.meta_diaria}</b> minutos al día</span><button class="btn sm" data-editar-meta>Cambiar meta o figura</button></div></section>
  <section class="sec" id="bloqueadas" hidden></section>
  <section class="sec"><h2>Tu cuenta</h2><div class="row" style="gap:8px"><button class="btn" data-descargar-datos>Descargar mis datos</button><button class="btn" data-salir>Cerrar sesión</button><button class="btn danger" data-borrar-cuenta>Borrar mi cuenta</button></div><span class="muted small">Correo: ${esc(yo.email)} · Edad: ${yo.edad}</span><p class="muted small" style="margin:0;max-width:66ch">Para saber cuánta gente usa Lectómetro registramos cuándo creas tu cuenta y entras, tu país y tipo de dispositivo, y si descargas la app o conectas widgets. De tu red y tu aparato guardamos una huella cifrada, no la dirección IP. Quien administra puede consultar tu perfil, tus lecturas y tus publicaciones, sin cambiarlos; de tus mensajes, solo lo que el filtro señale o alguien reporte. Lee el <a href="/privacidad" target="_blank" rel="noopener">aviso de privacidad</a> y los <a href="/terminos" target="_blank" rel="noopener">términos</a>.</p></section>`;
  api("bloqueos").then((d) => { const z = $("#bloqueadas"); if (!z || !d.personas.length) return; z.hidden = false; z.innerHTML = `<h2>Personas bloqueadas</h2><div class="lista">${d.personas.map((u) => `<div class="persona">${avatar(u, "sm")}<div><b>${esc(u.nombre)}</b><div class="d">@${esc(u.usuario)}</div></div><button class="btn sm" data-desbloquear="${esc(u.id)}">Desbloquear</button></div>`).join("")}</div>`; }).catch(() => {});
  const pintarEle = (lst) => { const b = $("#listaElegidos"); if (!b) return; b.innerHTML = lst?.length ? `<div class="lista">${lst.map((u) => `<label class="persona" style="cursor:pointer">${avatar(u, "sm")}<div><b>${esc(u.nombre)}</b><div class="d">@${esc(u.usuario)}</div></div><input type="checkbox" data-elegido="${esc(u.id)}" ${S.elegidos.includes(u.id) ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--accent)"></label>`).join("")}</div>` : `<span class="muted small">Primero agrega amistades.</span>`; };
  amigos ? pintarEle(amigos) : cargarAmigos().then(() => pintarEle(S._amigosCache)).catch(() => {});
}
function vIA(el) {
  const c = iaConf();
  el.innerHTML = `<p class="muted" style="margin:0;max-width:64ch">Conecta la IA que prefieras para buscar ediciones difíciles y preguntar dónde comprar un libro. Tu clave se guarda <b>solo en este dispositivo</b>; Lectómetro nunca la recibe. Cada consulta la paga tu propia cuenta de esa IA.</p>
  <div class="stack">${Object.entries(IAS).map(([k, x]) => `<div class="ia">${iaLogo(k, "ia-logo")}<div class="stack" style="gap:6px;min-width:0"><b>${x.n}${c[k]?.key ? ` <span class="chip terminado">Conectada</span>` : ""}</b><span class="muted small">${x.ayuda}</span><input class="inp" type="password" id="key-${k}" placeholder="Pega aquí tu clave de ${x.n}" value="${esc(c[k]?.key || "")}" autocomplete="off"><input class="inp" id="mod-${k}" placeholder="Modelo (opcional): ${x.modelo}" value="${esc(c[k]?.modelo || "")}"></div><div class="stack" style="gap:6px"><button class="btn primary sm" data-ia-guardar="${k}">Guardar</button>${c[k]?.key ? `<button class="btn sm" data-ia-probar="${k}">Probar</button><button class="btn ghost sm danger" data-ia-quitar="${k}">Quitar</button>` : ""}</div></div>`).join("")}</div>`;
}

/* ---------- perfil de otra persona ---------- */
export async function vPerfilOtro(m, usuario) {
  m.innerHTML = `${topbar()}<div class="perfil-cab"><div class="portadilla"></div><div class="datos"><div class="skeleton" style="height:100px;width:100px;border-radius:50%"></div></div></div>`;
  const d = await api("u/" + encodeURIComponent(usuario)); const u = d.perfil, n = nv(d.resumen?.xp), rel = d.relacion;
  if (d.bloqueado) return (m.innerHTML = `${topbar()}<div class="empty"><b>Este perfil no está disponible.</b><a class="btn sm" data-nav href="/social/mensajes/${esc(u.id)}">Ver la conversación</a></div>`);
  if (u.id === S.yo.id) return m.isConnected && ir("/perfil", { reemplazar: true });
  const btn = rel.amigos ? `<a class="btn primary sm" data-nav href="/social/mensajes/${esc(u.id)}">Mensaje</a><button class="btn sm ${S.elegidos.includes(u.id) ? "warm" : ""}" data-elegir-contacto="${esc(u.id)}">⭐ ${S.elegidos.includes(u.id) ? "Contacto elegido" : "Elegir"}</button>` : rel.pendiente === "enviada" ? `<button class="btn sm" data-quitar-amistad="${esc(u.id)}">Solicitud enviada · cancelar</button>` : rel.pendiente === "recibida" ? `<button class="btn primary sm" data-amistad="${esc(u.id)}">Aceptar solicitud</button>` : `<button class="btn primary sm" data-amistad="${esc(u.id)}">Agregar amistad</button>`;
  m.innerHTML = `${topbar()}<section class="perfil-cab"><div class="portadilla" style="background:linear-gradient(120deg,var(--nv${n}),var(--p3) 55%,var(--p1))"></div><div class="datos"><div class="row between" style="align-items:flex-end">${avatarNivel(u, n, "xl")}<div class="row" style="gap:6px">${btn}</div></div>
  <div><h1 style="font-size:1.7rem">${esc(u.nombre)}</h1><div class="muted">@${esc(u.usuario)}${u.ciudad ? " · " + esc(u.ciudad) : ""}</div>${u.titular ? `<div style="margin-top:4px">${esc(u.titular)}</div>` : ""}</div>
  <div class="row" style="gap:8px">${d.resumen ? nivelChip(n) : ""}<span class="chip">${d.amigos} ${d.amigos === 1 ? "amistad" : "amistades"}</span>${rel.amigos ? `<span class="chip terminado">Son amistades</span>` : ""}</div>${u.bio ? `<p style="margin:0;max-width:65ch;white-space:pre-wrap">${esc(u.bio)}</p>` : ""}<div class="row" style="gap:6px"><button class="btn ghost sm" data-reportar="persona" data-id="${esc(u.id)}" data-nombre="${esc(u.nombre)}">Reportar</button><button class="btn ghost sm" data-bloquear="${esc(u.id)}" data-nombre="${esc(u.nombre)}">Bloquear</button></div></div></section>
  ${d.puedeVer ? `<section class="stats"><div><span>Racha ${FLAMA}</span><b>${d.resumen.racha}</b><span>mejor ${d.resumen.mejorRacha}</span></div><div><span>Esta semana</span><b>${Math.round(d.resumen.semMin)}</b><span>min · ${d.resumen.semDias} días</span></div><div><span>Leídos</span><b>${d.resumen.terminados}</b><span>${fmtN(d.resumen.pags)} páginas</span></div></section>
  ${["leyendo", "terminado", "lista"].map((e) => { const L = d.estante.filter((x) => (e === "terminado" ? leido(x) : x.estado === e)); return L.length ? `<section class="sec"><h2>${{ leyendo: "Leyendo ahora", terminado: "Leídos", lista: "Quiere leer" }[e]}</h2><div class="shelf">${L.map((x) => tarjetaLibro(x, e === "leyendo" ? `<div class="bar warm"><i style="width:${Math.round((x.pag / x.paginas) * 100)}%"></i></div>` : "")).join("")}</div></section>` : ""; }).join("")}
  <section class="sec"><h2>Publicaciones</h2><div class="stack" id="susPosts"><span class="cargando"></span></div></section>` : `<div class="empty">${IC.candado.replace("<svg", '<svg width="34" height="34"')}<b>${esc(u.nombre.split(" ")[0])} comparte sus lecturas solo con ${u.privacidad === "amistades" ? "sus amistades" : u.privacidad === "elegidos" ? "contactos que elige" : "nadie"}.</b>${!rel.amigos && u.privacidad !== "yo" ? `<span class="small">Envía una solicitud de amistad para ver su progreso.</span>` : ""}</div>`}`;
  if (d.puedeVer) api("muro?u=" + u.id).then((r) => { const b = $("#susPosts"); if (!b) return; b.innerHTML = r.posts.length ? r.posts.map(postCard).join("") : `<p class="muted" style="margin:0">Sin publicaciones visibles.</p>`; montarPost(b); }).catch(() => {});
}

/* ---------- tarjetas para compartir ---------- */
/* iOS 15 no sabe dibujar esquinas redondas: sin esto la tarjeta se quedaba en «se está preparando» */
CanvasRenderingContext2D.prototype.roundRect ??= function (x, y, w, h, r) { const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r]; this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath(); };
const FORMATOS = { historia: [1080, 1920, "Historia (Instagram, WhatsApp, TikTok)"], post: [1080, 1350, "Publicación (Instagram, Facebook)"], enlace: [1200, 630, "Enlace (LinkedIn, X, Facebook)"] };
export function tarjetaCompartir(tipo, id) {
  const fm = ls.get("lm-formato", "historia");
  modal(`<div class="row between"><div><div class="eyebrow">Compartir</div><h2>${tipo === "perfil" ? "Tu tarjeta de lector" : "Tu avance"}</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <div class="filtros"><select id="fmTarjeta">${Object.entries(FORMATOS).map(([k, [, , n]]) => `<option value="${k}" ${fm === k ? "selected" : ""}>${n}</option>`).join("")}</select>${nivelActual() >= 3 ? `<select id="estTarjeta"><option value="clasica">Estilo clásico</option><option value="revista" ${ls.get("lm-estilo-tarjeta") === "revista" ? "selected" : ""}>Estilo revista</option></select>` : ""}</div>
  <div style="display:grid;place-items:center;background:var(--soft);border-radius:12px;padding:12px"><img id="prevTarjeta" alt="Vista previa de la tarjeta" style="max-height:52vh;border-radius:8px;box-shadow:0 10px 30px -14px rgba(0,0,0,.4)"></div>
  <div class="row" style="justify-content:flex-end;gap:6px"><button class="btn" data-copiar-enlace>Copiar enlace</button><button class="btn" data-descargar-tarjeta>Descargar</button><button class="btn primary" data-compartir-tarjeta>${IC.compartir} Compartir</button></div>`, { ancho: false });
  const el = $("#capa .modal"); el.dataset.tipo = tipo; el.dataset.id = id || ""; dibujar();
}
let ultimaTarjeta = null, turnoTarjeta = 0;
async function cargarImg(src) { return new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = /^https:/.test(src) ? "/api/img?u=" + encodeURIComponent(src) : src; }); }
async function dibujar() {
  const el = $("#capa .modal"); if (!el) return; const turno = ++turnoTarjeta; ultimaTarjeta = null; const tipo = el.dataset.tipo, id = el.dataset.id, fm = $("#fmTarjeta").value, estilo = $("#estTarjeta")?.value || "clasica"; ls.set("lm-formato", fm); ls.set("lm-estilo-tarjeta", estilo);
  const [W, H] = FORMATOS[fm]; const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  await document.fonts?.ready;
  const yo = S.yo, xp = xpDe(), n = nivelDe(xp), r = rachaMeta(), NV = ["#C8B79B", "#93B39A", "#7D9BB8", "#A58BB8", "#C9A24E"][n.i];
  const rev = estilo === "revista";
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, rev ? "#621E3E" : "#DDECFA"); g.addColorStop(1, rev ? "#3E1027" : "#C9DEF3"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const blob = (cx, cy, rr, col) => { const gg = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gg.addColorStop(0, col); gg.addColorStop(1, col.replace(/,[^,]*\)$/, ",0)")); x.fillStyle = gg; x.fillRect(0, 0, W, H); };
  blob(W * 0.15, H * 0.12, W * 0.6, rev ? "rgba(201,162,78,.25)" : "rgba(201,220,235,.9)"); blob(W * 0.95, H * 0.5, W * 0.6, rev ? "rgba(165,139,184,.2)" : "rgba(215,210,236,.85)"); blob(W * 0.3, H * 0.95, W * 0.7, rev ? "rgba(125,155,184,.2)" : "rgba(244,211,193,.8)");
  const ink = rev ? "#FBE7EA" : "#4C0C29", mut = rev ? "#E0B3BD" : "#75505F";
  const F = (w, s) => `${w} ${s}px Manrope, system-ui, sans-serif`, M = (s) => `300 ${s}px "JetBrains Mono", monospace`;
  const pad = fm === "enlace" ? 56 : 80, esc_ = W / 1080;
  // logo
  x.save(); x.translate(pad, pad); const L = 56 * esc_; x.fillStyle = "#C9DCEB"; x.strokeStyle = ink; x.lineWidth = 2; x.beginPath(); x.roundRect(0, 0, L, L, L * 0.28); x.fill(); x.stroke();
  x.beginPath(); const k = L / 32; x.moveTo(8 * k, 10.5 * k); x.bezierCurveTo(10.6 * k, 8.9 * k, 13.3 * k, 8.9 * k, 16 * k, 10.9 * k); x.bezierCurveTo(18.7 * k, 8.9 * k, 21.4 * k, 8.9 * k, 24 * k, 10.5 * k); x.lineTo(24 * k, 22.5 * k); x.bezierCurveTo(21.4 * k, 20.9 * k, 18.7 * k, 20.9 * k, 16 * k, 22.9 * k); x.bezierCurveTo(13.3 * k, 20.9 * k, 10.6 * k, 20.9 * k, 8 * k, 22.5 * k); x.closePath(); x.strokeStyle = "#4C0C29"; x.stroke(); x.beginPath(); x.moveTo(16 * k, 10.9 * k); x.lineTo(16 * k, 22.9 * k); x.stroke(); x.fillStyle = "#A8475A"; x.beginPath(); x.arc(24 * k, 8 * k, 3.2 * k, 0, 7); x.fill();
  x.fillStyle = ink; x.font = F(600, 34 * esc_); x.textBaseline = "middle"; x.fillText("Lectómetro", L + 18, L / 2); x.restore();
  const wrap = (t, maxW, font, lh, y0, max = 3, xx = pad) => { x.font = font; const ws = String(t).split(" "); let l = "", y = y0, n2 = 0; for (const w of ws) { const tt = l ? l + " " + w : w; if (x.measureText(tt).width > maxW && l) { x.fillText(l, xx, y); l = w; y += lh; if (++n2 >= max - 1) { while (x.measureText(l + "…").width > maxW && l.length) l = l.slice(0, -1); } } else l = tt; } x.fillText(l, xx, y); return y + lh; };
  x.textBaseline = "alphabetic";
  if (tipo === "perfil") {
    const term = Object.entries(S.estante).filter(([, b]) => leido(b)).map(([i]) => S.libros[i]).filter(Boolean);
    const lee = Object.entries(S.estante).filter(([, b]) => b.estado === "leyendo").map(([i]) => S.libros[i]).filter(Boolean);
    const libs = [...new Set([...lee, ...term])].slice(0, fm === "enlace" ? 3 : 4);
    const imgs = await Promise.all(libs.map((b) => cargarImg(b.portada)));
    const ay = fm === "enlace" ? 170 : fm === "post" ? 180 : 260, ar = fm === "enlace" ? 70 : fm === "post" ? 90 : 110;
    x.fillStyle = NV; x.beginPath(); x.arc(pad + ar, ay + ar, ar + 8, 0, 7); x.fill();
    const av = yo.avatar ? await cargarImg(yo.avatar) : null; x.save(); x.beginPath(); x.arc(pad + ar, ay + ar, ar, 0, 7); x.clip(); x.fillStyle = "#D7D2EC"; x.fillRect(pad, ay, ar * 2, ar * 2); if (av) x.drawImage(av, pad, ay, ar * 2, ar * 2); else { x.fillStyle = "#2F3846"; x.font = F(600, ar * 0.8); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(yo.nombre.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase(), pad + ar, ay + ar); x.textAlign = "left"; x.textBaseline = "alphabetic"; } x.restore();
    const tx = fm === "enlace" ? pad + ar * 2 + 36 : pad, ty = fm === "enlace" ? ay + 40 : ay + ar * 2 + 90;
    x.fillStyle = ink; x.font = F(300, fm === "enlace" ? 58 : 84 * esc_); x.fillText(yo.nombre, tx, ty);
    x.fillStyle = mut; x.font = F(500, fm === "enlace" ? 26 : 34 * esc_); x.fillText("@" + yo.usuario + "  ·  " + n.cur.n, tx, ty + (fm === "enlace" ? 44 : 60));
    const st = [[term.length, term.length === 1 ? "libro leído" : "libros leídos"], [r.actual, r.actual === 1 ? "día de racha" : "días de racha"], [Math.round(S.lecturas.reduce((a, s) => a + s.s, 0) / 3600), "h leyendo"]];
    const sy = fm === "enlace" ? ty + 120 : ty + 205;
    st.forEach(([v, t], i) => { const sx = tx + i * (fm === "enlace" ? 230 : 310 * esc_); x.fillStyle = ink; x.font = M(fm === "enlace" ? 64 : 96 * esc_); x.fillText(fmtN(v), sx, sy); x.fillStyle = mut; x.font = F(500, fm === "enlace" ? 22 : 28 * esc_); x.fillText(t, sx, sy + (fm === "enlace" ? 34 : 46)); });
    if (fm !== "enlace") { const cw = (W - pad * 2 - 3 * 28) / 4, ch = cw * 1.5, cy = H - ch - (fm === "post" ? 170 : 260); x.fillStyle = mut; x.font = F(600, 26); x.fillText(lee.length ? "LEYENDO Y LEÍDOS" : "LEÍDOS", pad, cy - 30); libs.forEach((b, i) => { const cx = pad + i * (cw + 28); x.save(); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 24; x.shadowOffsetY = 12; x.fillStyle = ["#F4D3C1", "#CFE0D3", "#D7D2EC", "#C9DCEB"][i % 4]; x.beginPath(); x.roundRect(cx, cy, cw, ch, [6, 14, 14, 6]); x.fill(); x.restore(); if (imgs[i]) { x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, [6, 14, 14, 6]); x.clip(); x.drawImage(imgs[i], cx, cy, cw, ch); x.restore(); } else { x.fillStyle = "#2F3846"; wrap(b.titulo, cw - 30, F(600, 26), 32, cy + 50, 4, cx + 18); } }); }
  } else {
    const B = S.libros[id], e = S.estante[id] || {}, st = statsLibro(id), img = await cargarImg(B?.portada); const fin = e.estado === "terminado", pct = Math.min(1, (e.pag || 0) / (B?.paginas || 1));
    const cw = fm === "enlace" ? 270 : fm === "post" ? 320 : 520, ch = cw * 1.5, cx = fm === "enlace" ? W - pad - cw : (W - cw) / 2, cy = fm === "enlace" ? (H - ch) / 2 - 24 : fm === "historia" ? 300 : 170;
    x.save(); x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 50; x.shadowOffsetY = 26; x.fillStyle = "#C9DCEB"; x.beginPath(); x.roundRect(cx, cy, cw, ch, [10, 22, 22, 10]); x.fill(); x.restore();
    if (img) { x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, [10, 22, 22, 10]); x.clip(); x.drawImage(img, cx, cy, cw, ch); x.restore(); } else { x.fillStyle = "#2F3846"; wrap(B.titulo, cw - 60, F(600, 44), 52, cy + 90, 5, cx + 36); }
    const tx = pad, tw = fm === "enlace" ? W - pad * 3 - cw : W - pad * 2; let ty = fm === "enlace" ? 190 : cy + ch + (fm === "post" ? 84 : 120);
    x.fillStyle = rev ? "#E3B48E" : "#973F51"; x.font = F(700, fm === "enlace" ? 22 : 30 * esc_); x.fillText(fin ? "¡LIBRO TERMINADO!" : "VOY LEYENDO", tx, ty); ty += fm === "enlace" ? 56 : 80;
    x.fillStyle = ink; ty = wrap(B.titulo, tw, F(300, fm === "enlace" ? 50 : 70 * esc_), fm === "enlace" ? 58 : 82, ty, 2, tx);
    x.fillStyle = mut; x.font = F(500, fm === "enlace" ? 24 : 32 * esc_); x.fillText(B.autor, tx, ty - (fm === "enlace" ? 14 : 20)); ty += fm === "enlace" ? 26 : 44;
    if (!fin) {
      const R = fm === "enlace" ? 62 : 98, lw = R * 0.2, ax = tx + R, ay = ty + R, F0 = -Math.PI / 2;
      x.lineCap = "round"; x.lineWidth = lw; x.strokeStyle = rev ? "#434C59" : "rgba(47,56,70,.14)"; x.beginPath(); x.arc(ax, ay, R - lw / 2, 0, 2 * Math.PI); x.stroke();
      if (pct > 0) { x.strokeStyle = "#A8475A"; x.beginPath(); x.arc(ax, ay, R - lw / 2, F0, F0 + 2 * Math.PI * pct); x.stroke(); }
      x.fillStyle = ink; x.textAlign = "center"; x.textBaseline = "middle"; x.font = M(R * 0.5); x.fillText(`${Math.round(pct * 100)}%`, ax, ay + 2);
      x.textAlign = "left"; x.textBaseline = "alphabetic"; x.font = M(fm === "enlace" ? 32 : 44); x.fillText(`pág. ${fmtN(e.pag || 0)} de ${fmtN(B.paginas)}`, tx + R * 2 + 28, ay - 2);
      x.fillStyle = mut; x.font = F(500, fm === "enlace" ? 22 : 30); x.fillText(`Faltan ${pl(B.paginas - (e.pag || 0), "página", "páginas")}`, tx + R * 2 + 28, ay + (fm === "enlace" ? 32 : 44));
    }
    else { x.fillStyle = ink; x.font = M(fm === "enlace" ? 34 : 46 * esc_); x.fillText(`${fmtDur(st.seg)} · ${fmtN(B.paginas)} páginas`, tx, ty + 20); }
  }
  // pie
  x.fillStyle = mut; x.font = F(500, fm === "enlace" ? 22 : 30 * esc_); x.textBaseline = "alphabetic";
  const url = `${/^(127\.|localhost)/.test(location.host) ? "lectometro.pages.dev" : location.host}/u/${yo.usuario}`; x.fillText(url, pad, H - (fm === "enlace" ? 40 : 90));
  x.textAlign = "right"; x.fillText(`${r.actual ? `🔥 ${pl(r.actual, "día", "días")} · ` : ""}${n.cur.n}`, W - pad, H - (fm === "enlace" ? 40 : 90)); x.textAlign = "left";
  const blob_ = await new Promise((ok) => c.toBlob(ok, "image/png"));
  if (turno !== turnoTarjeta) return; // ya se pidió otro formato
  ultimaTarjeta = blob_; const p = $("#prevTarjeta"); if (p) { if (p.src.startsWith("blob:")) URL.revokeObjectURL(p.src); p.src = URL.createObjectURL(ultimaTarjeta); }
}

/* ---------- eventos ---------- */
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if (d.reaccionar) { if (b._largo) { b._largo = false; return; } const cur = b.classList.contains("on") ? null : "me_gusta"; return reaccionar(d.reaccionar, cur); }
    if (d.reaccion) { b.closest(".picker")?.remove(); return reaccionar(d.postId, d.reaccion); }
    if (d.comentar) { const box = $(`[data-post="${CSS.escape(d.comentar)}"] .coments`); if (!box.hidden) { box.hidden = true; return; } return abrirComentarios(d.comentar); }
    if (d.borrarCom) { await api("comentarios/" + d.borrarCom, { method: "DELETE" }); return abrirComentarios(d.postId); }
    if (d.borrarPost) { if (!(await confirmar("¿Borrar esta publicación?", "Se borran también sus comentarios y reacciones.", "Borrar", true))) return; await api("posts/" + d.borrarPost, { method: "DELETE" }); $(`[data-post="${CSS.escape(d.borrarPost)}"]`)?.remove(); return; }
    if (d.reportar) { const l = await import("./legal.js"); return l.modalReportar(d.reportar, d.id, d.nombre ? { id: d.id, nombre: d.nombre } : null, (q) => q && render()); }
    if (d.bloquear) { const l = await import("./legal.js"); if (await l.bloquear({ id: d.bloquear, nombre: d.nombre })) ir("/social/amistades"); return; }
    if (d.desbloquear) { await api("bloqueos/" + d.desbloquear, { method: "DELETE" }); b.closest(".persona").remove(); return toast("Persona desbloqueada."); }
    if (d.enviarPost != null) { if (!S._amigosCache) await cargarAmigos(); return modalEnviar(d.enviarPost, d.libro); }
    if (d.mandarLibro != null) { await api("mensajes/" + d.a, { method: "POST", body: { texto: "Mira este libro 📚", book_id: d.mandarLibro || null } }); b.textContent = "Enviado ✓"; b.disabled = true; return; }
    if (d.tarjetaLibro) { cerrar(); if (!S.libros[d.tarjetaLibro]) S.libros[d.tarjetaLibro] = (await api("libros/" + d.tarjetaLibro)).libro; return tarjetaCompartir("libro", d.tarjetaLibro); }
    if ("tarjetaPerfil" in d) return tarjetaCompartir("perfil");
    if ("publicarMuro" in d) { const t = $("#txtMuro").value.trim(), tipo = $("#muroTipo").value, est = tipo === "resena" ? Number($("#estrellasMuro").dataset.v) || null : null, libro = $("#muroLibro").value || null; if (tipo === "resena" && (!libro || !est)) return toast("Elige el libro y sus estrellas."); const datos = tipo === "progreso" && libro ? { pag: S.estante[libro]?.pag || 0 } : null; if (tipo === "progreso" && !libro) return toast("Elige el libro de tu avance."); await api("posts", { method: "POST", body: { texto: t, estrellas: est, book_id: libro, tipo, datos, visibilidad: $("#visMuro").value } }); confeti(0.5); toast("Publicado."); return render(); }
    if (d.amistad) { const r = await api("amistades/" + d.amistad, { method: "POST" }); await cargarYo(); S._amigosCache = null; toast(r.estado === "aceptada" ? "¡Ahora son amistades!" : "Solicitud enviada."); if (r.estado === "aceptada") confeti(0.8); return render(); }
    if (d.quitarAmistad) { if (d.confirmar && !(await confirmar("¿Quitar esta amistad?", "Dejarán de ver lo que comparten solo con amistades.", "Quitar", true))) return; await api("amistades/" + d.quitarAmistad, { method: "DELETE" }); await cargarYo(); S._amigosCache = null; return render(); }
    if (d.elegirContacto) { const set = new Set(S.elegidos); set.has(d.elegirContacto) ? set.delete(d.elegirContacto) : set.add(d.elegirContacto); await api("yo/elegidos", { method: "PUT", body: { ids: [...set] } }); S.elegidos = [...set]; toast(set.has(d.elegirContacto) ? "Ahora es contacto elegido." : "Ya no es contacto elegido."); return render(); }
    if (d.aplaudir) { const r = await api("aplausos/" + d.aplaudir, { method: "POST" }); S.aplaudidos = r.aplaudido ? [...S.aplaudidos, d.aplaudir] : S.aplaudidos.filter((x) => x !== d.aplaudir); if (r.aplaudido) { confeti(0.4); ls.set("lm-coment-" + dayKey(Date.now()), 1); } return render(); }
    if (d.fondo) { ls.set("lm-fondo", d.fondo); aplicarFondo(); return render(); }
    if ("editarPerfil" in d) return modalPerfil();
    if ("guardarPerfil" in d) { const v = (k) => $("#" + k).value; await api("yo", { method: "PATCH", body: { nombre: v("pNombre"), titular: v("pTitular"), ciudad: v("pCiudad"), bio: v("pBio"), edad: v("pEdad"), ...(S._avatarNuevo ? { avatar: S._avatarNuevo } : {}) } }); S._avatarNuevo = null; await cargarYo(); cerrar(); toast("Perfil actualizado."); return render(); }
    if (d.iaGuardar) { const c = iaConf(); const key = $("#key-" + d.iaGuardar).value.trim(); if (!key) return toast("Pega tu clave primero."); c[d.iaGuardar] = { key, modelo: $("#mod-" + d.iaGuardar).value.trim() }; ls.set("lm-ia", c); toast(`${IAS[d.iaGuardar].n} conectada en este dispositivo.`); return render(); }
    if (d.iaQuitar) { const c = iaConf(); delete c[d.iaQuitar]; ls.set("lm-ia", c); return render(); }
    if (d.iaProbar) { b.disabled = true; b.textContent = "Probando…"; try { const t = await preguntarIA(d.iaProbar, "Responde solo: listo"); toast(`${IAS[d.iaProbar].n} responde: ${t.slice(0, 40)}`); } catch (er) { toast(er.message); } b.disabled = false; b.textContent = "Probar"; return; }
    if ("descargarDatos" in d) { const datos = await api("yo/datos"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" })); a.download = "lectometro-mis-datos.json"; a.click(); return; }
    if ("salir" in d) { if (!(await confirmar("¿Cerrar sesión?", "Tus lecturas se quedan guardadas. Para volver a entrar necesitas tu correo o usuario y tu contraseña.", "Cerrar sesión"))) return; await soltarDispositivo(); await api("salir", { method: "POST" }); try { await caches.delete("lm-img"); } catch {} location.href = "/entrar"; return; }
    if ("borrarCuenta" in d) { if (!(await confirmar("¿Borrar tu cuenta para siempre?", "Se borran tu perfil, lecturas, notas, publicaciones, mensajes y amistades. No se puede deshacer.", "Borrar todo", true))) return; await api("yo/cuenta", { method: "DELETE" }); location.href = "/"; return; }
    if ("descargarTarjeta" in d) { if (!ultimaTarjeta) return toast("La tarjeta se está preparando…"); const a = document.createElement("a"); a.href = URL.createObjectURL(ultimaTarjeta); a.download = "lectometro-tarjeta.png"; a.click(); return; }
    if ("compartirTarjeta" in d) { if (!ultimaTarjeta) return toast("La tarjeta se está preparando…"); const url = `${location.origin}/u/${S.yo.usuario}`; const file = new File([ultimaTarjeta], "lectometro.png", { type: "image/png" }); if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: "Lectómetro", text: `Mira lo que estoy leyendo en Lectómetro: ${url}` }); } catch {} } else { const a = document.createElement("a"); a.href = URL.createObjectURL(ultimaTarjeta); a.download = "lectometro-tarjeta.png"; a.click(); toast("Descargada. Súbela a la red que quieras."); } return; }
    if ("copiarEnlace" in d) { try { await navigator.clipboard.writeText(`${location.origin}/u/${S.yo.usuario}`); toast("Enlace copiado."); } catch { toast(`${location.origin}/u/${S.yo.usuario}`); } return; }
  } catch (er) { toast(er.message); }
});
document.addEventListener("change", async (e) => {
  const t = e.target; if (!S.yo) return;
  try {
    if (t.id === "muroTipo") $("#estrellasMuro").hidden = t.value !== "resena";
    if (t.name === "priv") { await api("yo", { method: "PATCH", body: { privacidad: t.value } }); S.yo.privacidad = t.value; $("#elegidosBox").hidden = t.value !== "elegidos"; toast(`Ahora te ven: ${VIS[t.value][0]}.`); }
    if (t.id === "enLiga") { await api("yo", { method: "PATCH", body: { en_liga: t.checked } }); S.yo.en_liga = t.checked ? 1 : 0; }
    if (t.dataset.elegido) { const set = new Set(S.elegidos); t.checked ? set.add(t.dataset.elegido) : set.delete(t.dataset.elegido); await api("yo/elegidos", { method: "PUT", body: { ids: [...set] } }); S.elegidos = [...set]; }
    if (t.id === "fmTarjeta" || t.id === "estTarjeta") dibujar();
    if (t.id === "pFoto" && t.files[0]) { const data = await comprimir(t.files[0], 400); const r = await api("portadas", { method: "POST", body: { datos: data } }); S._avatarNuevo = r.url; $("#pPrev").innerHTML = `<span class="avatar xl"><img src="${esc(r.url)}" alt=""></span>`; }
  } catch (er) { toast(er.message); }
});
document.addEventListener("submit", async (e) => {
  const f = e.target; if (!S.yo) return;
  if (f.id === "fPersonas") { e.preventDefault(); const qq = $("#qPersonas").value.trim(); history.replaceState(null, "", "/social/amistades?q=" + encodeURIComponent(qq)); return buscarPersonas(qq); }
  if (f.dataset.formCom) { e.preventDefault(); const id = f.dataset.formCom, t = f.t.value.trim(), est = Number(f.querySelector(".stars").dataset.v) || null; if (!t && !est) return; try { const d = await api(`posts/${id}/comentarios`, { method: "POST", body: { texto: t, estrellas: est } }); ls.set("lm-coment-" + dayKey(Date.now()), 1); pintarComentarios(f.closest(".coments"), id, d.comentarios); } catch (er) { toast(er.message); } }
});
function modalPerfil() {
  const yo = S.yo; S._avatarNuevo = null;
  modal(`<div class="row between"><h2>Editar perfil</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <div class="row" style="gap:16px"><span id="pPrev">${avatar(yo, "xl")}</span><label class="btn sm" style="cursor:pointer">${IC.camara} Cambiar foto<input id="pFoto" type="file" accept="image/*" hidden></label></div>
  <form class="form"><label class="full">Nombre<input id="pNombre" maxlength="60" value="${esc(yo.nombre)}"></label><label class="full">Titular<input id="pTitular" maxlength="90" placeholder="ej. Lectora de ciencia ficción · 30 libros al año" value="${esc(yo.titular || "")}"></label><label>Ciudad<input id="pCiudad" maxlength="60" value="${esc(yo.ciudad || "")}"></label><label>Edad<input id="pEdad" type="number" min="13" max="120" value="${yo.edad}"></label><label class="full">Sobre mí<textarea id="pBio" maxlength="400" style="min-height:90px">${esc(yo.bio || "")}</textarea></label></form>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-cerrar>Cancelar</button><button class="btn primary" data-guardar-perfil>Guardar</button></div>`);
}
