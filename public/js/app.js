// Lectómetro · app principal
import { verConIA } from "./base.js";
import { htmlPortada } from "./portada.js";
import { nativa, avisarNativa, $, $$, esc, fmtN, pl, faltaLeer, fmtDur, fmtClock, dayKey, addDays, ago, fecha, isbn13, isbnValido, fmtIsbn, norm, ls, GENEROS, SINONIMOS, IDIOMAS, NIVELES, nivelDe, VIS, S, api, cargarYo, pagsDe, ppag, rachas, rachaMeta, metaEn, ppmDe, leido, xpDe, semana, statsLibro, transcurrido, minutosHoy, minutosDe, insignias, portada, avatar, IC, LOGO, FLAMA, tiendasHTML, IAS, iaActivas, iaLogo, preguntarIA, sacarJSON } from "./base.js";
import { celebracion, ordinal } from "./ui.js";
import { toast, decir, modal, cerrar, recordarFoco, recuperarFoco, confirmar, confeti, contar, vibrar, aplicarFondo, nivelActual, DESBLOQUEOS, marcoClase, sonar, pararSonido, SONIDOS, comprimir } from "./ui.js";
import { llenarLegal, avisoCorto, casillasLegales, leerCasillas, vAceptar, cajaCaptcha, resuelto, reiniciarCaptcha } from "./legal.js";
import { cintaTema, cintaAno } from "./club.js";
import { libro } from "./motor.js";
import { preparar } from "./papel.js";
import { nivelHTML, portadaNivel } from "./niveles.js";
import { vSocial, vPerfil, vPerfilOtro, tarjetaCompartir, postCard, montarPost, nivelChip, avatarNivel } from "./social.js";
import { bannerAvisos } from "./avisos.js";
import { tempoFoco, progresoTempo, anillo, libroActual } from "./widgets.js";
import { cargarFiguras, metaMin, avanceDe, minDe, minHoy, diaSesion, deDia, figuraDe, figuraEn, dibujo, llenar, animarHoy, tickHoy, metaHero, figuraLectura, semanaHTML, rachaHTML, anualHTML, cumplioAnual } from "./meta.js";

const main = () => $("#main");
const VISTAS = [["/", "inicio", "Inicio"], ["/buscar", "buscar", "Buscar"], ["/biblioteca", "biblioteca", "Biblioteca"], ["/leer", "leer", "Leer"], ["/social", "social", "Social"], ["/perfil", "perfil", "Perfil"]];

/* ---------- versión nueva ----------
   Fija en la pantalla de inicio, la app no se recarga al volver a ella. Por eso, cada vez que se abre pregunta si se publicó algo.
   Si alguien está leyendo con el cronómetro en pantalla, escribiendo o en una ventana, espera a que cambie de página */
let versionMia = "", hayNueva = false, preguntada = 0;
const pideVersion = async () => { try { return (await api("version")).version || ""; } catch { return ""; } };
const ocupada = () => S.focoAbierto || !!$("#capa .modal, .fiesta") || $$("textarea,input:not([type=radio]):not([type=checkbox]):not([type=hidden]):not([type=range])").some((e) => e.value !== e.defaultValue);
function estrenar(ruta) { try { sessionStorage.setItem("lm-estreno", "1"); } catch {} ruta && ruta !== location.pathname + location.search ? location.assign(ruta) : location.reload(); }
async function revisarVersion() { const v = await pideVersion(); if (!v) return false; if (!versionMia) versionMia = v; hayNueva = v !== versionMia; return hayNueva; }
document.addEventListener("visibilitychange", async () => { if (document.visibilityState !== "visible" || Date.now() - preguntada < 20e3) return; preguntada = Date.now(); if ((await revisarVersion()) && !ocupada()) estrenar(); });
document.addEventListener("click", async (e) => { const b = e.target.closest("[data-actualizar]"); if (!b) return; b.disabled = true; const v = await pideVersion(); b.disabled = false; if (!v) return toast("No hay conexión. Intenta otra vez."); if (v === versionMia) return toast("Ya tienes la versión más reciente."); estrenar(); });

/* ---------- navegación ---------- */
/* Cambiar de página (con un enlace o con Atrás) cierra la ventana abierta: si no, se queda encima de otra pantalla */
export function ir(ruta, { reemplazar = false } = {}) { cerrar(); if (hayNueva && !ocupada()) return estrenar(ruta); if (location.pathname + location.search !== ruta) history[reemplazar ? "replaceState" : "pushState"](null, "", ruta); render(); window.scrollTo(0, 0); }
window.addEventListener("popstate", () => { if (S.yo) cerrar(); render(); });
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-nav]"); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); ir(a.getAttribute("href")); }
});
export function marco() {
  const p = location.pathname, cur = VISTAS.find(([r]) => r !== "/" && p.startsWith(r))?.[0] || (p === "/" ? "/" : "");
  const badge = (k) => (k === "social" && (S.noLeidos || S.recibidas.length) ? `<span class="badge">${S.noLeidos + S.recibidas.length}</span>` : k === "leer" && S.activa ? `<span class="badge">●</span>` : "");
  const tabs = VISTAS.map(([r, k, t]) => `<a class="tab" data-nav href="${r}" ${cur === r ? 'aria-current="page"' : ""}>${IC[k]}<span>${t}</span>${badge(k)}</a>`).join("");
  const ra = rachaMeta(), volver = document.activeElement?.closest("#rail,#tabs") && recordarFoco();
  $("#rail").innerHTML = `<a class="logo" data-nav href="/">${LOGO}Lectómetro</a>${tabs}<div class="pie"><a class="rail-racha" data-nav href="/">${FLAMA.replace('class="flama"', `class="flama${ra.actual ? "" : " off"}"`)}<span><b>${pl(ra.actual, "día", "días")} de racha</b><small>${ra.hoyCumplido ? "Hoy ya cumpliste" : `Hoy: <span data-hoymin>${minHoy()}</span> de ${metaMin()} min`}</small></span></a><a class="tab" data-nav href="/biblioteca?s=comprar">${IC.carrito}<span>Mi carrito</span>${S.compras.length ? `<span class="badge" style="background:var(--accent)">${S.compras.length}</span>` : ""}</a></div>`;
  $("#tabs").innerHTML = tabs; volver?.();
}
export function topbar(titulo = "") {
  const r = rachaMeta();
  return `<div class="topbar"><a class="logo" data-nav href="/">${LOGO}Lectómetro</a><span class="grow">${titulo}</span><a class="racha-chip" data-nav href="/" title="Tu racha: días seguidos cumpliendo tu meta">${FLAMA.replace('class="flama"', `class="flama${r.actual ? "" : " off"}"`)}${r.actual}</a><a class="icon-btn" data-nav href="/biblioteca?s=comprar" title="Mi carrito" aria-label="Mi carrito" style="position:relative">${IC.carrito}${S.compras.length ? `<span class="badge" style="top:-4px;right:-4px;background:var(--accent)">${S.compras.length}</span>` : ""}</a></div>`;
}

export async function render() {
  if (!S.yo) return;
  const volver = recordarFoco(); aplicarFondo(); marco();
  const p = location.pathname, q = new URLSearchParams(location.search);
  // Contenedor nuevo en cada vista: si una pantalla vieja termina de cargar tarde, ya no pisa a la actual
  const viejo = main(), m = viejo.cloneNode(false); m.style.minHeight = viejo.offsetHeight + "px"; viejo.replaceWith(m);
  try {
    if (p === "/" || p === "") await vInicio(m);
    else if (p.startsWith("/buscar")) await vBuscar(m, q);
    else if (p.startsWith("/biblioteca")) await vBiblioteca(m, q);
    else if (p.startsWith("/leer")) await vLeer(m, q);
    else if (p.startsWith("/libro/")) await vLibro(m, decodeURIComponent(p.split("/")[2]));
    else if (p.startsWith("/social")) await vSocial(m, p, q);
    else if (p.startsWith("/perfil")) await vPerfil(m, q);
    else if (p.startsWith("/u/")) await vPerfilOtro(m, decodeURIComponent(p.split("/")[2]));
    else ir("/", { reemplazar: true });
  } catch (e) { if (m.isConnected) m.innerHTML = `${topbar()}<div class="empty">${esc(e.message || "Algo salió mal.")}<button class="btn" data-recargar>Reintentar</button></div>`; }
  m.style.minHeight = ""; if (!m.isConnected) return;
  $$(".seg .primary", m).forEach((e) => { const c = e.parentElement; c.scrollLeft += e.getBoundingClientRect().left - c.getBoundingClientRect().left - 40; });
  renderFoco(); volver();
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-recargar]")) S.yo ? render() : location.reload(); });

/* ---------- acceso ---------- */
function vPortada() {
  document.title = "Lectómetro · Tu club de lectura en el bolsillo";
  document.body.innerHTML = htmlPortada() + `<div id="capa"></div>`;
  // Una visita por sesión, sin cookies ni identificador: solo suma país, dispositivo y sitio de origen
  try { if (!sessionStorage.getItem("lm-visita")) { sessionStorage.setItem("lm-visita", "1"); if (document.referrer && !document.referrer.startsWith(location.origin)) sessionStorage.setItem("lm-ref", document.referrer); api("visita", { method: "POST", body: { ref: sessionStorage.getItem("lm-ref") || "" } }).catch(() => {}); } } catch {}
  window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => { const a = e.target.closest("a[data-ir]"); if (!a || S.yo) return; e.preventDefault(); history.pushState(null, "", "/" + a.dataset.ir); vAcceso(a.dataset.ir); window.scrollTo(0, 0); });
window.addEventListener("popstate", () => { if (S.yo) return; if (location.pathname === "/crear" || location.pathname === "/entrar") vAcceso(location.pathname.slice(1)); else vPortada(); });
function vAcceso(modo = "crear") {
  cargarFiguras().catch(() => {}); // mientras escribe sus datos, para que Inicio no espere
  document.body.innerHTML = `<div class="acceso"><div class="lado"><a class="volver" href="/" data-portada>← Qué es Lectómetro</a><div class="row">${LOGO.replace("<svg", '<svg width="44" height="44"')}<span style="font-size:1.3rem;font-weight:500">Lectómetro</span></div>
  <h1>Lee más. Compártelo con quien quieras.</h1>
  <p style="max-width:44ch;margin:0;opacity:.85">Busca cualquier libro del mundo con su portada, mide tu tiempo de lectura, sube de nivel y comparte opiniones con tus amistades. Tú decides quién ve lo que lees.</p>
  <div class="pila"><div class="cover img"><img src="/covers/9786075696140.jpg" alt=""></div><div class="cover img"><img src="/covers/9782070643028.jpg" alt=""></div><div class="cover img"><img src="/covers/9788845269110.jpg" alt=""></div></div></div>
  <div class="form-lado"><div class="tarjeta" id="tarjeta"></div></div></div><div id="capa"></div>`;
  pintarAcceso(modo);
}
function pintarAcceso(modo) {
  const t = $("#tarjeta");
  if (modo === "crear") llenarLegal();
  if (modo === "crear") t.innerHTML = `<div><div class="eyebrow">Crea tu cuenta</div><h2 style="font-size:1.6rem">Empieza a leer con tu círculo</h2></div>
    <form class="form" id="fCrear" autocomplete="on"><label class="full">Nombre<input id="rNombre" name="name" autocomplete="name" required maxlength="60"></label>
    <label>Usuario<input id="rUsuario" autocomplete="username" required maxlength="20" placeholder="ej. ana.lee" pattern="[a-zA-Z0-9_.]{3,20}"></label><label>Edad<input id="rEdad" type="number" min="13" max="120" required inputmode="numeric"></label>
    <label class="full">Correo<input id="rEmail" type="email" autocomplete="email" required></label><label class="full">Contraseña<input id="rPass" type="password" autocomplete="new-password" minlength="8" required placeholder="Mínimo 8 caracteres"></label>
    <label class="trampa" aria-hidden="true">Sitio<input id="rSitio" tabindex="-1" autocomplete="off"></label>
    ${avisoCorto}${casillasLegales()}${cajaCaptcha()}
    <button class="btn primary lg full" type="submit">Crear cuenta</button></form>
    <span class="muted small">Tus lecturas empiezan visibles solo para tus amistades; lo cambias cuando quieras. Registramos cuándo entras, tu país y tipo de dispositivo para saber cuánta gente usa la app. Debes tener al menos 13 años.</span>
    <span class="small">¿Ya tienes cuenta? <button class="btn ghost" data-acc="entrar">Inicia sesión</button></span>`;
  else if (modo === "entrar") t.innerHTML = `<div><div class="eyebrow">Bienvenido de vuelta</div><h2 style="font-size:1.6rem">Inicia sesión</h2></div>
    <form class="form" id="fEntrar"><label class="full">Correo<input id="eEmail" type="email" autocomplete="email" required></label><label class="full">Contraseña<input id="ePass" type="password" autocomplete="current-password" required></label><button class="btn primary lg full" type="submit">Entrar</button></form>
    <span class="small"><button class="btn ghost" data-acc="recuperar">Olvidé mi contraseña</button> · <button class="btn ghost" data-acc="crear">Crear cuenta</button></span>`;
  else t.innerHTML = `<div><div class="eyebrow">Recuperar acceso</div><h2 style="font-size:1.6rem">Usa tu código de recuperación</h2></div>
    <p class="muted small" style="margin:0">Es el código de 12 caracteres que guardaste al crear tu cuenta.</p>
    <form class="form" id="fRec"><label class="full">Correo<input id="cEmail" type="email" required></label><label class="full">Código<input id="cCod" required placeholder="XXXX-XXXX-XXXX" autocomplete="off"></label><label class="full">Contraseña nueva<input id="cPass" type="password" minlength="8" required autocomplete="new-password"></label>${cajaCaptcha()}<button class="btn primary lg full" type="submit">Cambiar contraseña</button></form>
    <span class="small"><button class="btn ghost" data-acc="entrar">Volver a iniciar sesión</button></span>`;
}
function mostrarCodigo(cod, nuevo) {
  modal(`<div class="eyebrow">${nuevo ? "Cuenta creada" : "Contraseña cambiada"}</div><h2>Guarda tu código de recuperación</h2>
  <p class="muted" style="margin:0">Si olvidas tu contraseña, este código es la única forma de recuperar tu cuenta. Guárdalo en un lugar seguro; no lo volveremos a mostrar.</p>
  <div class="codigo">${esc(cod)}</div>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-copiar="${esc(cod)}">Copiar</button><button class="btn" data-descargar-cod="${esc(cod)}">Descargar</button><button class="btn primary" data-cod-listo>Ya lo guardé</button></div>`, { alCerrar: () => arrancarApp(), fija: true });
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.acc) return pintarAcceso(b.dataset.acc);
  if (b.dataset.copiar != null) { try { await navigator.clipboard.writeText(b.dataset.copiar); toast("Copiado."); } catch { toast("No se pudo copiar; selecciónalo a mano."); } }
  if (b.dataset.descargarCod) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`Lectómetro · código de recuperación\n${b.dataset.descargarCod}\n`], { type: "text/plain" })); a.download = "lectometro-codigo.txt"; a.click(); }
  if ("codListo" in b.dataset) cerrar();
});
document.addEventListener("submit", async (e) => {
  const f = e.target; if (!["fCrear", "fEntrar", "fRec"].includes(f.id)) return; e.preventDefault();
  const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
  try {
    if (f.id === "fCrear") { const d = await api("registro", { method: "POST", body: { nombre: $("#rNombre").value, usuario: $("#rUsuario").value, edad: $("#rEdad").value, email: $("#rEmail").value, pass: $("#rPass").value, sitio: $("#rSitio").value, acepta: leerCasillas(f), captcha: resuelto(f), ref: (() => { try { return sessionStorage.getItem("lm-ref") || ""; } catch { return ""; } })() } }); mostrarCodigo(d.codigo, true); }
    if (f.id === "fEntrar") { await api("entrar", { method: "POST", body: { email: $("#eEmail").value, pass: $("#ePass").value } }); arrancarApp(); }
    if (f.id === "fRec") { const d = await api("recuperar", { method: "POST", body: { email: $("#cEmail").value, codigo: $("#cCod").value, pass: $("#cPass").value, captcha: resuelto(f) } }); mostrarCodigo(d.codigo, false); }
  } catch (er) { toast(er.message); reiniciarCaptcha(f); } finally { btn.disabled = false; }
});
window.addEventListener("lm:salir", () => { if (!S.yo) return; S.yo = null; vAcceso("entrar"); }); // se venció la sesión; sin haber entrado no hay de dónde salir
document.addEventListener("click", (e) => { if (e.target.closest("a[data-portada]") && !S.yo) { e.preventDefault(); history.pushState(null, "", "/"); vPortada(); } });

/* ---------- inicio ---------- */
const desbloqueos = () => DESBLOQUEOS;
function misiones() {
  const m = minutosHoy(), meta = metaMin(), hoy = dayKey(Date.now());
  const notaHoy = (S.notas || []).some((n) => dayKey(n.f) === hoy);
  return [
    { n: "Abre un libro", d: "Lee al menos 5 minutos", ok: m >= 5, h: "--p2" },
    { n: `Meta de ${meta} min`, d: `Llevas ${minHoy()} min`, ok: m >= meta, h: "--p5" },
    { n: "Anota una idea", d: "Una nota al leer", ok: notaHoy, h: "--p3" },
    { n: "Anima a alguien", d: "Aplaude o comenta", ok: !!ls.get("lm-coment-" + hoy), h: "--p6" },
  ];
}
function seccionMisiones() {
  const ms = misiones(), hechas = ms.filter((x) => x.ok).length;
  return `<section class="sec" id="misiones"><div class="row between"><h2>${hechas === 4 ? "Día perfecto" : "Misiones de hoy"}</h2><span class="muted small num">${hechas} de 4</span></div>
  <div class="misiones">${ms.map((x) => `<div class="mision ${x.ok ? "ok" : ""}" style="--h:var(${x.h})"><span class="ck">${x.ok ? "✓" : ""}</span><div><b>${esc(x.n)}</b><span>${esc(x.d)}</span></div></div>`).join("")}</div></section>`;
}
/* Lo primero que ves: cuánto llevas hoy, tu racha y un botón para leer */
function heroHoy() {
  const yo = S.yo, meta = metaMin(), mh = minutosHoy(), p = Math.min(1, mh / meta), r = rachaMeta(), id = libroActual(), a = S.activa && S.libros[S.activa.l] ? S.activa : null;
  const h = new Date().getHours(), hola = h < 5 ? "Buenas noches" : h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches", falta = Math.max(1, Math.ceil(meta - mh));
  const msg = a ? `${a.corriendo ? `<span class="live-dot"></span> Leyendo` : "En pausa"} <b>${esc(S.libros[a.l].titulo)}</b>` : p >= 1 ? "Meta cumplida. Lo que leas ahora es extra." : r.enRiesgo ? `<span class="riesgo">Lee ${falta} min${mh >= 1 ? " más" : ""} hoy para no perder tu racha de ${pl(r.actual, "día", "días")}.</span>` : mh >= 1 ? `Te ${falta === 1 ? "falta" : "faltan"} ${falta} min para tu meta de hoy.` : !r.mejor ? `Tu figura avanza con cada minuto que lees. Con ${meta} minutos la completas.` : "Aún no lees hoy. Unos minutos bastan para empezar.";
  return `<section class="hero"><div class="hero-txt"><div class="eyebrow">${new Date().toLocaleDateString("es-MX", { weekday: innerWidth < 390 ? "short" : "long", day: "numeric", month: "long" })}</div><h1>${hola}, ${esc(yo.nombre.split(" ")[0])}</h1><p>${msg}</p></div>
  <div class="hero-ring">${metaHero()}</div>
  <div class="hero-acc">${a ? `<button class="btn primary lg" data-foco>Volver a la lectura <span class="num" data-clock>${fmtClock(transcurrido(a))}</span></button>` : id ? `<button class="btn primary lg" data-iniciar="${esc(id)}">${IC.play}<span class="w-1l">Seguir con ${esc(S.libros[id].titulo)}</span></button><button class="btn" data-registrar="${esc(id)}">Ya leí: registrar</button>` : `<a class="btn primary lg" data-nav href="/buscar">Buscar mi ${Object.keys(S.estante).length ? "próximo" : "primer"} libro</a>`}</div>
  <div class="hero-sem">${rachaHTML()}${semanaHTML()}</div></section>`;
}
async function vInicio(m) {
  const sem = semana(), ppm = ppmDe(S.lecturas);
  const leyendo = Object.entries(S.estante).filter(([id, b]) => b.estado === "leyendo" && S.libros[id]);
  const despues = Object.entries(S.estante).filter(([id, b]) => b.estado === "lista" && S.libros[id]);
  m.innerHTML = `${topbar()}
  ${cintaAno()}${heroHoy()}${cintaTema()}
  <form class="busca" id="fBuscaInicio" role="search">${IC.buscar}<input id="buscaInicio" type="search" placeholder="Título, autor o ISBN" aria-label="Buscar un libro"><button class="icon-btn" type="button" data-lente title="Buscar con foto" aria-label="Buscar con foto">${IC.camara}</button><button class="btn primary sm" type="submit">Buscar</button></form>
  ${instalarBanner() || bannerAvisos()}
  ${`<section class="sec"><div class="row between"><h2>Leyendo ahora</h2><a class="btn ghost" data-nav href="/biblioteca">Ver biblioteca</a></div>
    ${leyendo.length ? `<div class="lee-grid">${leyendo.slice(0, 4).map(([id]) => tarjetaLeyendo(id)).join("")}</div>` : `<div class="empty"><span>Aún no tienes un libro en curso.</span><div class="row" style="justify-content:center"><a class="btn primary sm" data-nav href="/buscar">Buscar un libro</a><button class="btn sm" data-isbn>Por ISBN o código</button></div></div>`}</section>`}
  ${seccionMisiones()}
  <section class="sec"><h2>Tu progreso</h2>${nivelHTML()}${anualHTML()}
    <div class="stats"><div><span>Esta semana</span><b>${Math.floor(sem.min)}</b><span>min · ${pl(sem.dias, "día", "días")}</span></div><div><span>Páginas</span><b>${fmtN(sem.pags)}</b><span>esta semana</span></div><div><span>Velocidad</span><b>${ppm ? fmtN(ppm) : "—"}</b><span>${ppm ? "palabras/min" : "lee con cronómetro"}</span></div></div></section>
  ${despues.length ? `<section class="sec"><div class="row between"><h2>Leer después</h2><a class="btn ghost" data-nav href="/biblioteca?s=despues">Ver todos (${despues.length})</a></div><div class="shelf">${despues.slice(0, 10).map(([id]) => tarjetaLibro(S.libros[id], `<button class="btn primary sm" data-empezar="${esc(id)}">Empezar</button>`)).join("")}</div></section>` : ""}
  <section class="sec" id="paraTi"><div class="stack" style="gap:4px"><h2>Para ti</h2><span class="muted small">Según lo que registras en la app</span></div><div class="shelf"><div class="book"><div class="cover skeleton"></div></div><div class="book"><div class="cover skeleton"></div></div><div class="book"><div class="cover skeleton"></div></div></div></section>
  <section class="sec" id="actividad"><div class="row between"><h2>Tus amistades</h2><a class="btn ghost" data-nav href="/social">Ir al muro</a></div><div class="muted small">Cargando…</div></section>`;
  animarHoy();
  api("recomendaciones").then((d) => { const el = m.querySelector("#paraTi"); if (!el) return;
    const g = [...(d.gustos?.generos || []), ...(d.gustos?.autores || [])]; d.libros.filter((x) => x.tipo === "obra").forEach((x) => (S.obras[x.ol_work] = x));
    el.querySelector(".muted.small").outerHTML = g.length ? `<div class="porgustos"><span class="muted small">Porque lees</span>${g.map((x) => `<a class="chip" data-nav href="/buscar?q=${d.gustos.generos.includes(x) ? "&genero=" + encodeURIComponent(x) : encodeURIComponent(x) + "&genero="}">${esc(x)}</a>`).join("")}</div>` : `<span class="muted small">Registra lo que lees y afinamos estas sugerencias</span>`;
    el.querySelector(".shelf").outerHTML = d.libros.length ? `<div class="shelf">${d.libros.map((L) => (L.tipo === "obra" ? obraTarjeta(L, `<span class="porque">${esc(L.porque)}</span>`) : tarjetaLibro(L, `<span class="porque">${esc(L.porque)}</span>${accionesMini(L)}`))).join("")}</div>` : `<p class="muted">Agrega libros desde la búsqueda para recibir sugerencias.</p>`; }).catch(() => { m.querySelector("#paraTi")?.remove(); });
  api("muro?solo=amigos").then((d) => { const el = m.querySelector("#actividad"); if (!el) return; const ps = d.posts.filter((x) => x.user_id !== S.yo.id).slice(0, 3); el.lastElementChild.outerHTML = ps.length ? `<div class="stack">${ps.map(postCard).join("")}</div>` : `<div class="empty"><span>Cuando tus amistades lean, opinen o terminen libros, lo verás aquí.</span><a class="btn sm" data-nav href="/social/amistades">Buscar amistades</a></div>`; montarPost(el); }).catch(() => { m.querySelector("#actividad")?.remove(); });
  if (!S.notas?.length) api("notas").then((d) => { S.notas = d.notas; const el = m.querySelector("#misiones"); if (el && d.notas.length) el.outerHTML = seccionMisiones(); }).catch(() => {});
}
function tarjetaLeyendo(id) {
  const L = S.libros[id], b = S.estante[id], p = Math.min(1, (b.pag || 0) / (L.paginas || 1)), seg = faltaLeer(id);
  return `<article class="lee"><a data-nav href="/libro/${esc(id)}" class="tap" aria-label="${esc(L.titulo)}">${portada(L)}</a><div class="lee-txt"><a data-nav href="/libro/${esc(id)}" class="lee-t">${esc(L.titulo)}</a><span class="muted small w-1l">${esc(L.autor)}</span>
  <div class="w-av-prog"><div class="w-anillo">${anillo(p, "var(--warm)")}<b class="num">${Math.round(p * 100)}%</b></div><div class="stack" style="gap:0"><span class="num small">pág. ${fmtN(b.pag || 0)} de ${fmtN(L.paginas)}</span><span class="muted small">${seg ? `≈ ${fmtDur(seg)} para terminar` : `Faltan ${pl(L.paginas - (b.pag || 0), "página", "páginas")}`}</span></div></div>
  <div class="row" style="gap:6px"><button class="btn primary sm" data-leer="${esc(id)}">Leer</button><button class="btn sm" data-registrar="${esc(id)}">Registrar</button></div></div></article>`;
}
export function tarjetaLibro(L, extra = "") { return `<div class="book"><a class="tap" data-nav href="/libro/${esc(L.id)}" aria-label="${esc(L.titulo)}">${portada(L)}</a><div class="meta"><b>${esc(L.titulo)}</b><span class="muted">${esc(L.autor)}</span></div>${extra}</div>`; }
let instalarEv = null;
window.addEventListener("appinstalled", () => api("instalada", { method: "POST" }).catch(() => {}));
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instalarEv = e; });
function instalarBanner() {
  if (nativa() || matchMedia("(display-mode: standalone)").matches || ls.get("lm-no-instalar")) return "";
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  return `<div class="box row between" id="instalar"><div class="row" style="flex-wrap:nowrap">${LOGO.replace("<svg", '<svg width="36" height="36"')}<div><b style="font-weight:500">Instala Lectómetro como app</b><div class="muted small">${ios ? "En Safari toca Compartir y luego «Agregar a inicio»." : "Ábrela desde tu pantalla de inicio o escritorio, como cualquier app."}</div></div></div><div class="row" style="gap:6px">${ios ? "" : `<button class="btn primary sm" data-instalar>Instalar</button>`}<button class="btn ghost sm" data-no-instalar>Ahora no</button></div></div>`;
}

/* ---------- búsqueda ---------- */
let busq = { q: "", genero: "", lang: "", res: null, cargando: false, rel: null, ia: null, iaCargando: null };
async function vBuscar(m, q) {
  const nq = q.get("q") ?? busq.q, ng = q.get("genero") ?? busq.genero, nl = q.get("lang") ?? busq.lang;
  const cambio = nq !== busq.q || ng !== busq.genero || nl !== busq.lang;
  Object.assign(busq, { q: nq, genero: ng, lang: nl });
  m.innerHTML = `${topbar()}<div><div class="eyebrow">Open Library y Google Libros</div><h1>Buscar libros</h1></div>
  <div class="stack"><form id="fBuscar" class="busca" role="search">${IC.buscar}<input id="qBuscar" type="search" value="${esc(busq.q)}" placeholder="Título, autor, ISBN o género" aria-label="Buscar"><button class="icon-btn" type="button" data-lente title="Buscar con foto" aria-label="Buscar con foto">${IC.camara}</button><button class="btn primary sm" type="submit">Buscar</button></form>
  <div class="row" style="gap:6px"><button class="btn sm" data-isbn>Escanear código o ISBN</button><button class="btn sm" data-manual>Agregar a mano</button></div></div>
  <div class="filtros"><select id="fGenero" class="${busq.genero ? "activo" : ""}" aria-label="Género"><option value="">Todos los géneros</option>${GENEROS.filter((g) => g !== "Otro").map((g) => `<option ${busq.genero === g ? "selected" : ""}>${g}</option>`).join("")}</select>
  <select id="fLang" class="${busq.lang ? "activo" : ""}" aria-label="Idioma de la edición">${IDIOMAS.map(([k, n]) => `<option value="${k}" ${busq.lang === k ? "selected" : ""}>${k ? n : "Todos los idiomas"}</option>`).join("")}</select>
  ${busq.genero || busq.lang ? `<button class="btn ghost sm" data-limpiar-filtros>Quitar filtros</button>` : ""}</div>
  <div id="resultados"></div>`;
  if (!busq.q && !busq.genero) return pintarCatalogo();
  if (cambio || !busq.res) { busq.res = null; busq.rel = null; busq.ia = null; busq.pag = 1; busq.sinMas = false; buscarAhora(); } else pintarResultados();
}
let explorar = { page: 0, obras: [], hayMas: true, cargando: false, clave: "" };
async function pintarCatalogo() {
  const el = $("#resultados"); const clave = busq.genero + "|" + busq.lang;
  if (explorar.clave !== clave) explorar = { page: 0, obras: [], hayMas: true, cargando: false, clave };
  el.innerHTML = `<section class="sec" id="clubSec"></section><section class="sec"><div class="row between"><h2>${busq.genero ? esc(busq.genero) : "Tendencias en el mundo"}</h2><span class="muted small">Desliza: hay millones de libros</span></div><div class="libgrid" id="explorarGrid"></div><div id="explorarFin" style="height:40px"></div></section>`;
  api(`libros?idioma=${encodeURIComponent(IDIOMAS.find((x) => x[0] === busq.lang)?.[1] || "")}&genero=${encodeURIComponent(busq.genero)}`).then((d) => { const c = $("#clubSec"); if (!c) return; const L = d.libros.filter((x) => x.lectores > 0).slice(0, 20); c.innerHTML = L.length ? `<div class="row between"><h2>Lo que lee la comunidad</h2></div><div class="shelf">${L.map((x) => tarjetaLibro(x, accionesMini(x))).join("")}</div>` : ""; if (!L.length) c.remove(); }).catch(() => {});
  pintarExplorar();
  const fin = $("#explorarFin"); if (!fin) return;
  new IntersectionObserver((ents, obs) => { if (!$("#explorarFin")) return obs.disconnect(); if (ents[0].isIntersecting) masExplorar(); }, { rootMargin: "600px" }).observe(fin);
}
S.obras = {}; // obras de Open Library mostradas fuera de la búsqueda
function obraTarjeta(w, extra = "") { return `<div class="book"><button class="tap" data-ediciones="${esc(w.ol_work)}" aria-label="${esc(w.titulo)}">${portada({ titulo: w.titulo, autor: w.autor, portada: w.portada })}</button><div class="meta"><b>${esc(w.titulo)}</b><span class="muted">${esc(w.autor)}</span></div>${extra}<div class="row" style="gap:4px"><button class="btn primary sm" data-explorar-add="${esc(w.ol_work)}" data-estado="leyendo">Leer</button><button class="btn sm" data-explorar-add="${esc(w.ol_work)}" data-estado="lista">Después</button><button class="icon-btn carro" data-explorar-add="${esc(w.ol_work)}" data-estado="comprar" title="Agregar al carrito" aria-label="Agregar al carrito">${IC.carrito}</button></div></div>`; }
function pintarExplorar() { const g = $("#explorarGrid"); if (!g) return; if (explorar.falla) { g.innerHTML = `<div class="empty" style="grid-column:1/-1">${esc(explorar.falla)}<button class="btn sm" data-recargar>Reintentar</button></div>`; return; } g.innerHTML = explorar.obras.map((w) => obraTarjeta(w)).join("") + (explorar.cargando || !explorar.obras.length ? [...Array(6)].map(() => `<div class="book"><div class="cover skeleton"></div></div>`).join("") : ""); if (!explorar.obras.length && !explorar.cargando) masExplorar(); }
async function masExplorar() {
  if (explorar.cargando || !explorar.hayMas) return; explorar.cargando = true; const clave = explorar.clave;
  try { const d = await api(`explorar?genero=${encodeURIComponent(busq.genero)}&lang=${busq.lang}&page=${explorar.page + 1}`); if (clave !== explorar.clave) return; explorar.page++; const vistos = new Set(explorar.obras.map((x) => x.ol_work)); explorar.obras.push(...d.obras.filter((x) => !vistos.has(x.ol_work))); explorar.hayMas = d.hayMas; }
  catch (e) { if (clave === explorar.clave) { explorar.hayMas = false; explorar.clave = null; if (!explorar.obras.length) explorar.falla = e.message; } if (!explorar.falla) toast(e.message); } finally { explorar.cargando = false; pintarExplorar(); } // sin clave, al volver a Buscar se intenta de nuevo
}
function accionesMini(L) { const e = S.estante[L.id]?.estado; return e ? `<span class="chip ${e}">${{ leyendo: "Leyendo", terminado: "Leído", lista: "Leer después" }[e]}</span>` : `<div class="row" style="gap:4px"><button class="btn primary sm" data-empezar="${esc(L.id)}">Leer</button><button class="btn sm" data-despues="${esc(L.id)}" title="Leer después">Después</button>${carritoMini(L.id)}</div>`; }
const carritoMini = (id) => { const e = S.compras.includes(id); return `<button class="icon-btn carro" data-comprar="${esc(id)}" aria-pressed="${e}" title="${e ? "En tu carrito" : "Agregar al carrito"}" aria-label="${e ? "Quitar del carrito" : "Agregar al carrito"}">${IC.carrito}</button>`; };
async function buscarAhora() {
  const el = $("#resultados"); if (!el) return;
  const turno = (busq.turno = (busq.turno || 0) + 1);
  busq.cargando = true; el.innerHTML = `<div id="yaClub"></div><p class="muted"><span class="cargando"></span> Buscando en las bibliotecas del mundo…</p>`;
  const gen = busq.genero || SINONIMOS[norm(busq.q)] || "";
  const qtxt = SINONIMOS[norm(busq.q)] ? "" : busq.q;
  api(`buscar?parte=club&q=${encodeURIComponent(qtxt)}&genero=${encodeURIComponent(gen)}`).then((d) => { const c = el.querySelector("#yaClub"); if (c && turno === busq.turno && d.club.length) c.outerHTML = `<section class="sec" id="yaClub"><h2>Ya en Lectómetro</h2><div class="shelf">${d.club.map((L) => tarjetaLibro(L, accionesMini(L))).join("")}</div></section>`; }).catch(() => {});
  try {
    const res = await api(`buscar?q=${encodeURIComponent(qtxt)}&genero=${encodeURIComponent(gen)}&lang=${encodeURIComponent(busq.lang)}`);
    if (turno !== busq.turno) return; // ya se buscó otra cosa
    busq.res = res; busq.genAuto = gen && !busq.genero ? gen : "";
  } catch (e) { if (turno === busq.turno) el.innerHTML = `<div class="empty">${esc(e.message)}<button class="btn sm" data-recargar>Reintentar</button></div>`; return; } finally { if (turno === busq.turno) busq.cargando = false; }
  pintarResultados();
  const top = busq.res.mundo?.[0];
  if (top || gen) api(`relacionados?work=${encodeURIComponent(top?.ol_work || "")}&autor=${encodeURIComponent(qtxt ? top?.autor || "" : "")}&genero=${encodeURIComponent(gen || top?.genero || "")}&lang=${encodeURIComponent(busq.lang)}`).then((d) => { busq.rel = d; pintarRelacionados(); }).catch(() => {});
}
function filaObra(w) {
  const e = w.edicion || {}, ya = Object.values(S.libros).find((L) => (e.isbn && L.isbn === e.isbn) || (e.ol_edition && L.ol_edition === e.ol_edition));
  return `<div class="it"><button class="tap" data-ediciones="${esc(w.ol_work)}">${portada({ titulo: w.titulo, autor: w.autor, portada: w.portada }, "mini")}</button><div class="stack" style="gap:6px"><div><b style="font-weight:600">${esc(w.titulo)}</b>${w.tituloOriginal ? `<span class="muted small"> · ${esc(w.tituloOriginal)}</span>` : ""}</div>
  <div class="d">${esc(w.autor)}${w.anioOriginal ? ` · ${w.anioOriginal}` : ""}${e.editorial ? ` · ${esc(e.editorial)}` : ""}${w.paginas ? ` · <span class="num">${fmtN(w.paginas)}</span> págs.` : ""}${e.idioma ? ` · ${esc(e.idioma)}` : ""}${w.genero ? ` · ${esc(w.genero)}` : ""}</div>
  <div class="row" style="gap:6px">${ya ? `<a class="btn sm" data-nav href="/libro/${esc(ya.id)}">Ver en mi app</a>` : `<button class="btn primary sm" data-agregar-obra="${esc(w.ol_work)}" data-estado="leyendo">Empezar a leer</button><button class="btn sm" data-agregar-obra="${esc(w.ol_work)}" data-estado="lista">Leer después</button><button class="btn sm" data-agregar-obra="${esc(w.ol_work)}" data-estado="terminado">Leído</button>`}<button class="btn ghost sm" data-ediciones="${esc(w.ol_work)}">${w.ediciones > 1 ? `Ver las ${fmtN(w.ediciones)} ediciones` : "Ver edición"}</button></div></div></div>`;
}
function filaGoogle(g, k) { const ya = Object.values(S.libros).find((L) => g.isbn && L.isbn === g.isbn); return `<div class="it">${portada({ titulo: g.titulo, autor: g.autor, portada: g.portada }, "mini")}<div class="stack" style="gap:6px"><div><b style="font-weight:600">${esc(g.titulo)}</b>${g.subtitulo ? `<span class="muted small"> · ${esc(g.subtitulo)}</span>` : ""}</div><div class="d">${esc(g.autor)}${g.editorial ? ` · ${esc(g.editorial)}` : ""}${g.anio ? ` · ${g.anio}` : ""}${g.paginas ? ` · <span class="num">${fmtN(g.paginas)}</span> págs.` : ""}${g.idioma ? ` · ${esc(g.idioma)}` : ""}${g.isbn ? ` · ISBN ${fmtIsbn(g.isbn)}` : ""}</div><div class="row" style="gap:6px">${ya ? `<a class="btn sm" data-nav href="/libro/${esc(ya.id)}">Ver en mi app</a>` : `<button class="btn primary sm" data-agregar-g="${k}" data-estado="leyendo">Empezar a leer</button><button class="btn sm" data-agregar-g="${k}" data-estado="lista">Leer después</button><button class="btn sm" data-agregar-g="${k}" data-estado="terminado">Leído</button>`}</div></div></div>`; }
function pintarResultados() {
  const el = $("#resultados"); if (!el || !busq.res) return; const r = busq.res;
  const ias = iaActivas();
  el.innerHTML = `${busq.genAuto ? `<p class="notice">Mostrando libros de <b>${esc(busq.genAuto)}</b>.</p>` : ""}
  ${r.club.length ? `<section class="sec"><h2>Ya en Lectómetro</h2><div class="shelf">${r.club.map((L) => tarjetaLibro(L, accionesMini(L))).join("")}</div></section>` : ""}
  <section class="sec"><div class="row between"><h2>Coincidencias</h2><span class="muted small">Open Library · toca la portada para ver todas las ediciones</span></div>${r.mundo.length ? `<div class="lista">${r.mundo.map(filaObra).join("")}</div>` : `<p class="muted" style="margin:0">${r.sinFuente ? "Open Library no respondió. Intenta de nuevo en un momento." : "No encontramos ese libro. Prueba solo con el autor o una parte del título, o agrégalo a mano."}</p>`}</section>
  ${r.google?.length ? `<section class="sec"><div class="row between"><h2>Más ediciones</h2><span class="muted small">Google Libros</span></div><div class="lista">${r.google.map(filaGoogle).join("")}</div></section>` : ""}
  <section class="sec" id="relacionados"><h2>También te podría gustar</h2><div class="shelf">${[...Array(5)].map(() => `<div class="book"><div class="cover skeleton"></div></div>`).join("")}</div></section>
  <section class="sec"><div class="row between"><h2>¿No es la edición que buscas?</h2></div><div class="row" style="gap:8px">${ias.length ? ias.map((k) => `<button class="btn" data-ia-buscar="${k}">${iaLogo(k)}${busq.iaCargando === k ? ' <span class="cargando"></span>' : ""}</button>`).join("") : `<a class="btn" data-nav href="/perfil?s=ia">${iaLogo("claude", "ia-btn")}${iaLogo("openai", "ia-btn")}${iaLogo("gemini", "ia-btn")} Conecta tu IA</a>`}<button class="btn" data-manual>Agregar a mano</button>${busq.sinMas ? "" : `<button class="btn" data-mas-ol>${busq.cargandoMas ? '<span class="cargando"></span> Buscando…' : "Más resultados de Open Library"}</button>`}</div>
  ${busq.ia ? `<div class="stack"><span class="eyebrow">Sugerencias de ${esc(IAS[busq.ia.k].n)} · revisa los datos antes de guardar</span>${busq.ia.libros.length ? `<div class="lista">${busq.ia.libros.map((g, k) => filaIA(g, k)).join("")}</div>` : `<p class="muted" style="margin:0">${esc(IAS[busq.ia.k].n)} no encontró ese libro. Agrégalo a mano.</p>`}</div>` : ""}</section>`;
  pintarRelacionados();
}
function filaIA(g, k) { return `<div class="it">${portada({ titulo: g.titulo, autor: g.autor, portada: g.portada }, "mini")}<div class="stack" style="gap:6px"><div><b style="font-weight:600">${esc(g.titulo)}</b> <span class="chip">por confirmar</span></div><div class="d">${esc(g.autor)}${g.editorial ? ` · ${esc(g.editorial)}` : ""}${g.anio ? ` · ${esc(g.anio)}` : ""}${g.paginas ? ` · ${fmtN(g.paginas)} págs.` : ""}${g.idioma ? ` · ${esc(g.idioma)}` : ""}</div><div class="row" style="gap:6px"><button class="btn primary sm" data-agregar-ia="${k}" data-estado="leyendo">Empezar a leer</button><button class="btn sm" data-agregar-ia="${k}" data-estado="lista">Leer después</button><button class="btn sm" data-agregar-ia="${k}" data-editar-ia="1">Revisar y guardar</button></div></div></div>`; }
function pintarRelacionados() {
  const el = $("#relacionados"); if (!el || !busq.rel) return;
  const L = busq.rel.libros;
  el.innerHTML = `<div class="row between"><h2>También te podría gustar</h2>${busq.rel.temas?.length ? `<span class="muted small">Temas: ${esc(busq.rel.temas.join(", "))}</span>` : ""}</div>${L.length ? `<div class="shelf">${L.map((x, k) => x.tipo === "club" ? tarjetaLibro(x, `<span class="porque">${esc(x.porque)}</span>`) : `<div class="book"><button class="tap" data-ediciones="${esc(x.ol_work)}">${portada({ titulo: x.titulo, autor: x.autor, portada: x.portada })}</button><div class="meta"><b>${esc(x.titulo)}</b><span class="muted">${esc(x.autor)}</span></div><span class="porque">${esc(x.porque)}</span></div>`).join("")}</div>` : `<p class="muted" style="margin:0">Sin sugerencias para esta búsqueda.</p>`}`;
}
async function buscarConIA(k) {
  busq.iaCargando = k; pintarResultados();
  try {
    const t = await preguntarIA(k, `Eres un catálogo bibliográfico. El usuario busca: "${busq.q}". Devuelve SOLO JSON {"libros":[...]} con hasta 5 ediciones reales y conocidas que coincidan, priorizando la edición en el idioma de la búsqueda. Cada libro: {"titulo","autor","editorial","anio","paginas"(número),"idioma"(nombre en español),"isbn"(solo si estás seguro; si no, ""),"genero"(uno de: ${GENEROS.join(", ")}),"original"(título original si es traducción)}. No inventes libros. Si no conoces ninguno devuelve {"libros":[]}.`);
    const j = sacarJSON(t); const lst = (Array.isArray(j?.libros) ? j.libros : []).slice(0, 5).map((x) => ({ titulo: String(x.titulo || "").slice(0, 140), autor: String(x.autor || "").slice(0, 120), editorial: String(x.editorial || "").slice(0, 80), anio: String(x.anio || "").slice(0, 4), paginas: Math.round(Number(x.paginas)) || 0, idioma: String(x.idioma || "").slice(0, 30), isbn: isbnValido(isbn13(x.isbn)) ? isbn13(x.isbn) : "", genero: GENEROS.includes(x.genero) ? x.genero : "", tituloOriginal: String(x.original || "").slice(0, 140), portada: "" })).filter((x) => x.titulo);
    busq.ia = { k, libros: lst }; busq.iaCargando = null; pintarResultados();
    await Promise.all(lst.map(async (b) => { try { const r = await api(`portada?isbn=${b.isbn}&t=${encodeURIComponent(b.titulo)}&a=${encodeURIComponent(b.autor)}`); b.portada = r.portada; } catch {} }));
    if (busq.ia?.libros === lst) pintarResultados();
  } catch (e) { busq.iaCargando = null; pintarResultados(); toast(e.message); }
}

/* ---------- ediciones ---------- */
let edic = null;
async function modalEdiciones(work, estado) {
  modal(`<div class="row between"><div><div class="eyebrow">Ediciones</div><h2>Cargando…</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div><div class="ediciones">${[...Array(8)].map(() => `<div class="edicion"><div class="cover skeleton"></div></div>`).join("")}</div>`, { ancho: true });
  const otras = [...(busq.res?.mundo || []), ...explorar.obras, ...Object.values(S.obras)].find((x) => x.ol_work === work)?.otras_obras || [];
  try { edic = await api("ediciones/" + work + (otras.length ? "?otras=" + otras.join(",") : "")); edic.q = ""; edic.ver = 48; edic.estado = estado; edic.lang = busq.lang ? IDIOMAS.find((x) => x[0] === busq.lang)?.[1] : ""; pintarEdiciones(); }
  catch (e) { cerrar(); toast(e.message); }
}
function pintarEdiciones() {
  const el = $("#capa .modal"); if (!el || !edic) return;
  const cuantas = {}; edic.ediciones.forEach((e) => { if (e.idioma) cuantas[e.idioma] = (cuantas[e.idioma] || 0) + 1; });
  const langs = Object.keys(cuantas).sort((a, b) => (b === "Español") - (a === "Español") || cuantas[b] - cuantas[a]);
  el.innerHTML = `<div class="row between" style="align-items:flex-start;flex-wrap:nowrap"><div><div class="eyebrow">${pl(edic.obra.total, "edición", "ediciones")} · ${esc(edic.obra.autor)}</div><h2>${esc(edic.obra.titulo)}</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  ${edic.obra.descripcion ? `<details><summary class="small" style="cursor:pointer">Sinopsis</summary><p class="small muted" style="white-space:pre-wrap">${esc(edic.obra.descripcion.slice(0, 1500))}</p></details>` : ""}
  <div class="bib-filtros">${edic.ediciones.length > 12 ? `<label class="busca">${IC.buscar}<input id="edQ" type="search" value="${esc(edic.q)}" placeholder="Editorial, año, título o ISBN" aria-label="Filtrar ediciones"></label>` : `<span class="muted small">Elige la edición que tienes en las manos.</span>`}<div class="filtros"><select id="edLang" class="${edic.lang ? "activo" : ""}" aria-label="Idioma"><option value="">Todos los idiomas (${fmtN(edic.ediciones.length)})</option>${langs.map((l) => `<option value="${esc(l)}" ${edic.lang === l ? "selected" : ""}>${esc(l)} (${cuantas[l]})</option>`).join("")}</select></div></div>
  ${edic.obra.parcial ? `<p class="notice">Open Library no respondió completo y puede faltar alguna edición. Intenta de nuevo en un rato.</p>` : ""}<div id="edLista" class="stack"></div>`;
  pintarListaEd();
}
function pintarListaEd() {
  const el = $("#edLista"); if (!el || !edic) return; const ts = norm(edic.q).split(/\s+/).filter(Boolean);
  const lista = edic.ediciones.filter((e) => (!edic.lang || e.idioma === edic.lang) && ts.every((t) => norm(`${e.titulo} ${e.editorial} ${e.anio} ${e.isbn} ${e.edicion} ${e.idioma}`).includes(t.replace(/^(\d{3})-/, "$1"))));
  el.innerHTML = lista.length ? `<div class="ediciones">${lista.slice(0, edic.ver).map((e) => `<button class="edicion" data-edicion="${edic.ediciones.indexOf(e)}">${portada({ titulo: e.titulo, autor: edic.obra.autor, portada: e.portada })}<b style="font-weight:500;font-size:.86rem">${esc(e.titulo)}</b><span class="d">${esc(e.editorial || "Editorial desconocida")}${e.anio ? ` · ${e.anio}` : ""}</span><span class="d">${e.paginas ? fmtN(e.paginas) + " págs." : "Páginas sin dato"}${e.idioma ? ` · ${esc(e.idioma)}` : ""}</span>${e.edicion ? `<span class="d">${esc(e.edicion)}</span>` : ""}</button>`).join("")}</div>${lista.length > edic.ver ? `<button class="btn" data-ed-mas>Ver más (faltan ${fmtN(lista.length - edic.ver)})</button>` : ""}` : `<div class="empty"><span>Ninguna edición coincide.</span><button class="btn sm" data-manual>Agregar la mía a mano</button></div>`;
}
async function elegirEdicion(i) {
  const e = edic.ediciones[i]; if (!e) return;
  modal(`<div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:16px"><div style="width:110px;flex:none">${portada({ titulo: e.titulo, autor: e.autor, portada: e.portadaG || e.portada })}</div><div class="stack" style="gap:6px"><div class="eyebrow">Esta edición</div><h2>${esc(e.titulo)}</h2><span class="muted">${esc(e.autor)}</span><span class="small">${esc(e.editorial || "Editorial desconocida")}${e.anio ? ` · ${e.anio}` : ""}${e.idioma ? ` · ${esc(e.idioma)}` : ""}${e.isbn ? `<br>ISBN ${fmtIsbn(e.isbn)}` : ""}</span></div></div>
  <form class="form" id="fEdicion"><label>Páginas<input id="edPag" type="number" min="1" max="20000" required value="${e.paginas || ""}" placeholder="Escríbelas de tu ejemplar"></label><label>Género<select id="edGen"><option value="">Sin género</option>${GENEROS.map((g) => `<option ${(e.genero || busq.genero) === g ? "selected" : ""}>${g}</option>`).join("")}</select></label></form>
  <div class="row" style="justify-content:flex-end;gap:6px"><button class="btn" data-volver-ed>Otra edición</button><button class="btn" data-guardar-ed="${i}" data-estado="comprar">${IC.carrito} Agregar al carrito</button><button class="btn" data-guardar-ed="${i}" data-estado="terminado">Leído</button><button class="btn" data-guardar-ed="${i}" data-estado="lista">Leer después</button><button class="btn primary" data-guardar-ed="${i}" data-estado="leyendo">Empezar a leer</button></div>`);
}
export async function agregarLibro(datos, estado) {
  const { libro } = await api("libros", { method: "POST", body: datos });
  S.libros[libro.id] = libro;
  if (estado === "comprar") { await api("compras", { method: "POST", body: { book_id: libro.id } }); S.compras.push(libro.id); toast(`«${libro.titulo}» está en tu carrito.`); }
  else if (estado) { await api("estante", { method: "POST", body: { book_id: libro.id, estado } }); }
  await cargarYo(); if (estado !== "terminado") confeti(0.5);
  if (estado === "leyendo") { toast(`«${libro.titulo}» en tu estante. ¿En qué página vas?`); if (!location.pathname.startsWith("/buscar")) render(); paginaActual(libro.id, true); }
  else if (estado === "lista") toast(`«${libro.titulo}» guardado para leer después.`);
  else if (estado === "terminado") { cerrar(); celebrarLibro(libro.id); }
  return libro;
}

/* ---------- agregar a mano e ISBN ---------- */
function modalManual(pre = {}) {
  modal(`<div class="row between"><h2>Agregar libro a mano</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:16px"><div style="width:110px;flex:none" id="manPort">${portada({ titulo: pre.titulo || "Tu libro", autor: pre.autor || "", portada: pre.portada })}</div>
  <div class="stack" style="gap:8px"><span class="muted small">Portada: la buscamos con el ISBN o el título, o tómale una foto a tu libro.</span><div class="row" style="gap:6px"><button class="btn sm" data-buscar-portada>Buscar portada</button><label class="btn sm" style="cursor:pointer">${IC.camara} Foto de la portada<input id="manFoto" type="file" accept="image/*" capture="environment" hidden></label></div></div></div>
  <form class="form" id="fManual"><input type="hidden" id="mPortada" value="${esc(pre.portada || "")}">
  <label class="full">Título<input id="mTitulo" required maxlength="160" value="${esc(pre.titulo || "")}"></label><label class="full">Autor<input id="mAutor" required maxlength="140" value="${esc(pre.autor || "")}"></label>
  <label>Editorial<input id="mEditorial" maxlength="100" value="${esc(pre.editorial || "")}"></label><label>Edición<input id="mEdicion" maxlength="100" placeholder="ej. 2.ª ed., 2019" value="${esc(pre.edicion || pre.anio || "")}"></label>
  <label>Páginas<input id="mPaginas" type="number" min="1" max="20000" required value="${esc(pre.paginas || "")}"></label><label>ISBN<input id="mIsbn" inputmode="numeric" maxlength="20" value="${esc(pre.isbn ? fmtIsbn(pre.isbn) : "")}"></label>
  <label>Idioma<select id="mIdioma">${IDIOMAS.slice(1).map(([, n]) => `<option ${(pre.idioma || "Español") === n ? "selected" : ""}>${n}</option>`).join("")}<option>Otro</option></select></label>
  <label>Género<select id="mGenero"><option value="">Sin género</option>${GENEROS.map((g) => `<option ${pre.genero === g ? "selected" : ""}>${g}</option>`).join("")}</select></label></form>
  <div class="row" style="justify-content:flex-end;gap:6px"><button class="btn" data-guardar-man="comprar">${IC.carrito} Agregar al carrito</button><button class="btn" data-guardar-man="terminado">Leído</button><button class="btn" data-guardar-man="lista">Leer después</button><button class="btn primary" data-guardar-man="leyendo">Empezar a leer</button></div>`);
}
async function guardarManual(estado) {
  const v = (k) => $("#" + k)?.value.trim() || "";
  const d = { titulo: v("mTitulo"), autor: v("mAutor"), editorial: v("mEditorial"), edicion: v("mEdicion"), paginas: v("mPaginas"), isbn: isbn13(v("mIsbn")), idioma: v("mIdioma"), genero: v("mGenero"), portada: v("mPortada"), fuente: "manual" };
  if (!d.titulo || !d.autor || !(Number(d.paginas) > 0)) return toast("Escribe al menos el título, el autor y las páginas.");
  if (d.isbn && !isbnValido(d.isbn)) return toast("Ese ISBN no es válido. Revisa los dígitos.");
  try { const L = await agregarLibro(d, estado); if (estado !== "leyendo") { cerrar(); ir("/libro/" + L.id); } } catch (e) { toast(e.message); }
}
function modalIsbn() {
  modal(`<div class="row between"><div><div class="eyebrow">Registrar libro</div><h2>¿Qué libro tienes en las manos?</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <form class="form" id="fIsbn"><label class="full">ISBN<input id="isbnIn" inputmode="numeric" placeholder="978-…" maxlength="20" autocomplete="off"></label></form>
  <div id="isbnRes" class="muted small">Escribe los 10 o 13 dígitos que vienen sobre el código de barras, o escanéalo con la cámara.</div>
  <div class="scan stack"><div class="row" style="gap:6px"><button class="btn primary" data-escanear>${IC.camara} Escanear con la cámara</button><label class="btn" style="cursor:pointer">Usar una foto<input id="isbnFoto" type="file" accept="image/*" hidden></label></div><video id="isbnVideo" playsinline muted hidden></video><span id="scanEstado" class="muted small"></span></div>`, { alCerrar: pararCamara });
}
let streamCam = null, scanActivo = false;
function pararCamara() { scanActivo = false; streamCam?.getTracks().forEach((t) => t.stop()); streamCam = null; }
let zx = null;
function cargarZX() { if (zx) return zx; zx = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js"; s.onload = () => (window.ZXing ? ok(window.ZXing) : no()); s.onerror = () => { zx = null; no(new Error("No se pudo cargar el lector.")); }; document.head.appendChild(s); }); return zx; }
async function escanear() {
  const v = $("#isbnVideo"), st = $("#scanEstado");
  try { streamCam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); } catch { st.textContent = "No pudimos usar la cámara. Revisa el permiso o usa una foto."; return; }
  v.hidden = false; v.srcObject = streamCam; await v.play(); scanActivo = true; st.textContent = "Apunta al código de barras de la contraportada…";
  if ("BarcodeDetector" in window) {
    const det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a"] });
    const loop = async () => { if (!scanActivo) return; try { const r = await det.detect(v); if (r[0]?.rawValue) return encontrado(r[0].rawValue); } catch {} requestAnimationFrame(loop); }; loop();
  } else {
    try { const Z = await cargarZX(); const reader = new Z.BrowserMultiFormatReader(); const r = await reader.decodeOnceFromVideoElement(v); encontrado(r.getText()); } catch (e) { if (scanActivo) st.textContent = "No se pudo leer. Intenta con una foto."; }
  }
}
async function leerFoto(file) {
  const st = $("#scanEstado"); st.textContent = "Leyendo el código…";
  try {
    if ("BarcodeDetector" in window) { const r = await new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a"] }).detect(await createImageBitmap(file)); if (r[0]) return encontrado(r[0].rawValue); }
    const Z = await cargarZX(), url = URL.createObjectURL(file); const r = await new Z.BrowserMultiFormatReader().decodeFromImageUrl(url); URL.revokeObjectURL(url); encontrado(r.getText());
  } catch { st.textContent = "No encontramos un código en la foto. Acércate, con buena luz y el código derecho."; }
}
function encontrado(code) { pararCamara(); vibrar(60); const v = $("#isbnVideo"); if (v) v.hidden = true; const i = isbn13(code); if ($("#isbnIn")) { $("#isbnIn").value = fmtIsbn(i); $("#scanEstado").textContent = "Código leído: " + code; buscarIsbn(i); } }
let isbnT;
async function buscarIsbn(v) {
  const box = $("#isbnRes"); if (!box) return; const s = isbn13(v);
  if (s.length < 10) { box.innerHTML = "Escribe los 10 o 13 dígitos que vienen sobre el código de barras, o escanéalo con la cámara."; return; }
  if (!isbnValido(s)) { box.innerHTML = `<span style="color:var(--bad)">Ese ISBN no cuadra: el último dígito no coincide. Revísalo.</span>`; return; }
  box.innerHTML = `<span class="cargando"></span> Buscando en Open Library y Google Libros…`;
  try {
    const d = await api("isbn/" + s);
    if (d.club) { const L = d.club; S.libros[L.id] = S.libros[L.id] || L; const e = S.estante[L.id]?.estado; box.innerHTML = `<div class="lista"><div class="it">${portada(L, "mini")}<div class="stack" style="gap:6px"><b>${esc(L.titulo)}</b><span class="d">${esc(L.autor)} · ${esc(L.editorial)} · ${fmtN(L.paginas)} págs.</span><div class="row" style="gap:6px">${e ? `<a class="btn sm" data-nav href="/libro/${esc(L.id)}">Ver libro</a>` : `<button class="btn primary sm" data-empezar="${esc(L.id)}">Empezar a leer</button><button class="btn sm" data-despues="${esc(L.id)}">Leer después</button>`}</div></div></div></div>`; return; }
    if (d.edicion) { S._isbnEd = d.edicion; const e = d.edicion; box.innerHTML = `<div class="lista"><div class="it">${portada({ titulo: e.titulo, autor: e.autor, portada: e.portada }, "mini")}<div class="stack" style="gap:6px"><b>${esc(e.titulo)}</b><span class="d">${esc(e.autor)}${e.editorial ? ` · ${esc(e.editorial)}` : ""}${e.paginas ? ` · ${fmtN(e.paginas)} págs.` : ""}${e.idioma ? ` · ${esc(e.idioma)}` : ""}</span><div class="row" style="gap:6px"><button class="btn primary sm" data-agregar-isbn="leyendo">Empezar a leer</button><button class="btn sm" data-agregar-isbn="lista">Leer después</button><button class="btn sm" data-agregar-isbn="terminado">Leído</button></div></div></div></div>`; return; }
    box.innerHTML = `<div class="stack" style="justify-items:start"><span>No encontramos el ISBN ${fmtIsbn(s)} en las bibliotecas.</span><button class="btn primary sm" data-manual-isbn="${s}">Agregarlo a mano</button></div>`;
  } catch (e) { box.textContent = e.message; }
}

/* ---------- buscar con foto (tipo lente, solo libros) ---------- */
function modalFoto() {
  const ias = iaActivas();
  modal(`<div class="row between"><div><div class="eyebrow">Buscar con foto</div><h2>Tómale foto a un libro</h2></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <p class="muted small" style="margin:0">Sirve la portada, el lomo o la contraportada. Primero buscamos el código de barras; ${ias.length ? `si no hay, ${esc(IAS[ias[0]].n)} reconoce la portada` : "si no hay, leemos el texto de la portada en tu propio dispositivo"}.</p>
  <div class="row" style="gap:8px"><label class="btn primary lg" style="cursor:pointer">${IC.camara} Tomar o elegir foto<input id="lenteFoto" type="file" accept="image/*" capture="environment" hidden></label>${ias.length ? "" : `<a class="btn ghost sm" data-nav href="/perfil?s=ia" data-cerrar>Conecta tu IA para reconocer mejor</a>`}</div>
  <div id="lente" class="stack"></div>`);
}
let tess = null;
function cargarTesseract() { if (tess) return tess; tess = new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"; sc.onload = () => (window.Tesseract ? ok(window.Tesseract) : no(new Error("lector"))); sc.onerror = () => { tess = null; no(new Error("No se pudo cargar el lector de texto.")); }; document.head.appendChild(sc); }); return tess; }
async function leerTexto(dataUrl, estado) {
  const T = await cargarTesseract();
  const w = await T.createWorker("spa", 1, { workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js", corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1", langPath: "https://cdn.jsdelivr.net/npm/@tesseract.js-data/spa@1.0.0/4.0.0_best_int", logger: (m) => { if (m.status === "recognizing text") estado(`Leyendo el texto de la portada… ${Math.round(m.progress * 100)}%`); else if (/loading|initializ/.test(m.status)) estado("Preparando el lector de texto (solo la primera vez tarda)…"); } });
  const { data } = await w.recognize(dataUrl); await w.terminate();
  const lineas = (data.lines || []).map((l) => ({ t: l.text.replace(/[^\p{L}\p{N}\s'’:.,-]/gu, " ").replace(/\s+/g, " ").trim(), h: l.bbox.y1 - l.bbox.y0, y: l.bbox.y0, c: l.confidence })).filter((l) => l.t.length >= 3 && l.c > 45 && /\p{L}{3}/u.test(l.t));
  lineas.sort((a, b) => b.h - a.h);
  return lineas.slice(0, 3).sort((a, b) => a.y - b.y).map((l) => l.t).join(" ").slice(0, 90);
}
async function analizarFoto(file) {
  const box = $("#lente"); if (!box) return; const estado = (t) => { const e = $("#lenteEstado"); if (e) e.innerHTML = `<span class="cargando"></span> ${esc(t)}`; };
  const dataUrl = await comprimir(file, 1000, 0.85);
  box.innerHTML = `<div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:14px"><img src="${dataUrl}" alt="Tu foto" style="width:110px;border-radius:8px;border:1px solid var(--line)"><div class="stack grow" style="gap:8px"><span id="lenteEstado" class="small"></span><div id="lenteRes"></div></div></div>`;
  estado("Buscando código de barras…");
  try { if ("BarcodeDetector" in window) { const r = await new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a"] }).detect(await createImageBitmap(file)); if (r[0]) return mostrarLente({ isbn: isbn13(r[0].rawValue) }, "código de barras"); } } catch {}
  try { const Z = await cargarZX(); const r = await new Z.BrowserMultiFormatReader().decodeFromImageUrl(dataUrl); if (r?.getText()) return mostrarLente({ isbn: isbn13(r.getText()) }, "código de barras"); } catch {}
  const ias = iaActivas();
  if (ias.length) {
    estado(`${IAS[ias[0]].n} está reconociendo el libro…`);
    try { const t = await verConIA(ias[0], `Identifica el libro de esta foto (portada, lomo o contraportada). Devuelve SOLO JSON {"titulo","autor","isbn"(si se ve; si no, ""),"idioma"(nombre en español)}. Si no es un libro devuelve {"titulo":""}.`, dataUrl); const j = sacarJSON(t); if (j?.titulo) return mostrarLente({ texto: `${j.titulo} ${j.autor || ""}`.trim(), isbn: isbnValido(isbn13(j.isbn)) ? isbn13(j.isbn) : "" }, IAS[ias[0]].n); } catch (e) { toast(e.message); }
  }
  try { const texto = await leerTexto(dataUrl, estado); if (texto) return mostrarLente({ texto }, "texto de la portada"); } catch (e) { toast(e.message); }
  $("#lenteEstado").textContent = "No pudimos reconocerlo. Intenta con más luz, de frente y que se vea el título, o escribe el nombre.";
  $("#lenteRes").innerHTML = `<form class="row" id="fLente" style="flex-wrap:nowrap"><input class="inp" id="lenteTxt" placeholder="Título o autor"><button class="btn primary" type="submit">Buscar</button></form>`;
}
async function mostrarLente({ isbn, texto }, fuente) {
  const est = $("#lenteEstado"), res = $("#lenteRes"); if (!res) return;
  if (isbn && isbnValido(isbn)) {
    est.innerHTML = `Lo encontramos por <b>${esc(fuente)}</b>: ISBN ${fmtIsbn(isbn)}`;
    try { const d = await api("isbn/" + isbn); const e = d.club || d.edicion; if (e) { S._isbnEd = d.edicion || null; const L = d.club; res.innerHTML = `<div class="lista"><div class="it">${portada({ titulo: e.titulo, autor: e.autor, portada: e.portada }, "mini")}<div class="stack" style="gap:6px"><b>${esc(e.titulo)}</b><span class="d">${esc(e.autor || "")}${e.editorial ? " · " + esc(e.editorial) : ""}${e.paginas ? ` · ${fmtN(e.paginas)} págs.` : ""}</span><div class="row" style="gap:6px">${L ? `<button class="btn primary sm" data-empezar="${esc(L.id)}">Empezar a leer</button><button class="btn sm" data-despues="${esc(L.id)}">Leer después</button><a class="btn ghost sm" data-nav href="/libro/${esc(L.id)}" data-cerrar>Ver ficha</a>` : `<button class="btn primary sm" data-agregar-isbn="leyendo">Empezar a leer</button><button class="btn sm" data-agregar-isbn="lista">Leer después</button><button class="btn sm" data-agregar-isbn="terminado">Leído</button>`}</div></div></div></div>`; return; } } catch {}
    if (!texto) { res.innerHTML = `<button class="btn primary sm" data-manual-isbn="${isbn}">Agregarlo a mano</button>`; return; }
  }
  est.innerHTML = `Reconocimos por <b>${esc(fuente)}</b>. Ajusta el texto si hace falta:`;
  res.innerHTML = `<form class="row" id="fLente" style="flex-wrap:nowrap"><input class="inp" id="lenteTxt" value="${esc(texto)}"><button class="btn primary" type="submit">Buscar</button></form><span class="muted small">Te llevamos a los resultados con todas las ediciones y portadas.</span>`;
  if (fuente !== "texto de la portada") { cerrar(); ir(`/buscar?q=${encodeURIComponent(texto)}`); }
}

/* ---------- ficha del libro ---------- */
async function vLibro(m, id) {
  m.innerHTML = `${topbar()}<div class="ficha-cab"><div class="cover skeleton"></div><div class="stack"><div class="skeleton" style="height:28px"></div><div class="skeleton" style="height:18px;width:60%"></div></div></div>`;
  const d = await api("libros/" + id); if (!m.isConnected) return; const L = d.libro; S.libros[L.id] = { ...S.libros[L.id], ...L };
  const est = S.estante[id], st = statsLibro(id), comp = S.compras.includes(id);
  const p = est ? Math.min(1, (est.pag || 0) / L.paginas) : 0;
  m.innerHTML = `${topbar()}
  <section class="ficha-cab"><div class="stack" style="gap:8px">${portada(L)}<label class="btn sm" style="cursor:pointer">${IC.camara} ${L.portada ? "Cambiar" : "Agregar"} foto<input type="file" accept="image/*" data-foto-libro="${esc(id)}" hidden></label><button class="btn sm" data-diario="${esc(id)}">Mi diario</button></div><div class="stack" style="gap:10px;min-width:0">
    <div><div class="eyebrow">${esc(L.genero || "Libro")}${L.idioma ? " · " + esc(L.idioma) : ""}</div><h1 style="font-size:clamp(1.5rem,4vw,2.2rem)">${esc(L.titulo)}</h1><span class="muted">${esc(L.autor)}</span></div>
    ${d.estrellas?.n ? `<span><span class="st">${"★".repeat(Math.round(d.estrellas.p))}${"☆".repeat(5 - Math.round(d.estrellas.p))}</span> <span class="muted small">${d.estrellas.p} · ${d.estrellas.n} ${d.estrellas.n === 1 ? "calificación" : "calificaciones"} · ${d.lectores} ${d.lectores === 1 ? "lector" : "lectores"}</span></span>` : `<span class="muted small">${d.lectores} ${d.lectores === 1 ? "lector" : "lectores"} en Lectómetro</span>`}
    <dl>${L.titulo_original && L.titulo_original !== L.titulo ? `<dt>Original</dt><dd>${esc(L.titulo_original)}</dd>` : ""}<dt>Editorial</dt><dd>${esc(L.editorial || "—")}</dd><dt>Edición</dt><dd>${esc(L.edicion || "—")}</dd><dt>Páginas</dt><dd class="num">${fmtN(L.paginas)}</dd><dt>ISBN</dt><dd class="num">${L.isbn ? fmtIsbn(L.isbn) : "—"}</dd></dl>
  </div></section>
  <section class="box ficha-acc">${est ? `<div class="w-av-prog"><div class="w-anillo">${anillo(est.estado === "terminado" ? 1 : p, est.estado === "terminado" ? "var(--good)" : "var(--warm)")}<b class="num">${est.estado === "terminado" ? 100 : Math.round(p * 100)}%</b></div><div class="stack" style="gap:0"><span>${{ leyendo: `Vas en la página <b class="num">${fmtN(est.pag)}</b> de ${fmtN(L.paginas)}`, lista: "En tu lista para leer después", terminado: `Leído${est.fin ? " el " + fecha(est.fin) : ""}` }[est.estado]}</span><span class="muted small">${est.estado === "leyendo" ? (faltaLeer(id) ? `≈ ${fmtDur(faltaLeer(id))} para terminar` : `Faltan ${pl(L.paginas - est.pag, "página", "páginas")}`) : est.estado === "terminado" ? pl(L.paginas, "página", "páginas") : "Empieza cuando quieras"}</span></div></div>` : ""}
    <div class="row" style="gap:8px">${est?.estado === "leyendo" ? `<button class="btn primary lg" data-leer="${esc(id)}">${IC.play} Leer</button><button class="btn" data-registrar="${esc(id)}">Registrar páginas</button>` : est?.estado === "terminado" ? `<button class="btn primary" data-stats="${esc(id)}">Ver estadísticas</button><button class="btn" data-releer="${esc(id)}">Volver a leer</button>` : `<button class="btn primary lg" data-empezar="${esc(id)}">Empezar a leer</button>${est?.estado !== "lista" ? `<button class="btn" data-despues="${esc(id)}">Leer después</button>` : ""}`}<button class="btn" data-comprar="${esc(id)}" aria-pressed="${comp}">${IC.carrito} ${comp ? "En tu carrito" : "Agregar al carrito"}</button><button class="btn" data-compartir-libro="${esc(id)}">${IC.compartir} Compartir</button></div>
    <div class="ficha-mas">${est?.estado === "leyendo" ? `<button class="btn ghost sm" data-pagina="${esc(id)}">Cambiar página</button>` : ""}${est?.estado !== "terminado" ? `<button class="btn ghost sm" data-estado-libro="terminado" data-id="${esc(id)}">Ya lo leí</button>` : `<button class="btn ghost sm" data-fecha-fin="${esc(id)}">Cambiar fecha</button>`}${est ? `<button class="btn ghost sm danger" data-quitar="${esc(id)}">Quitar</button>` : ""}</div></section>
  ${L.sinopsis ? `<section class="sec"><h2>Sinopsis</h2><p style="margin:0;white-space:pre-wrap;max-width:70ch" id="sinopsis" class="${L.sinopsis.length > 600 ? "corta" : ""}">${esc(L.sinopsis.length > 600 ? L.sinopsis.slice(0, 600) + "…" : L.sinopsis)}</p><div class="row" style="gap:6px">${L.sinopsis.length > 600 ? `<button class="btn ghost sm" data-sinopsis>Leer completa</button>` : ""}${enIngles(L.sinopsis) ? `<span class="muted small">Solo está disponible en inglés.</span>${iaActivas().map((k) => `<button class="btn sm" data-traducir="${k}">Traducir con ${iaLogo(k)}</button>`).join("")}<a class="btn ghost sm" href="https://translate.google.com/?sl=auto&tl=es&op=translate&text=${encodeURIComponent(L.sinopsis.slice(0, 1800))}" target="_blank" rel="noopener noreferrer">Google Traductor</a>` : ""}</div></section>` : `<section class="sec"><h2>Sinopsis</h2><p class="muted" style="margin:0">Las bibliotecas no tienen sinopsis de esta edición.</p></section>`}
  ${st.sesiones ? `<section class="sec"><h2>Tu lectura</h2><div class="stats"><div><span>Tiempo</span><b>${fmtDur(st.seg)}</b><span>${pl(st.sesiones, "registro", "registros")}</span></div><div><span>Mejor racha</span><b>${st.mejorRacha}</b><span>${st.mejorRacha === 1 ? "día" : "días seguidos"}</span></div><div><span>Palabras por minuto</span><b>${st.ppm ? fmtN(st.ppm) : "—"}</b><span>promedio</span></div></div><div class="lista">${st.ses.slice().reverse().slice(0, 8).map((s) => `<div class="persona" style="grid-template-columns:1fr auto auto"><div><b class="num" style="font-weight:400">${fecha(s.i)}</b><div class="d">págs. ${fmtN(s.p0)} → ${fmtN(s.p1)}${s.s ? ` · ${fmtDur(s.s)}` : " · registro manual"}</div></div><span class="num small">${pl(pagsDe(s), "pág.", "págs.")}</span><button class="icon-btn mudo" data-borrar-lectura="${esc(s.id)}" aria-label="Borrar registro" title="Borrar registro">${IC.borrar}</button></div>`).join("")}</div></section>` : ""}
  <section class="sec"><h2>Opiniones</h2>
    <div class="composer box" id="compLibro" data-libro="${esc(id)}"><div class="row between"><div class="stars" id="estrellasLibro" data-v="0">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-estrella="${n}" aria-label="${n} de 5">★</button>`).join("")}</div>${selVis("visLibro")}</div><textarea id="txtLibro" maxlength="3000" placeholder="¿Qué te pareció? Tu opinión ayuda a otros a elegir."></textarea><div class="row" style="justify-content:flex-end"><button class="btn primary" data-publicar-libro="${esc(id)}">Publicar</button></div></div>
    <div class="stack" id="postsLibro">${d.posts.length ? d.posts.map(postCard).join("") : `<p class="muted" style="margin:0">Nadie ha opinado todavía. Sé la primera persona.</p>`}</div></section>
  ${d.notas.length ? `<section class="sec"><div class="row between"><h2>Tus notas</h2><span class="chip">Solo tú las ves</span></div>${d.notas.map(notaHTML).join("")}</section>` : ""}
  <section class="sec"><h2>¿Dónde conseguirlo?</h2>${tiendasHTML(L)}${iaActivas().length ? `<div class="row" style="gap:6px">${iaActivas().map((k) => `<button class="btn sm" data-ia-comprar="${esc(id)}" data-ia="${k}">Pregúntale a ${iaLogo(k)}</button>`).join("")}</div><div id="iaCompra"></div>` : ""}</section>
  <section class="sec" id="relLibro"><h2>También te podría gustar</h2><div class="shelf">${[...Array(5)].map(() => `<div class="book"><div class="cover skeleton"></div></div>`).join("")}</div></section>`;
  montarPost($("#postsLibro"));
  api(`relacionados?work=${encodeURIComponent(L.ol_work || "")}&autor=${encodeURIComponent(L.autor)}&genero=${encodeURIComponent(L.genero || "")}`).then((r) => { const el = m.querySelector("#relLibro"); if (!el) return; el.querySelector(".shelf").outerHTML = r.libros.length ? `<div class="shelf">${r.libros.map((x) => x.tipo === "club" ? (x.id === id ? "" : tarjetaLibro(x, `<span class="porque">${esc(x.porque)}</span>`)) : `<div class="book"><button class="tap" data-ediciones="${esc(x.ol_work)}">${portada({ titulo: x.titulo, autor: x.autor, portada: x.portada })}</button><div class="meta"><b>${esc(x.titulo)}</b><span class="muted">${esc(x.autor)}</span></div><span class="porque">${esc(x.porque)}</span></div>`).join("")}</div>` : `<p class="muted">Sin sugerencias.</p>`; }).catch(() => {});
  S._sinopsis = L.sinopsis;
}
const enIngles = (t) => { const w = ` ${String(t).toLowerCase()} `; const en = (w.match(/ (the|and|of|is|with|her|his|to) /g) || []).length, es = (w.match(/ (el|la|de|que|y|los|las|con|su) /g) || []).length; return en > es + 2; };
export const selVis = (id, val) => `<select id="${id}" class="inp" style="width:auto;padding:6px 12px;font-size:.82rem" aria-label="Quién puede verlo">${Object.entries(VIS).map(([k, [n]]) => `<option value="${k}" ${(val || S.yo.privacidad) === k ? "selected" : ""}>${k === "todos" ? "🌎" : k === "amistades" ? "👥" : k === "elegidos" ? "⭐" : "🔒"} ${n}</option>`).join("")}</select>`;
function notaHTML(n) { return `<div class="nota ${n.imp ? "imp" : ""}"><p>${esc(n.t)}</p><button class="btn ghost sm danger" data-borrar-nota="${esc(n.id)}">Borrar</button><span class="m">${n.pag ? `pág. ${fmtN(n.pag)} · ` : ""}${fecha(n.f)}${n.imp ? " · importante" : ""}</span></div>`; }

async function preguntarCompra(id, k) {
  const L = S.libros[id], el = $("#iaCompra"); const pais = { MX: "México", LA: "Latinoamérica", ES: "España", US: "Estados Unidos", EU: "Europa" }[ls.get("lm-pais", "MX")] || "México";
  el.innerHTML = `<p class="muted small"><span class="cargando"></span> ${esc(IAS[k].n)} está buscando dónde comprarlo en ${pais}…</p>`;
  try {
    const t = await preguntarIA(k, `Busca en internet dónde comprar este libro en ${pais}: "${L.titulo}" de ${L.autor}${L.editorial ? `, editorial ${L.editorial}` : ""}${L.isbn ? `, ISBN ${L.isbn}` : ""}. Devuelve SOLO JSON {"tiendas":[{"tienda","precio"(con moneda, o ""),"url"(enlace directo https),"nota"(disponibilidad o formato)}]} con hasta 6 opciones reales que encuentres ahora. No inventes enlaces.`, { web: true });
    const j = sacarJSON(t); const ts = (j?.tiendas || []).filter((x) => /^https:\/\//.test(x.url || "")).slice(0, 6);
    el.innerHTML = ts.length ? `<div class="lista">${ts.map((x) => `<div class="persona" style="grid-template-columns:1fr auto"><div><b>${esc(x.tienda)}</b><div class="d">${esc(x.precio || "")}${x.nota ? " · " + esc(x.nota) : ""}</div></div><a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Ir a la tienda</a></div>`).join("")}</div><span class="muted small">Precios y disponibilidad según ${esc(IAS[k].n)}; confírmalos en la tienda.</span>` : `<p class="muted small">${esc(IAS[k].n)} no encontró tiendas con enlace. Usa las librerías de arriba.</p>`;
  } catch (e) { el.innerHTML = `<p class="muted small">${esc(e.message)}</p>`; }
}

/* ---------- biblioteca y por comprar ---------- */
async function vBiblioteca(m, q) {
  const s = q.get("s") || "leyendo";
  const grupos = { leyendo: ["Leyendo", "leyendo"], despues: ["Leer después", "lista"], leidos: ["Leídos", "terminado"], comprar: ["Mi carrito", null] };
  const cuenta = (e) => Object.values(S.estante).filter((b) => enGrupo(b, e)).length;
  const anioAct = new Date().getFullYear(), esteAnio = Object.values(S.estante).filter((b) => b.fin && new Date(b.fin).getFullYear() === anioAct).length;
  m.innerHTML = `${topbar()}<div class="row between"><div><div class="eyebrow">${esteAnio ? `${pl(esteAnio, "libro leído", "libros leídos")} en ${anioAct}` : "Tu estante"}</div><h1>Mi biblioteca</h1></div><div class="row" style="gap:6px"><button class="btn sm" data-diarios>Mis diarios</button><a class="btn sm" data-nav href="/buscar">${IC.mas} Agregar libro</a></div></div>
  <div class="seg" role="tablist">${Object.entries(grupos).map(([k, [n, e]]) => `<a class="btn ${s === k ? "primary" : ""} sm" data-nav href="/biblioteca?s=${k}" style="border:0">${k === "comprar" ? IC.carrito.replace("<svg", '<svg width="15" height="15"') + " " : ""}${n} <span class="num">${e ? cuenta(e) : S.compras.length}</span></a>`).join("")}</div>
  <div id="bib"></div>`;
  const el = $("#bib");
  if (s === "comprar") {
    const d = await api("compras"); const pend = d.compras.filter((x) => !x.comprado), hechos = d.compras.filter((x) => x.comprado);
    el.innerHTML = `<p class="muted" style="margin:0;max-width:62ch">Guarda aquí los libros que quieres conseguir. No se compran en Lectómetro: te mostramos dónde encontrarlos por ISBN en librerías de tu país y del mundo, o le puedes pedir a tu IA que busque precios.</p>
    <div class="filtros"><span class="muted small">Tu país:</span><select id="selPais">${[["MX", "México"], ["LA", "Latinoamérica"], ["ES", "España"], ["US", "Estados Unidos / Reino Unido"], ["EU", "Europa y Asia"]].map(([k, n]) => `<option value="${k}" ${ls.get("lm-pais", "MX") === k ? "selected" : ""}>${n}</option>`).join("")}</select></div>
    ${pend.length ? pend.map((L) => `<section class="box stack"><div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:14px"><a class="tap" data-nav href="/libro/${esc(L.id)}" style="width:72px;flex:none">${portada(L)}</a><div class="stack grow" style="gap:4px"><b style="font-weight:600">${esc(L.titulo)}</b><span class="muted small">${esc(L.autor)} · ${esc(L.editorial || "")}${L.isbn ? ` · ISBN ${fmtIsbn(L.isbn)}` : ""}</span><div class="row" style="gap:6px;margin-top:4px"><button class="btn sm primary" data-comprado="${esc(L.id)}">Ya lo compré</button><button class="btn ghost sm danger" data-quitar-compra="${esc(L.id)}">Quitar</button>${iaActivas().map((k) => `<button class="btn sm" data-ia-comprar="${esc(L.id)}" data-ia="${k}" data-destino="ia-${esc(L.id)}">Precios con ${iaLogo(k)}</button>`).join("")}</div></div></div><details><summary class="small" style="cursor:pointer">Dónde comprarlo</summary><div style="margin-top:10px">${tiendasHTML(L)}</div></details><div id="ia-${esc(L.id)}"></div></section>`).join("") : `<div class="empty"><span>Tu lista está vacía.</span><span class="small">En cualquier libro toca «Por comprar».</span><a class="btn sm" data-nav href="/buscar">Buscar libros</a></div>`}
    ${hechos.length ? `<section class="sec"><h2>Comprados</h2><div class="shelf">${hechos.map((L) => tarjetaLibro(L, `<button class="btn ghost sm danger" data-quitar-compra="${esc(L.id)}">Quitar</button>`)).join("")}</div></section>` : ""}`;
    return;
  }
  const est = (grupos[s] || grupos.leyendo)[1], n = cuenta(est);
  if (biblio.ord === (est === "leyendo" ? "paginas" : "avance") || n <= 3) biblio.ord = "recientes";
  if (n <= 3 || biblio.est !== est) biblio.q = ""; biblio.est = est;
  el.innerHTML = `${n > 3 ? `<div class="bib-filtros"><label class="busca">${IC.buscar}<input id="bibQ" type="search" value="${esc(biblio.q)}" placeholder="Buscar en ${{ leyendo: "lo que lees", lista: "tu lista", terminado: "tus leídos" }[est]}" aria-label="Buscar en tu biblioteca"></label><div class="filtros"><select id="bibOrd" aria-label="Ordenar">${[["recientes", "Más recientes"], ["titulo", "Título A–Z"], ["autor", "Autor A–Z"], est === "leyendo" ? ["avance", "Más avanzados"] : ["paginas", "Más cortos"]].map(([k, t]) => `<option value="${k}" ${biblio.ord === k ? "selected" : ""}>${t}</option>`).join("")}</select></div></div>` : ""}<div id="bibLista" data-est="${est}"></div>`;
  pintarBiblio();
}
const biblio = { q: "", ord: "recientes" };
const enGrupo = (b, e) => (e === "terminado" ? leido(b) : b.estado === e); // uno que relees está en «Leyendo» y sigue en «Leídos»
function pintarBiblio() {
  const el = $("#bibLista"); if (!el) return; const est = el.dataset.est, q = norm(biblio.q);
  const L = (id) => S.libros[id], txt = (a, b) => String(a || "").localeCompare(String(b || ""), "es", { sensitivity: "base" });
  const ult = {}; S.lecturas.forEach((x) => (ult[x.l] = Math.max(ult[x.l] || 0, x.i)));
  const cuando = ([i, x]) => (est === "terminado" && x.fin) || Math.max(x.ini || 0, ult[i] || 0), rec = (a, b) => cuando(b) - cuando(a);
  const orden = { titulo: ([a], [b]) => txt(L(a).titulo, L(b).titulo), autor: ([a], [b]) => txt(L(a).autor, L(b).autor) || txt(L(a).titulo, L(b).titulo), paginas: ([a], [b]) => L(a).paginas - L(b).paginas, avance: ([a, x], [b, y]) => y.pag / L(b).paginas - x.pag / L(a).paginas }[biblio.ord] || rec;
  const todos = Object.entries(S.estante).filter(([id, b]) => enGrupo(b, est) && S.libros[id]);
  const lst = todos.filter(([id]) => !q || norm(`${L(id).titulo} ${L(id).autor} ${L(id).genero || ""} ${L(id).titulo_original || ""}`).includes(q)).sort(orden);
  if (!todos.length) { el.innerHTML = `<div class="empty"><span>${{ leyendo: "No estás leyendo nada ahora.", lista: "Aún no guardas libros para después.", terminado: "Todavía no marcas libros como leídos." }[est]}</span><a class="btn sm" data-nav href="/buscar">Buscar libros</a></div>`; return; }
  if (!lst.length) { el.innerHTML = `<p class="muted" style="margin:0">Ningún libro coincide con «${esc(biblio.q)}».</p>`; return; }
  if (est === "leyendo") { el.innerHTML = `<div class="lee-grid">${lst.map(([id]) => tarjetaLeyendo(id)).join("")}</div>`; return; }
  const tarjeta = ([id, b]) => tarjetaLibro(L(id), est === "lista" ? `<div class="row" style="gap:4px"><button class="btn primary sm" data-empezar="${esc(id)}">Empezar</button><button class="icon-btn mudo" data-quitar="${esc(id)}" aria-label="Quitar ${esc(L(id).titulo)}" title="Quitar">${IC.borrar}</button></div>` : `<div class="row" style="gap:6px"><span class="muted small">${b.fin ? new Date(b.fin).toLocaleDateString("es-MX", { day: "numeric", month: "short" }) : ""}</span><button class="btn ghost sm" data-stats="${esc(id)}">Estadísticas</button></div>`);
  if (est === "terminado" && biblio.ord === "recientes") {
    const g = {}; lst.forEach((x) => { const a = x[1].fin ? new Date(x[1].fin).getFullYear() : "Sin fecha"; (g[a] = g[a] || []).push(x); });
    el.innerHTML = Object.keys(g).sort((a, b) => (Number(b) || 0) - (Number(a) || 0)).map((a) => `<section class="sec"><div class="row between"><h2>${a}</h2><span class="muted small">${pl(g[a].length, "libro", "libros")} · ${pl(g[a].reduce((t, [id]) => t + L(id).paginas, 0), "página", "páginas")}</span></div><div class="libgrid">${g[a].map(tarjeta).join("")}</div></section>`).join("");
  } else el.innerHTML = `<div class="libgrid">${lst.map(tarjeta).join("")}</div>`;
}

/* ---------- lectura ---------- */
let leerMin = 0; // minutos del temporizador elegidos en «Leer»; 0 = sin límite
async function vLeer(m, q) {
  preparar();
  if (q.get("min")) { leerMin = Math.max(0, Math.min(240, Math.round(Number(q.get("min")) || 0))); history.replaceState(null, "", "/leer"); }
  const leyendo = Object.entries(S.estante).filter(([id, b]) => b.estado === "leyendo" && S.libros[id]);
  const sel = S.estante[q.get("l")]?.estado === "leyendo" && S.libros[q.get("l")] ? q.get("l") : libroActual();
  const a = S.activa && S.libros[S.activa.l] ? S.activa : null;
  const ses = S.lecturas.slice().sort((x, y) => y.i - x.i).slice(0, 10), otros = leyendo.filter(([id]) => id !== sel), fijos = [...new Set([0, 10, 20, 30, 45, 60, leerMin])].sort((x, y) => x - y);
  const L = S.libros[sel], e = S.estante[sel], p = L && e ? Math.min(1, (e.pag || 0) / L.paginas) : 0;
  m.innerHTML = `${topbar()}<div><div class="eyebrow">Modo lectura</div><h1>${a ? "Estás leyendo" : "¿Listo para leer?"}</h1></div>
  ${a ? `<section class="leer-sel"><a class="tap" data-nav href="/libro/${esc(a.l)}">${portada(S.libros[a.l])}</a><div class="stack"><h2>${esc(S.libros[a.l].titulo)}</h2><div class="clock ${a.corriendo ? "" : "paused"}" data-clock>${fmtClock(transcurrido(a))}</div><div class="row"><button class="btn primary lg" data-foco>Abrir pantalla de lectura</button></div></div></section>`
  : L ? `<section class="leer-sel"><a class="tap" data-nav href="/libro/${esc(sel)}" aria-label="${esc(L.titulo)}">${portada(L)}</a><div class="stack" style="gap:16px"><div><h2>${esc(L.titulo)}</h2><span class="muted">${esc(L.autor)}</span></div>
    <div class="w-av-prog"><div class="w-anillo">${anillo(p, "var(--warm)")}<b class="num">${Math.round(p * 100)}%</b></div><div class="stack" style="gap:0"><span>Empiezas en la página <b class="num">${fmtN(e?.pag || 0)}</b></span><button class="btn ghost sm" style="justify-self:start;padding:0" data-pagina="${esc(sel)}">Cambiar página</button></div></div>
    <div class="stack" style="gap:8px"><span class="small" id="tLeer">¿Cuánto tiempo?</span><div class="w-chips" role="group" aria-labelledby="tLeer">${fijos.map((n) => `<button type="button" data-leer-min="${n}" aria-pressed="${n === leerMin}">${n ? n + " min" : "Sin límite"}</button>`).join("")}<button type="button" data-tempo-abrir="${esc(sel)}">Otro</button></div></div>
    <div class="row" style="gap:8px"><button class="btn primary lg" data-iniciar="${esc(sel)}" ${leerMin ? `data-tempo-ir="${leerMin}"` : ""}>${IC.play} ${leerMin ? `Leer ${leerMin} min` : "Empezar a leer"}</button><button class="btn" data-registrar="${esc(sel)}">Ya leí: registrar</button></div></div></section>`
  : `<div class="empty"><span>Primero elige un libro.</span><div class="row" style="justify-content:center"><a class="btn primary sm" data-nav href="/buscar">Buscar</a><button class="btn sm" data-isbn>Por ISBN</button></div></div>`}
  ${!a && otros.length ? `<section class="sec"><h2>O sigue con otro</h2><div class="shelf">${otros.map(([id, b]) => `<div class="book"><button class="tap" data-elegir="${esc(id)}" aria-label="Elegir ${esc(S.libros[id].titulo)}">${portada(S.libros[id])}</button><div class="meta"><b>${esc(S.libros[id].titulo)}</b><span class="muted num">pág. ${fmtN(b.pag)} de ${fmtN(S.libros[id].paginas)}</span></div></div>`).join("")}</div></section>` : ""}
  ${ses.length ? `<section class="sec"><h2>Tus últimos registros</h2><div class="lista">${ses.map((x) => `<div class="persona" style="grid-template-columns:auto 1fr auto auto">${portada(S.libros[x.l] || { titulo: "Libro", autor: "" }, "mini xs")}<div><b style="font-weight:500">${esc(S.libros[x.l]?.titulo || "Libro que quitaste")}</b><div class="d">${fecha(x.i)} · ${x.s ? fmtDur(x.s) : "sin cronómetro"}</div></div><span class="num small">${pl(pagsDe(x), "pág.", "págs.")}</span><button class="icon-btn mudo" data-borrar-lectura="${esc(x.id)}" aria-label="Borrar registro" title="Borrar registro">${IC.borrar}</button></div>`).join("")}</div></section>` : ""}`;
}
/* Si el servidor dice que no, la sesión cambió en otro aparato o con el widget: se trae como está y se muestra, para no quedarse sin salida */
async function sesion(que, body) {
  try { return await api("activa/" + que, { method: "POST", body }); }
  catch (e) { if (e.status === 400) { await cargarYo().catch(() => {}); if (!S.activa) { S.focoAbierto = false; soltarWake(); pararSonido(); } render(); } throw e; }
}
let empezando = false; // con red lenta, un segundo toque no empieza dos veces
async function iniciar(id) {
  if (empezando) return; empezando = true;
  try { S.activa = (await sesion("iniciar", { book_id: id })).activa; avisarNativa(); if (S.estante[id]) S.estante[id].estado = "leyendo"; vibrar(20); libro({ portada: S.libros[id]?.portada, titulo: S.libros[id]?.titulo }); }
  catch (e) { if (!S.activa) return toast(e.message); toast("Ya tenías una sesión en curso: es esta."); }
  finally { empezando = false; }
  S.focoAbierto = true; pedirWake(); render();
}
let wake = null;
async function pedirWake() { try { wake = await navigator.wakeLock?.request("screen"); } catch {} }
function soltarWake() { try { wake?.release(); } catch {} wake = null; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S.focoAbierto && S.activa) pedirWake(); });
let notasFoco = { id: null, lista: [] };
function capFoco() {
  if (!S.activa?.corriendo) return "en pausa"; const d = diaSesion(), n = minDe(d), meta = metaEn(d);
  if (progresoTempo() !== null && figuraDe(figuraEn(d)).F.k === "anillo") return "sigue tu temporizador";
  return n >= meta ? "meta cumplida" : `${n} de ${meta} min${d === dayKey(Date.now()) ? " hoy" : ` ${deDia(d)}`}`;
}
async function renderFoco() {
  const a = S.activa, volver = recordarFoco(); let el = $("#foco");
  if (!S.focoAbierto || !a || !S.libros[a.l]) { if (el) { el.remove(); volver(); } return; }
  const L = S.libros[a.l], t = transcurrido(a), C = 2 * Math.PI * 48, nv = nivelActual(), pt = progresoTempo();
  if (notasFoco.id !== a.l) { notasFoco = { id: a.l, lista: [] }; api("notas?book=" + a.l).then((d) => { notasFoco.lista = d.notas; renderFoco(); }).catch(() => {}); }
  const sonido = ls.get("lm-sonido", "");
  const firma = JSON.stringify([a.l, a.corriendo, a.p0, sonido, notasFoco.lista.map((n) => n.id)]);
  if (el && el.dataset.firma === firma) return;
  const borr = $("#notaTxt")?.value || "", bp = $("#notaPag")?.value || "", bi = $("#notaImp")?.checked || false;
  const html = `<div class="focus-in"><div class="focus-l ${a.corriendo ? "" : "paused"}"><div class="eyebrow">Leyendo</div><h2 style="font-size:1.5rem">${esc(L.titulo)}</h2><span class="muted small">${esc(L.autor)} · desde la página ${fmtN(a.p0)}</span>
  <div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="var(--line)" stroke-width="2.4"/><circle data-arc cx="50" cy="50" r="48" fill="none" stroke="var(--warm)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - (pt ?? avanceDe(diaSesion())))}" transform="rotate(-90 50 50)"/></svg><div class="stack" style="gap:6px;justify-items:center">${figuraLectura()}<div class="clock" data-clock>${fmtClock(t)}</div><span class="muted small" data-foco-cap>${capFoco()}</span></div></div>
  <div class="small tempo-foco" data-tempo-foco ${tempoFoco() ? "" : "hidden"}>${tempoFoco()}</div>
  <div class="foco-acc"><button class="btn lg" data-pausa>${a.corriendo ? "Pausar" : "Seguir"}</button><button class="btn primary lg" data-terminar>Terminar</button></div>
  <div class="row" style="justify-content:center;gap:6px"><button class="btn sm" data-tempo-abrir="${esc(a.l)}">${IC.tiempo} Temporizador</button>${SONIDOS.filter((x) => nv >= x.nivel).map((x) => `<button class="btn sm ${sonido === x.k ? "warm" : ""}" data-sonido="${x.k}" aria-pressed="${sonido === x.k}">${x.n}</button>`).join("")}</div>
  ${nv < SONIDOS[0].nivel ? `<span class="muted small">Los sonidos de ambiente se desbloquean en ${NIVELES[SONIDOS[0].nivel].n}.</span>` : ""}
  <div class="row" style="justify-content:center"><button class="btn ghost sm" data-cerrar-foco>Salir sin detener</button><button class="btn ghost sm danger" data-descartar>Descartar</button></div></div>
  <div class="focus-r"><div class="row between"><h2>Notas</h2><span class="chip">Solo tú las ves</span></div>
  <form class="stack" id="fNota" style="gap:8px"><textarea id="notaTxt" maxlength="2000" placeholder="Una idea, una cita, una palabra que buscar…">${esc(borr)}</textarea><div class="row between"><div class="row" style="gap:12px"><label class="check">pág. <input id="notaPag" type="number" min="0" max="${L.paginas}" class="inp" style="width:84px;padding:4px 10px" value="${esc(bp)}"></label><label class="check"><input id="notaImp" type="checkbox" ${bi ? "checked" : ""}> Importante</label></div><button class="btn primary sm" type="submit">Guardar nota</button></div></form>
  ${notasFoco.lista.length ? notasFoco.lista.map(notaHTML).join("") : `<p class="muted small" style="margin:0">Aún no hay notas para este libro.</p>`}</div></div>`;
  const nueva = !el;
  if (!el) { el = document.createElement("div"); el.id = "foco"; el.className = "focus"; el.tabIndex = -1; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Pantalla de lectura"); document.body.appendChild(el); }
  el.dataset.firma = firma; el.innerHTML = html; animarHoy();
  // Al abrir, el foco entra a la lectura; al pausar o guardar una nota se queda en el mismo botón
  if (!nueva) volver(); else if (!$("#capa .modal, .fiesta")) el.focus({ preventScroll: true });
}
setInterval(() => { const a = S.activa; if (!a) return; const t = transcurrido(a); $$("[data-clock]").forEach((e) => (e.textContent = fmtClock(t))); const arc = $("[data-arc]"); if (arc) { const C = 2 * Math.PI * 48; arc.setAttribute("stroke-dashoffset", C * (1 - (progresoTempo() ?? avanceDe(diaSesion())))); } const cp = $("[data-foco-cap]"); if (cp) cp.textContent = capFoco(); const paso = tickHoy(), m = $("#misiones"); if (paso === "meta") repintarHoy(); else if (paso && m) m.outerHTML = seccionMisiones(); }, 1000);
/* La meta se cumplió con el cronómetro corriendo: la semana, la racha y las misiones también lo muestran */
function repintarHoy() { const h = $(".hero"), m = $("#misiones"), volver = recordarFoco(); if (h) { h.outerHTML = heroHoy(); animarHoy(); } if (m) m.outerHTML = seccionMisiones(); marco(); volver(); }
let finT = 0, finS = 0; // minutos que muestra la ventana al abrirse y sus segundos exactos
function modalTerminar() {
  const a = S.activa, L = S.libros[a.l]; finS = transcurrido(a); finT = Math.max(1, Math.floor(finS / 60));
  modal(`<div class="row between"><div><div class="eyebrow">Fin de la sesión</div><h2>¿En qué página te quedaste?</h2><span class="muted small">${esc(L.titulo)} · empezaste en la ${fmtN(a.p0)}</span></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <form class="stack" id="fFin"><input class="inp fin-pag" id="finPag" type="number" min="${a.p0}" max="${L.paginas}" value="${a.p0}" inputmode="numeric" aria-label="Página en la que te quedaste">
  <div class="w-chips" style="justify-content:center">${[1, 5, 10, 20].map((n) => `<button type="button" data-fin-mas="${n}">+${n}</button>`).join("")}<button type="button" data-fin-todo>Terminé el libro</button></div>
  <label class="fin-min"><span>Tiempo de lectura</span><input class="inp" id="finMin" type="number" min="1" max="${finT}" value="${finT}" inputmode="numeric" ${finT < 2 ? "disabled" : ""}><span class="muted">min</span></label>
  ${finT >= 120 ? `<p class="notice">Llevas ${fmtDur(finT * 60)}. Si dejaste el cronómetro encendido, baja los minutos a lo que sí leíste.</p>` : ""}
  <p class="fin-prev" id="finPrev"></p><button type="submit" hidden></button></form>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-cerrar>Seguir leyendo</button><button class="btn primary" data-confirmar-fin>Guardar sesión</button></div>`);
  previaFin();
}
function previaFin() {
  const el = $("#finPrev"), a = S.activa; if (!el || !a) return; const L = S.libros[a.l], pg = Math.round(Number($("#finPag").value));
  if (!(pg >= a.p0 && pg <= L.paginas)) { el.textContent = pidePag(a, L); return; }
  const p1 = pg, n = p1 - a.p0, min = Math.min(finT, Math.round(Number($("#finMin").value))); if (!(min >= 1)) { el.textContent = pideMin(); return; }
  el.innerHTML = `${n ? `Leíste <b>${pl(n, "página", "páginas")}</b>` : "Sin páginas nuevas"} · vas en el <b>${Math.round((p1 / L.paginas) * 100)}%</b> · <b>+${fmtN(min + n + (p1 >= L.paginas && !leido(S.estante[a.l]) ? 100 : 0))} XP</b>`;
}
const pideMin = () => `Escribe cuántos minutos leíste, de 1 a ${finT}.`, pidePag = (a, L) => `Escribe una página de la ${fmtN(a.p0)} a la ${fmtN(L.paginas)}.`;
const nuevoId = () => (Date.now().toString(36) + Math.random().toString(36).slice(2) + "0000").slice(0, 18); // la lectura lleva su nombre desde aquí: si se envía dos veces, se guarda una
/* Ya se guardó. Si la red se corta antes de traer tus datos, se suma aquí mismo: si pareciera que falló, lo guardarías dos veces */
async function traerGuardada(x, fin) {
  try { await cargarYo(); }
  catch (e) { if (e.status === 401) throw e; const b = S.estante[x.l]; S.lecturas = [...S.lecturas, x].sort((p, q) => p.i - q.i); if (b) Object.assign(b, { pag: Math.max(b.pag || 0, x.p1) }, fin ? { estado: "terminado", fin: x.i } : {}); }
}
async function confirmarFin() {
  const bt = $("[data-confirmar-fin]"), w = $("#capa .modal"); if (bt?.disabled) return; if (!S.activa) { cerrar(); return render(); }
  const a = S.activa, dia = diaSesion(), xpA = xpDe(), nvA = nivelDe(xpA).i, metaA = minutosDe(dia, false) >= metaEn(dia), rA = rachaMeta(false).actual;
  const pag = Math.round(Number($("#finPag").value)), min = Math.round(Number($("#finMin").value));
  if (!(pag >= a.p0 && pag <= S.libros[a.l].paginas)) return toast(pidePag(a, S.libros[a.l])); if (!(min >= 1)) return toast(pideMin());
  if (bt) bt.disabled = true;
  try {
    const id = (w._id ||= nuevoId()), r = await sesion("terminar", { id, i: a.i, pag, min: min < finT ? min : finS / 60 }); // sin tocar los minutos, se guardan los que marcaba al abrir la ventana, aunque se quede abierta
    S.activa = null; S.focoAbierto = false; soltarWake(); pararSonido(); await traerGuardada({ id, l: a.l, i: a.i, s: r.s, p0: a.p0, p1: r.p1 }, r.fin); cerrar();
    celebrar(a.l, r.s, r.p1 - a.p0, r.fin, xpA, nvA, metaA, rA, a.p0, dia);
    render();
  } catch (e) { if (!S.activa) cerrar(); toast(e.message); if (bt) { bt.disabled = false; recuperarFoco(); } }
}
function celebrar(id, s, p, fin, xpA, nvA, metaA, rA, p0, dia) {
  const L = S.libros[id], xp = xpDe(), nv = nivelDe(xp), subio = nv.i > nvA, cumplio = !metaA && minutosDe(dia, false) >= metaEn(dia), r = rachaMeta(false);
  const hito = !fin && [75, 50, 25].find((h) => ((p0 + p) / L.paginas) * 100 >= h && (p0 / L.paginas) * 100 < h);
  if (fin) return celebrarLibro(id).then(() => modalStats(id, true, subio ? nv : null, xp - xpA));
  if (cumplio || (r.actual > rA && r.actual % 7 === 0)) {
    const sube = r.actual > rA, racha7 = sube && r.actual % 7 === 0, v = figuraEn(dia), { F, T } = figuraDe(v);
    celebracion(racha7 ? { emoji: "🔥", numero: r.actual, titulo: `días seguidos <b>cumpliendo tu meta</b>`, texto: `Tu racha está que arde. ${r.hoyCumplido ? "Mañana" : "Hoy"} vas por uno más.` } : { emoji: dibujo(v, 0.2), titulo: `Cumpliste tu <b>meta ${deDia(dia)}</b>`, texto: `${F.listo(T[0])} ${pl(minDe(dia), "minuto", "minutos")} de lectura. ${!sube ? "" : r.actual > 1 ? `Llevas ${r.actual} días seguidos.` : r.hoyCumplido ? "Hoy empieza tu racha." : ""}` });
    const fig = $(".fiesta .fig"); if (fig) llenar(fig, 1);
  } else confeti(subio || hito ? 1.2 : 0.6);
  const ppm = p > 0 && s > 30 ? (p * ppag(id)) / (s / 60) : 0;
  modal(`${subio ? `<div class="nivel-up"><div class="eyebrow">Nuevo nivel</div>${portadaNivel(nv.i, "g")}<h2>¡Ahora eres ${nv.cur.n}!</h2><span class="muted small">Desbloqueaste: ${esc(desbloqueos()[nv.i].join(", "))}</span></div>` : `<div class="eyebrow" style="text-align:center">${s ? "Sesión guardada" : "Lectura registrada"}</div>`}
  <div class="xp-pop">+<span data-count="${xp - xpA}">0</span> XP</div>
  <h2 style="text-align:center">${s ? fmtDur(s) + " · " : ""}${fmtN(p)} ${p === 1 ? "página" : "páginas"}</h2>
  ${r.actual > rA ? `<p class="notice">${FLAMA} ${r.actual === 1 ? "¡Empieza tu racha!" : `¡Tu racha sube a ${r.actual} días!`}</p>` : ""}${hito ? `<p class="notice">Pasaste el ${hito}% de ${esc(L.titulo)}. ${hito === 75 ? "Ya casi." : hito === 50 ? "Vas a la mitad." : "Buen arranque."}</p>` : ""}${cumplio ? `<p class="notice">Cumpliste tu meta ${deDia(dia)}.</p>` : ""}
  <div class="stats" style="grid-template-columns:1fr 1fr">${ppm ? `<div><span>Palabras por minuto</span><b>${fmtN(ppm)}</b></div>` : `<div><span>Minutos ${deDia(dia)}</span><b>${minDe(dia)} de ${metaEn(dia)}</b></div>`}<div><span>Avance del libro</span><b>${Math.round(((p0 + p) / L.paginas) * 100)}%</b></div></div>
  <div class="bar accent"><i style="width:${Math.round(nv.pct * 100)}%"></i></div><span class="muted small">${nv.next ? `${fmtN(nv.falta)} XP para ${nv.next.n}` : "Nivel máximo"}</span>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-compartir-libro="${esc(id)}">${IC.compartir} Compartir avance</button><button class="btn primary" data-cerrar>Listo</button></div>`);
  $$("#capa [data-count]").forEach(contar);
}
function celebrarLibro(id) {
  const n = Object.values(S.estante).filter(leido).length, L = S.libros[id]; libro({ portada: L?.portada, titulo: L?.titulo, cerrar: true });
  return celebracion({ emoji: n === 1 ? "🏆" : n % 10 === 0 ? "👑" : "📚", numero: n, titulo: `Acabaste tu <b>${ordinal(n)}</b>`, texto: `«${esc(L?.titulo || "")}»${L?.autor ? ` de ${esc(L.autor)}` : ""}. ${cumplioAnual(id) ? "¡Y con él cumpliste tu meta del año!" : n === 1 ? "El primero de muchos." : n % 5 === 0 ? `¡${n} libros! Eso ya es una biblioteca.` : "Sigue así."}` });
}
function modalStats(id, recien, subio, ganada) {
  const st = statsLibro(id), L = S.libros[id]; if (!L) return;
  const dur = st.primero && st.ultimo ? Math.max(1, Math.round((st.ultimo - st.primero) / 864e5)) : 0;
  modal(`<div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div style="width:70px;flex:none">${portada(L)}</div><div><div class="eyebrow">${recien ? "¡Terminaste el libro!" : "Estadísticas del libro"}</div><h2>${esc(L.titulo)}</h2><span class="muted small">${esc(L.autor)}</span></div></div>
  ${subio ? `<div class="nivel-up">${portadaNivel(subio.i, "g")}<h2>¡Ahora eres ${subio.cur.n}!</h2></div>` : ""}${recien && ganada > 0 ? `<div class="xp-pop">+<span data-count="${ganada}">0</span> XP</div>` : ""}
  <div class="stats" style="grid-template-columns:1fr 1fr"><div><span>Tiempo de lectura</span><b>${fmtDur(st.seg)}</b><span>${pl(st.sesiones, "registro", "registros")}</span></div><div><span>Mejor racha</span><b>${st.mejorRacha}</b><span>días seguidos con este libro</span></div><div><span>Palabras por minuto</span><b>${st.ppm ? fmtN(st.ppm) : "—"}</b><span>promedio</span></div><div><span>Páginas por hora</span><b>${st.pph ? fmtN(st.pph) : "—"}</b><span>con cronómetro</span></div><div><span>Sesión más larga</span><b>${fmtDur(st.larga)}</b></div><div><span>De principio a fin</span><b>${dur}</b><span>días · ${st.diasLeidos} con lectura</span></div></div>
  <div class="row" style="justify-content:flex-end">${recien ? `<a class="btn" data-nav href="/libro/${esc(id)}" data-cerrar>Escribir opinión</a>` : ""}<button class="btn" data-compartir-libro="${esc(id)}">${IC.compartir} Compartir</button><button class="btn primary" data-cerrar>Cerrar</button></div>`);
  $$("#capa [data-count]").forEach(contar);
}
function modalRegistrar(id) {
  const leyendo = Object.entries(S.estante).filter(([, b]) => b.estado === "leyendo").map(([i]) => i);
  const sel = id || leyendo[0]; if (!sel) return toast("Primero agrega un libro que estés leyendo.");
  const pag = S.estante[sel]?.pag || 0;
  modal(`<div class="eyebrow">Sin cronómetro</div><h2>Registrar lo que leíste</h2>
  <form class="form" id="fReg"><label class="full">Libro<select id="regLibro">${leyendo.map((i) => `<option value="${esc(i)}" ${i === sel ? "selected" : ""}>${esc(S.libros[i].titulo)}</option>`).join("")}</select></label>
  <label>Día<input id="regFecha" type="date" value="${dayKey(Date.now())}" max="${dayKey(Date.now())}"></label><label>Minutos (opcional)<input id="regMin" type="number" min="0" max="1440" placeholder="ej. 25"></label>
  <label>Páginas que leíste<input id="regPags" type="number" min="1" placeholder="ej. 30" inputmode="numeric"></label><label>o llegué a la página<input id="regHasta" type="number" min="${pag + 1}" placeholder="ej. ${pag + 30}" inputmode="numeric"></label>
  <span class="muted small full">Vas en la página <span id="regVas">${fmtN(pag)}</span>. Si no pones minutos, para tu meta estimamos el tiempo a 230 palabras por minuto.</span><button type="submit" hidden></button></form>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-cerrar>Cancelar</button><button class="btn primary" data-guardar-reg>Guardar</button></div>`);
}
async function guardarRegistro() {
  const bt = $("[data-guardar-reg]"), w = $("#capa .modal"), min = Math.max(0, Math.min(1440, Number($("#regMin")?.value) || 0)); if (bt?.disabled) return;
  const id = $("#regLibro").value, pags = Number($("#regPags").value), hasta = Number($("#regHasta").value), f = $("#regFecha").value;
  if (!pags && !hasta) return toast("Escribe cuántas páginas leíste o hasta qué página llegaste.");
  const [y, mo, d] = f.split("-").map(Number); const fechaMs = f === dayKey(Date.now()) ? Date.now() : new Date(y, mo - 1, d, 20, 0).getTime();
  const p0 = S.estante[id]?.pag || 0, L = S.libros[id]; if (hasta > 0 && hasta <= p0) return toast(`Vas en la página ${fmtN(p0)}: escribe una mayor.`); if ((hasta || p0 + pags) > L.paginas) return toast(`${L.titulo} tiene ${pl(L.paginas, "página", "páginas")} y vas en la ${fmtN(p0)}. Revisa el número.`);
  const xpA = xpDe(), nvA = nivelDe(xpA).i, metaA = minutosDe(f, false) >= metaEn(f), rA = rachaMeta(false).actual;
  if (bt) bt.disabled = true;
  try {
    const s = Math.round(min * 60), nid = (w._id ||= nuevoId()), r = await api("lecturas", { method: "POST", body: { id: nid, book_id: id, paginas: pags || undefined, hasta: hasta || undefined, minutos: min, fecha: fechaMs } });
    await traerGuardada({ id: nid, l: id, i: fechaMs, s, p0, p1: r.pag }, r.fin); cerrar(); celebrar(id, s, r.pag - p0, r.fin, xpA, nvA, metaA, rA, p0, f); render();
  } catch (e) { toast(e.message); if (bt) { bt.disabled = false; recuperarFoco(); } }
}
function paginaActual(id, nuevo) {
  const L = S.libros[id], pag = S.estante[id]?.pag || 0, primera = nuevo && !S.lecturas.length; // la primera vez, de aquí se pasa a «Leer»: en la búsqueda no se veía cómo seguir
  modal(`<div class="eyebrow">${nuevo ? "Listo para empezar" : "Página actual"}</div><h2>${nuevo ? "¿En qué página empiezas?" : "¿En qué página vas?"}</h2><span class="muted">${esc(L.titulo)} · ${fmtN(L.paginas)} páginas</span>
  <form class="form" id="fPagina"><label class="full">Página<input id="pagIn" type="number" min="0" max="${L.paginas}" value="${pag}" inputmode="numeric"></label><span class="muted small full">Si empiezas desde el principio, deja 0. Las páginas que ya leíste antes no cuentan como lectura de hoy.</span></form>
  <div class="row" style="justify-content:flex-end"><button class="btn" ${primera ? `data-leer="${esc(id)}"` : "data-cerrar"}>${nuevo ? "Empezar en 0" : "Cancelar"}</button><button class="btn primary" data-guardar-pag="${esc(id)}" ${primera ? "data-primera" : ""}>Guardar</button></div>`);
}

function modalFechaFin(id) {
  const L = S.libros[id], f = S.estante[id]?.fin; if (!L) return;
  modal(`<div class="row between"><div><div class="eyebrow">Libro leído</div><h2>¿Cuándo lo terminaste?</h2><span class="muted small">${esc(L.titulo)}</span></div><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <form class="form" id="fFechaFin"><label class="full">Fecha<input id="finFecha" type="date" value="${f ? dayKey(f) : ""}" max="${dayKey(Date.now())}"></label><span class="muted small full">Cuenta para la meta del año en que lo terminaste. Sin fecha, no cuenta para ninguna.</span></form>
  <div class="row modal-pie"><button class="btn" data-sin-fecha="${esc(id)}">No me acuerdo</button><button class="btn primary" data-guardar-fecha="${esc(id)}">Guardar</button></div>`);
}
async function guardarFechaFin(b, id, fin) { b.disabled = true; await api("estante/fin", { method: "POST", body: { book_id: id, fin } }); await cargarYo(); cerrar(); toast(fin ? "Fecha guardada." : "Guardado sin fecha."); return render(); }

/* ---------- eventos globales ---------- */
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button,[data-instalar]"); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if ("isbn" in d) return modalIsbn();
    if (d.diario) { const x = await import("./diario.js"); return await x.abrirDiario(d.diario); }
    if ("diarios" in d) { const x = await import("./diario.js"); return await x.verDiarios(); }
    if ("lente" in d) return modalFoto();
    if ("manual" in d) { busq.q && !$("#capa .modal") ? modalManual({ titulo: busq.q }) : modalManual(); return; }
    if (d.manualIsbn) return modalManual({ isbn: d.manualIsbn });
    if ("escanear" in d) return escanear();
    if (d.ediciones) return modalEdiciones(d.ediciones);
    if (d.explorarAdd) { const w = explorar.obras.find((x) => x.ol_work === d.explorarAdd) || S.obras[d.explorarAdd]; if (!w) return; const e1 = w.edicion || {}; if (!(e1.paginas || w.paginas)) return modalEdiciones(w.ol_work, d.estado); b.disabled = true; await agregarLibro({ ...e1, titulo: e1.titulo || w.titulo, autor: w.autor, paginas: e1.paginas || w.paginas, genero: w.genero, tituloOriginal: w.tituloOriginal, portada: e1.portada || w.portada, fuente: "openlibrary" }, d.estado); b.textContent = "✓"; return; }
    if (d.agregarObra) { const w = busq.res?.mundo.find((x) => x.ol_work === d.agregarObra); if (!w) return; const e1 = w.edicion || {}; if (!(e1.paginas || w.paginas) || !e1.titulo) return modalEdiciones(w.ol_work, d.estado); b.disabled = true; const L = await agregarLibro({ ...e1, titulo: e1.titulo || w.titulo, autor: w.autor, paginas: e1.paginas || w.paginas, genero: w.genero || busq.genero, tituloOriginal: w.tituloOriginal, portada: e1.portada || w.portada, fuente: "openlibrary" }, d.estado); if (d.estado !== "leyendo") pintarResultados(); return; }
    if (d.agregarG) { const g = busq.res?.google[Number(d.agregarG)]; if (!g) return; if (!g.paginas) return modalManual(g); b.disabled = true; await agregarLibro({ ...g, fuente: "google" }, d.estado); if (d.estado !== "leyendo") pintarResultados(); return; }
    if (d.agregarIa) { const g = busq.ia?.libros[Number(d.agregarIa)]; if (!g) return; if (d.editarIa || !g.paginas) return modalManual(g); await agregarLibro({ ...g, fuente: busq.ia.k }, d.estado); if (d.estado !== "leyendo") pintarResultados(); return; }
    if (d.agregarIsbn) { const ed = S._isbnEd; if (!ed) return; if (!ed.paginas) return modalManual(ed); await agregarLibro({ ...ed, fuente: "isbn" }, d.agregarIsbn); if (d.agregarIsbn !== "leyendo") cerrar(); return; }
    if (d.edicion) return elegirEdicion(Number(d.edicion));
    if ("edMas" in d) { edic.ver += 96; return pintarListaEd(); }
    if ("volverEd" in d) { modal("", { ancho: true }); return pintarEdiciones(); }
    if (d.guardarEd) { const e2 = edic.ediciones[Number(d.guardarEd)], pag = Number($("#edPag").value); if (!(pag > 0)) return toast("Escribe el número de páginas de tu ejemplar."); b.disabled = true; const L = await agregarLibro({ ...e2, paginas: pag, genero: $("#edGen").value, fuente: "openlibrary" }, d.estado); if (d.estado !== "leyendo") { cerrar(); if (location.pathname.startsWith("/buscar")) pintarResultados(); } return; }
    if ("masOl" in d) { if (busq.cargandoMas) return; busq.cargandoMas = true; pintarResultados(); try { busq.pag = (busq.pag || 1) + 1; const gen = busq.genero || SINONIMOS[norm(busq.q)] || ""; const r = await api(`buscar?q=${encodeURIComponent(SINONIMOS[norm(busq.q)] ? "" : busq.q)}&genero=${encodeURIComponent(gen)}&lang=${encodeURIComponent(busq.lang)}&page=${busq.pag}`); const vistos = new Set(busq.res.mundo.map((x) => x.ol_work)); const nuevos = r.mundo.filter((x) => !vistos.has(x.ol_work)); busq.res.mundo.push(...nuevos); if (!nuevos.length) { busq.sinMas = true; toast("Ya no hay más resultados en Open Library."); } else toast(`${nuevos.length} resultados más.`); } catch (er) { toast(er.message); } busq.cargandoMas = false; return pintarResultados(); }
    if (d.iaBuscar) return buscarConIA(d.iaBuscar);
    if ("buscarPortada" in d) { const r = await api(`portada?isbn=${isbn13($("#mIsbn").value)}&t=${encodeURIComponent($("#mTitulo").value)}&a=${encodeURIComponent($("#mAutor").value)}`); if (r.portada) { $("#mPortada").value = r.portada; $("#manPort").innerHTML = portada({ titulo: $("#mTitulo").value, autor: $("#mAutor").value, portada: r.portada }); toast("Encontramos la portada."); } else toast("No encontramos portada. Tómale una foto a tu libro."); return; }
    if (d.guardarMan) return guardarManual(d.guardarMan);
    if (d.empezar) { b.disabled = true; await api("estante", { method: "POST", body: { book_id: d.empezar, estado: "leyendo" } }); await cargarYo(); confeti(0.5); cerrar(); render(); paginaActual(d.empezar, true); return; }
    if (d.despues) { await api("estante", { method: "POST", body: { book_id: d.despues, estado: "lista" } }); await cargarYo(); toast("Guardado en «Leer después»."); cerrar(); return render(); }
    if (d.estadoLibro) { const xpA = xpDe(), nvA = nivelDe(xpA).i; await api("estante", { method: "POST", body: { book_id: d.estadoLibro === "terminado" ? d.id : d.id, estado: d.estadoLibro } }); await cargarYo(); render(); await celebrarLibro(d.id); const nv = nivelDe(xpDe()); return modalStats(d.id, true, nv.i > nvA ? nv : null, xpDe() - xpA); }
    if (d.releer) { await api("estante", { method: "POST", body: { book_id: d.releer, estado: "leyendo" } }); await api("estante/pagina", { method: "POST", body: { book_id: d.releer, pag: 0 } }); await cargarYo(); toast("¡A leerlo otra vez!"); return render(); }
    if (d.comprar) { if (S.compras.includes(d.comprar)) { await api("compras/" + d.comprar, { method: "DELETE" }); toast("Quitado de tu carrito."); } else { await api("compras", { method: "POST", body: { book_id: d.comprar } }); toast("Agregado a tu carrito. Ahí te decimos dónde comprarlo."); } await cargarYo(); return render(); }
    if (d.comprado) { await api("compras", { method: "POST", body: { book_id: d.comprado, comprado: true } }); await cargarYo(); confeti(0.6); toast("¡Disfrútalo! ¿Lo empiezas ya?"); return render(); }
    if (d.quitarCompra) { await api("compras/" + d.quitarCompra, { method: "DELETE" }); await cargarYo(); return render(); }
    if (d.iaComprar) { const dest = d.destino ? $("#" + d.destino) : null; if (dest) dest.id = "iaCompra"; await preguntarCompra(d.iaComprar, d.ia); if (dest) dest.id = d.destino; return; }
    if (d.quitar) { const L = S.libros[d.quitar], n = S.lecturas.filter((s) => s.l === d.quitar).length; modal(`<h2>¿Quitar «${esc(L.titulo)}» de tu estante?</h2><p class="muted" style="margin:0">Úsalo si lo agregaste por error.${n ? " Lo que ya leíste se queda en tu racha y tu calendario." : ""}</p>${n ? `<label class="check"><input type="checkbox" id="borrarReg"> Borrar también ${n === 1 ? "su registro" : `sus ${fmtN(n)} registros`} de lectura: ${n === 1 ? "se resta" : "se restan"} de tu tiempo, páginas y racha</label>` : ""}<div class="row" style="justify-content:flex-end"><button class="btn" data-cerrar>Cancelar</button><button class="btn danger" data-quitar-ya="${esc(d.quitar)}">Quitar</button></div>`); return; }
    if (d.quitarYa) { await api(`estante/${d.quitarYa}?borrar=${$("#borrarReg")?.checked === false ? 0 : 1}`, { method: "DELETE" }); await cargarYo(); cerrar(); toast("Quitado de tu estante."); return render(); }
    if (d.borrarLectura) { if (!(await confirmar("¿Borrar este registro?", "Se resta de tu tiempo, páginas y racha.", "Borrar", true))) return; await api("lecturas/" + d.borrarLectura, { method: "DELETE" }); await cargarYo(); return render(); }
    if (d.leer) { cerrar(); return ir("/leer?l=" + d.leer); }
    if (d.elegir) return ir("/leer?l=" + d.elegir, { reemplazar: true });
    if (d.iniciar) return iniciar(d.iniciar);
    if ("pausa" in d) { b.disabled = true; const r = await sesion("pausa"); b.disabled = false; S.activa = r.activa; if (r.guardada) await cargarYo(); avisarNativa(); if (S.focoAbierto) return renderFoco(); const he = $(".hero"); if (he) { he.outerHTML = heroHoy(); animarHoy(); } return location.pathname.startsWith("/leer") ? render() : null; }
    if ("foco" in d) { S.focoAbierto = true; pedirWake(); return renderFoco(); }
    if ("cerrarFoco" in d) { S.focoAbierto = false; soltarWake(); pararSonido(); return render(); }
    if ("terminar" in d) return modalTerminar();
    if ("confirmarFin" in d) return confirmarFin();
    if ("descartar" in d) { if (!(await confirmar("¿Descartar la sesión?", "El tiempo de esta sesión no se guardará. Tus notas se quedan.", "Descartar", true))) return; await sesion("descartar"); S.activa = null; avisarNativa(); S.focoAbierto = false; soltarWake(); pararSonido(); return render(); }
    if (d.sonido) { const act = ls.get("lm-sonido", "") === d.sonido ? "" : d.sonido; ls.set("lm-sonido", act); sonar(act); return renderFoco(); }
    if (d.borrarNota) { await api("notas/" + d.borrarNota, { method: "DELETE" }); notasFoco.lista = notasFoco.lista.filter((n) => n.id !== d.borrarNota); S.notas = (S.notas || []).filter((n) => n.id !== d.borrarNota); b.closest(".nota")?.remove(); return; }
    if (d.registrar) return modalRegistrar(d.registrar);
    if ("guardarReg" in d) return guardarRegistro();
    if (d.pagina) return paginaActual(d.pagina);
    if (d.guardarPag) { await api("estante/pagina", { method: "POST", body: { book_id: d.guardarPag, pag: $("#pagIn").value } }); await cargarYo(); cerrar(); toast("Página guardada."); return "primera" in d ? ir("/leer?l=" + d.guardarPag) : render(); }
    if (d.fechaFin) return modalFechaFin(d.fechaFin);
    if (d.sinFecha) return await guardarFechaFin(b, d.sinFecha, null);
    if (d.guardarFecha) { const v = $("#finFecha").value; if (!v) return toast("Elige una fecha o toca «No me acuerdo»."); if (v > dayKey(Date.now())) return toast("Ese día aún no llega. Elige hoy o antes."); const [y, mo, dd] = v.split("-").map(Number); return await guardarFechaFin(b, d.guardarFecha, v === dayKey(Date.now()) ? Date.now() : new Date(y, mo - 1, dd, 12).getTime()); }
    if (d.stats) return modalStats(d.stats, false);
    if (d.leerMin) { leerMin = Number(d.leerMin); return render(); }
    if (d.finMas) { const c = $("#finPag"); c.value = Math.min(Number(c.max), Math.max(Number(c.min), Number(c.value) || 0) + Number(d.finMas)); previaFin(); return decir($("#finPrev").textContent); }
    if ("finTodo" in d) { $("#finPag").value = $("#finPag").max; previaFin(); return decir($("#finPrev").textContent); }
    if (d.traducir) { b.disabled = true; b.innerHTML = '<span class="cargando"></span> Traduciendo…'; try { const t = await preguntarIA(d.traducir, `Traduce al español de México, natural y fiel, este texto de la sinopsis de un libro. Devuelve solo la traducción:\n\n${S._sinopsis}`); S._sinopsis = t.trim(); $("#sinopsis").textContent = S._sinopsis; b.closest(".row").innerHTML = `<span class="muted small">Traducido con ${esc(IAS[d.traducir].n)}.</span>`; } catch (er) { toast(er.message); b.disabled = false; b.textContent = "Reintentar"; } return; }
    if ("sinopsis" in d) { const p = $("#sinopsis"); p.textContent = S._sinopsis; b.remove(); return; }
    if (d.estrella) { const box = b.closest(".stars"), v = Number(d.estrella) === Number(box.dataset.v) ? 0 : Number(d.estrella); box.dataset.v = v; $$("button", box).forEach((x) => x.classList.toggle("on", Number(x.dataset.estrella) <= v)); return; }
    if (d.publicarLibro) { const est = Number($("#estrellasLibro").dataset.v) || null, t = $("#txtLibro").value.trim(); await api("posts", { method: "POST", body: { book_id: d.publicarLibro, tipo: est ? "resena" : "opinion", texto: t, estrellas: est, visibilidad: $("#visLibro").value } }); confeti(0.5); toast("Publicado."); return render(); }
    if (d.compartirLibro) { cerrar(); return tarjetaCompartir("libro", d.compartirLibro); }
    if ("instalar" in d) { if (instalarEv) { instalarEv.prompt(); await instalarEv.userChoice; instalarEv = null; $("#instalar")?.remove(); } else toast("Usa el menú de tu navegador: «Instalar app» o «Agregar a inicio»."); return; }
    if ("noInstalar" in d) { ls.set("lm-no-instalar", 1); $("#instalar")?.remove(); return; }
    if ("limpiarFiltros" in d) { busq.genero = ""; busq.lang = ""; return ir(`/buscar?q=${encodeURIComponent(busq.q)}&genero=&lang=`, { reemplazar: true }); }
  } catch (er) { toast(er.message); b.disabled = false; recuperarFoco(); }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "fGenero" || t.id === "fLang") { const g = $("#fGenero").value, l = $("#fLang").value; ir(`/buscar?q=${encodeURIComponent($("#qBuscar").value)}&genero=${encodeURIComponent(g)}&lang=${l}`, { reemplazar: true }); }
  if (t.id === "edLang") { edic.lang = t.value; pintarEdiciones(); }
  if (t.id === "isbnFoto" && t.files[0]) leerFoto(t.files[0]);
  if (t.id === "lenteFoto" && t.files[0]) analizarFoto(t.files[0]).catch((er) => toast(er.message));
  if (t.id === "manFoto" && t.files[0]) comprimir(t.files[0]).then(async (data) => { const r = await api("portadas", { method: "POST", body: { datos: data } }); $("#mPortada").value = r.url; $("#manPort").innerHTML = portada({ titulo: $("#mTitulo").value, autor: "", portada: r.url }); toast("Portada lista."); }).catch((er) => toast(er.message));
  if (t.id === "bibOrd") { biblio.ord = t.value; pintarBiblio(); }
  if (t.id === "selPais") { ls.set("lm-pais", t.value); render(); }
  if (t.dataset.fotoLibro && t.files[0]) { toast("Subiendo foto…"); comprimir(t.files[0]).then(async (data) => { const r = await api("portadas", { method: "POST", body: { datos: data } }); await api("libros/" + t.dataset.fotoLibro, { method: "PATCH", body: { portada: r.url } }); toast("Foto de portada guardada."); render(); }).catch((er) => toast(er.message)); }
  if (t.id === "regLibro") { const pag = S.estante[t.value]?.pag || 0, h = $("#regHasta"); h.min = pag + 1; h.placeholder = `ej. ${pag + 30}`; $("#regVas").textContent = fmtN(pag); } // lo que ya se escribió se queda
});
document.addEventListener("input", (e) => { const id = e.target.id; if (id === "edQ") { edic.q = e.target.value; edic.ver = 48; pintarListaEd(); } if (id === "bibQ") { biblio.q = e.target.value; pintarBiblio(); } if (id === "finPag" || id === "finMin") previaFin(); if (id === "isbnIn") { clearTimeout(isbnT); isbnT = setTimeout(() => buscarIsbn(e.target.value), 350); } });
document.addEventListener("submit", async (e) => {
  const f = e.target; if (!S.yo) return;
  if (f.id === "fBuscar") { e.preventDefault(); return ir(`/buscar?q=${encodeURIComponent($("#qBuscar").value.trim())}&genero=${encodeURIComponent($("#fGenero").value)}&lang=${$("#fLang").value}`); }
  if (f.id === "fBuscaInicio") { e.preventDefault(); return ir(`/buscar?q=${encodeURIComponent($("#buscaInicio").value.trim())}`); }
  if (f.id === "fIsbn") { e.preventDefault(); return buscarIsbn($("#isbnIn").value); }
  if (f.id === "fLente") { e.preventDefault(); const q = $("#lenteTxt").value.trim(); if (!q) return; cerrar(); return ir(`/buscar?q=${encodeURIComponent(q)}`); }
  if (f.id === "fFin") { e.preventDefault(); return confirmarFin(); }
  if (f.id === "fReg") { e.preventDefault(); return guardarRegistro(); }
  if (f.id === "fFechaFin") { e.preventDefault(); return $("[data-guardar-fecha]")?.click(); }
  if (f.id === "fPagina") { e.preventDefault(); return $("[data-guardar-pag]")?.click(); }
  if (f.id === "fNota") { e.preventDefault(); const t = $("#notaTxt").value.trim(); if (!t) return toast("Escribe la nota primero."); try { const r = await api("notas", { method: "POST", body: { book_id: S.activa.l, t, pag: $("#notaPag").value, imp: $("#notaImp").checked } }); notasFoco.lista.unshift(r.nota); (S.notas = S.notas || []).unshift(r.nota); $("#notaTxt").value = ""; $("#notaPag").value = ""; $("#notaImp").checked = false; renderFoco(); toast("Nota guardada."); } catch (er) { toast(er.message); } }
});

/* ---------- arranque ---------- */
let sondeo;
async function arrancarApp() {
  try { await cargarYo(); await cargarFiguras(); } catch (e) { S.yo = null; if (e.status === 428 && e.datos?.aceptar) return vAceptar(e.datos.aceptar, arrancarApp); if (e.status === 401) return location.pathname === "/entrar" || location.pathname === "/crear" ? vAcceso(location.pathname.slice(1)) : vPortada(); document.body.innerHTML = `<div class="empty" style="margin:40px 16px">${esc(e.message)}<button class="btn" data-recargar>Reintentar</button></div>`; return; }
  document.body.innerHTML = `<div class="app"><nav class="rail" id="rail" aria-label="Secciones"></nav><main class="main" id="main" tabindex="-1"></main></div><nav class="tabs" id="tabs" aria-label="Secciones"></nav><div id="capa"></div>`;
  if (["/entrar", "/crear"].includes(location.pathname)) history.replaceState(null, "", "/");
  if (S.activa) S.focoAbierto = false;
  render();
  navigator.serviceWorker?.register("/sw.js").catch(() => {}); // al entrar y no antes: quien solo ve la portada no guarda la app en su equipo
  clearInterval(sondeo); sondeo = setInterval(async () => { try { const n = await api("novedades"); if (n.mensajes > S.noLeidos && !location.pathname.startsWith("/social/mensajes/")) { toast(n.mensajes - S.noLeidos === 1 ? "Tienes un mensaje nuevo." : "Tienes mensajes nuevos."); vibrar(30); }
    if (n.mensajes !== S.noLeidos || n.solicitudes !== S._sol) { S.noLeidos = n.mensajes; S._sol = n.solicitudes; marco(); } } catch {} }, 30000);
}
navigator.serviceWorker?.addEventListener("message", (e) => { const u = e.data?.ir; if (S.yo && typeof u === "string" && /^\/(?!\/)/.test(u)) ir(u); });
const fuentes = $("#fuentes"); if (fuentes) { const usar = () => { fuentes.media = "all"; }; if (fuentes.sheet) usar(); else fuentes.addEventListener("load", usar); }
revisarVersion(); // con cuál versión se abrió
try { if (sessionStorage.getItem("lm-estreno")) { sessionStorage.removeItem("lm-estreno"); setTimeout(() => toast("Lectómetro se actualizó."), 1200); } } catch {}
arrancarApp();
