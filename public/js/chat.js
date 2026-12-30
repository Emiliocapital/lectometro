// Lectómetro · conversación con una amistad: texto, libros, fotos, audios y dónde comprar
import { $, esc, S, api, nativa, cargarYo, avatar, portada, IC } from "./base.js";
import { modal, cerrar, toast, comprimir, confirmar } from "./ui.js";
import { modalReportar, bloquear } from "./legal.js";
const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IMIC = sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'), IBOLSA = sv('<path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8"/>'), IMAS = sv('<path d="M12 5v14M5 12h14"/>'), ILIBRO = sv('<path d="M5 5.5c2.4-1.3 4.7-1.3 7 .3 2.3-1.6 4.6-1.6 7-.3v13c-2.4-1.3-4.7-1.3-7 .3-2.3-1.6-4.6-1.6-7-.3zM12 5.8v13"/>'), IPUNTOS = sv('<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="2.6"/>');
const TOPE = 60, reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`, sitio = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const LIGA = /https?:\/\/[^\s<>"]+/i;

export async function vChat(el, otro) {
  el.innerHTML = `<p class="muted"><span class="cargando"></span> Abriendo la conversación…</p>`;
  const u0 = (await api("u/" + otro).catch(() => null))?.perfil; if (!u0) { el.innerHTML = `<div class="empty">Esa persona no existe.</div>`; return null; }
  el.innerHTML = `<div class="chat"><div class="cab"><a class="btn ghost sm" data-nav href="/social/mensajes" aria-label="Volver a mensajes">←</a><a data-nav href="/u/${esc(u0.usuario)}" class="row grow" style="gap:10px;text-decoration:none;color:var(--ink)">${avatar(u0, "sm")}<b>${esc(u0.nombre)}</b></a><button class="icon-btn" data-c="menu" aria-label="Reportar o bloquear">${IPUNTOS}</button></div>
  <div class="msgs" id="msgs" tabindex="0" aria-label="Conversación con ${esc(u0.nombre)}"></div><div class="chat-pie"><div class="pend" id="pend" hidden></div>
  <form id="fMsg"><button class="icon-btn" type="button" data-c="mas" aria-label="Agregar libro, foto, audio o liga" aria-expanded="false">${IMAS}</button><input class="inp" id="msgTxt" maxlength="2000" placeholder="Escribe un mensaje…" aria-label="Mensaje" autocomplete="off"><button class="icon-btn enviar" type="submit" aria-label="Enviar">${IC.enviar}</button></form>
  <div class="adjuntar" id="adjuntar" hidden><button type="button" data-c="libro">${ILIBRO}Libro</button><button type="button" data-c="liga">${IBOLSA}Dónde comprar</button><button type="button" data-c="foto" data-medio>${IC.camara}Foto</button><button type="button" data-c="grabar" data-medio>${IMIC}Audio</button></div><input type="file" accept="image/*" id="msgFoto" hidden></div></div>`;
  const box = el.querySelector("#msgs"), pend = el.querySelector("#pend"), P = {}; let ultimo = 0, trayendo = false, rec = null, enviando = false, vistos = new Set();

  const adjunto = (x) => x.adj_tipo === "foto" ? `<button class="m-foto" data-c="ver" data-src="/api/adjuntos/${esc(x.adj)}" aria-label="Ver foto en grande"><img src="/api/adjuntos/${esc(x.adj)}" alt="Foto que mandó ${x.de === S.yo.id ? "tu cuenta" : esc(u0.nombre)}" loading="lazy"></button>` : x.adj_tipo === "audio" ? `<div class="m-audio"><audio controls preload="none" src="/api/adjuntos/${esc(x.adj)}"></audio>${x.trans ? `<details><summary>Leer el audio</summary>${esc(x.trans)}</details>` : ""}</div>` : "";
  const globo = (x) => `<div class="msg ${x.de === S.yo.id ? "mio" : ""}">${x.book_id ? `<a class="libro" data-nav href="/libro/${esc(x.book_id)}">${portada({ titulo: x.b_titulo || "Libro", autor: x.b_autor || "", portada: x.b_portada }, "mini")}<span><b>${esc(x.b_titulo || "Libro")}</b><br><span class="small">${esc(x.b_autor || "")}</span></span></a>` : ""}${adjunto(x)}${x.texto ? `<span>${esc(x.texto)}</span>` : ""}${x.liga ? `<a class="m-liga" href="${esc(x.liga)}" target="_blank" rel="noopener noreferrer nofollow" data-tienda="${esc(x.tienda || "")}">${IBOLSA}<span><b>${x.tienda ? "Comprar en " + esc(x.tienda) : "Ver dónde comprar"}</b><small>${esc(sitio(x.liga))}</small></span></a>` : ""}<div class="h">${new Date(x.creado).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}${x.de === S.yo.id ? "" : ` · <button data-c="reportar" data-id="${esc(x.id)}">Reportar</button>`}</div></div>`;
  const pintar = (ms) => { ms = ms.filter((x) => !vistos.has(x.id)); if (!ms.length) return; const abajo = box.scrollHeight - box.scrollTop - box.clientHeight < 80; ms.forEach((x) => vistos.add(x.id)); box.insertAdjacentHTML("beforeend", ms.map(globo).join("")); ultimo = Math.max(ultimo, ms.at(-1).creado); if (abajo || ms.some((x) => x.de === S.yo.id)) box.scrollTop = box.scrollHeight; };
  box.addEventListener("load", (e) => { if (e.target.tagName === "IMG" && box.scrollHeight - box.scrollTop - box.clientHeight < 500) box.scrollTop = box.scrollHeight; }, true);
  box.addEventListener("error", (e) => { const b = e.target.closest?.(".m-foto"); if (b) b.outerHTML = `<span class="small">Esta foto está en revisión.</span>`; }, true);
  const traer = async () => { if (trayendo) return; trayendo = true; try { const d = await api(`mensajes/${otro}?desde=${ultimo}`); if (!box.isConnected) return clearInterval(id); pintar(d.mensajes);
    el.querySelectorAll("[data-medio]").forEach((x) => (x.hidden = !d.medios || (x.dataset.c === "grabar" && (nativa() || !(navigator.mediaDevices?.getUserMedia && window.MediaRecorder)))));
    if (!d.amigos && $("#fMsg")) el.querySelector(".chat-pie").innerHTML = `<p class="muted small" style="padding:10px;margin:0">Solo puedes escribir a tus amistades. <a data-nav href="/u/${esc(u0.usuario)}">Envía una solicitud</a>.</p>`; } catch {} finally { trayendo = false; } };

  /* Lo que se va a mandar se ve antes de enviarlo */
  const chip = (k, html) => `<div class="p-item">${html}<button type="button" class="icon-btn" data-c="quitar" data-k="${k}" aria-label="Quitar">${IC.cerrar}</button></div>`;
  const verPend = () => { const L = P.libro && S.libros[P.libro]; pend.innerHTML = (L ? chip("libro", `${portada(L, "mini")}<span>${esc(L.titulo)}</span>`) : "") + (P.foto ? chip("foto", `<img src="${P.foto}" alt="Foto por enviar"><span>Foto</span>`) : "") + (P.audio ? chip("audio", `<audio controls src="${P.audio}"></audio>`) : "") + (P.liga ? chip("liga", `${IBOLSA}<span>${esc(sitio(P.liga))}</span>`) : ""); pend.hidden = !pend.innerHTML; };
  const menu = (v) => { const a = $("#adjuntar"); a.hidden = !v; el.querySelector('[data-c="mas"]').setAttribute("aria-expanded", String(v)); };
  const parar = (guardar) => { if (!rec) return; const r = rec; rec = null; clearInterval(r.t); r.guardar = guardar; if (r.mr.state !== "inactive") r.mr.stop(); r.flujo.getTracks().forEach((t) => t.stop()); };
  async function grabar() {
    let flujo; try { flujo = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast("Para grabar, permite el micrófono en tu navegador."); }
    if (!box.isConnected) return flujo.getTracks().forEach((t) => t.stop());
    const tipo = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((x) => MediaRecorder.isTypeSupported(x)), mr = new MediaRecorder(flujo, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 32000 }), partes = [], r = (rec = { mr, flujo, s: 0 });
    mr.ondataavailable = (e) => e.data.size && partes.push(e.data);
    mr.onstop = () => { if (!r.guardar) return verPend(); const f = new FileReader(); f.onload = () => { P.audio = f.result; delete P.foto; verPend(); }; f.readAsDataURL(new Blob(partes, { type: (mr.mimeType || tipo).split(";")[0] })); };
    mr.start(); pend.hidden = false; pend.innerHTML = `<div class="p-item grabando"><i class="live-dot"></i><span>Grabando <b class="num" id="tRec">0:00</b> de 1:00</span><button type="button" class="btn sm" data-c="cancelarRec">Cancelar</button><button type="button" class="btn primary sm" data-c="listoRec">Listo</button></div>`;
    r.t = setInterval(() => { if (!box.isConnected) return parar(false); r.s++; const e = $("#tRec"); if (e) e.textContent = reloj(r.s); if (r.s >= TOPE) parar(true); }, 1000);
  }
  function elegirLibro() {
    const ls = Object.keys(S.estante).map((k) => S.libros[k]).filter(Boolean); const fila = (q) => ls.filter((L) => `${L.titulo} ${L.autor}`.toLowerCase().includes(q.toLowerCase())).slice(0, 40).map((L) => `<button class="persona" type="button" data-l="${esc(L.id)}">${portada(L, "mini")}<div><b>${esc(L.titulo)}</b><div class="d">${esc(L.autor)}</div></div></button>`).join("") || `<p class="muted small">Nada coincide.</p>`;
    modal(`<div class="row between"><h2>Recomendar un libro</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>${ls.length ? `<input class="inp" id="qL" type="search" placeholder="Buscar en tu biblioteca" aria-label="Buscar en tu biblioteca"><div class="lista elige" id="lL">${fila("")}</div>` : `<p class="muted">Primero agrega libros a tu biblioteca.</p>`}`);
    $("#qL")?.addEventListener("input", (e) => ($("#lL").innerHTML = fila(e.target.value.trim()))); $("#lL")?.addEventListener("click", (e) => { const b = e.target.closest("[data-l]"); if (b) { P.libro = b.dataset.l; cerrar(); verPend(); } });
  }
  function pedirLiga() {
    modal(`<div class="row between"><h2>Dónde comprarlo</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div><form class="stack" id="fLiga"><label>Liga de la tienda<input class="inp" id="ligaTxt" inputmode="url" autocomplete="off" placeholder="https://www.gandhi.com.mx/…" value="${esc(P.liga || "")}" style="width:100%"></label><p class="muted small" style="margin:0">Pega la dirección completa del libro en la tienda. Tu amistad verá el nombre del sitio antes de abrirlo.</p><button class="btn primary" type="submit">Agregar</button></form>`);
    $("#fLiga").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#ligaTxt").value.trim(); if (!v) return; P.liga = /^https?:/i.test(v) ? v : "https://" + v; if (!sitio(P.liga)) { delete P.liga; return toast("Esa liga no parece válida."); } cerrar(); verPend(); });
  }
  const persona = { id: u0.id, nombre: u0.nombre.split(" ")[0] };
  el.addEventListener("click", async (e) => {
    const lg = e.target.closest(".m-liga"); if (lg && !lg.dataset.tienda) { e.preventDefault(); if (await confirmar("Vas a salir de Lectómetro", `Esta liga lleva a <b>${esc(sitio(lg.href))}</b>. No conocemos esa tienda: revisa que sea de confianza antes de pagar o dar tus datos.`, "Abrir")) window.open(lg.href, "_blank", "noopener,noreferrer"); return; }
    const b = e.target.closest("[data-c]"); if (!b) return; const c = b.dataset.c;
    if (rec && ["mas", "libro", "liga", "foto", "grabar"].includes(c)) return toast("Termina la grabación primero."); if (c === "foto") return el.querySelector("#msgFoto").click();
    if (c === "mas") return menu($("#adjuntar").hidden); if (["libro", "liga", "grabar"].includes(c)) menu(false);
    if (c === "libro") return elegirLibro(); if (c === "liga") return pedirLiga(); if (c === "grabar") return rec ? null : grabar();
    if (c === "listoRec") return parar(true); if (c === "cancelarRec") return parar(false); if (c === "quitar") { delete P[b.dataset.k]; return verPend(); }
    if (c === "ver") return modal(`<div class="row between"><h2>Foto</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div><img src="${esc(b.dataset.src)}" alt="Foto en grande" style="max-height:70dvh;margin:auto;border-radius:10px">`, { ancho: true });
    const salir = (bloq) => bloq && document.querySelector('a[href="/social/mensajes"]')?.click();
    if (c === "reportar") return modalReportar("mensaje", b.dataset.id, persona, (q) => { const m = b.closest(".msg"); m.querySelector(".m-foto,.m-audio")?.remove(); b.replaceWith("Reportado"); salir(q); });
    if (c === "menu") { modal(`<div class="row between"><h2>${esc(u0.nombre)}</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div><div class="stack"><button class="btn" id="cRep">Reportar</button><button class="btn danger" id="cBlo">Bloquear</button></div>`); $("#cRep").onclick = () => modalReportar("persona", u0.id, persona, salir); $("#cBlo").onclick = async () => { try { salir(await bloquear(persona)); } catch (er) { toast(er.message); } }; }
  });
  el.querySelector("#msgFoto").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; menu(false); if (!f) return; try { P.foto = await comprimir(f, 1100, 0.8); delete P.audio; verPend(); } catch (er) { toast(er.message); } });
  el.querySelector("#fMsg").addEventListener("submit", async (e) => {
    e.preventDefault(); if (enviando) return; if (rec) return toast("Termina la grabación primero."); const i = $("#msgTxt"); let t = i.value.trim(), liga = P.liga;
    if (!liga) { const m = t.match(LIGA); if (m) { liga = m[0].replace(/[),.;]+$/, ""); t = t.replace(liga, "").replace(/\s{2,}/g, " ").trim(); } } // una liga pegada en el texto también sale como botón
    if (!t && !P.libro && !P.foto && !P.audio && !liga) return; enviando = true; const bt = el.querySelector(".enviar"); bt.disabled = true; i.readOnly = true; const pesado = P.foto || P.audio; if (pesado) pend.insertAdjacentHTML("beforeend", `<span class="small muted" id="revisando"><span class="cargando"></span> Revisando y enviando…</span>`);
    try { const { mensaje: x } = await api("mensajes/" + otro, { method: "POST", body: { texto: t, book_id: P.libro || null, liga: liga || null, foto: P.foto || null, audio: P.audio || null } }); i.value = ""; ["libro", "foto", "audio", "liga"].forEach((k) => delete P[k]); verPend(); await traer(); if (!vistos.has(x.id)) traer(); }
    catch (er) { $("#revisando")?.remove(); toast(er.message); } finally { enviando = false; bt.disabled = false; i.readOnly = false; }
  });
  await traer(); box.scrollTop = box.scrollHeight; const id = setInterval(() => (box.isConnected ? document.hidden || traer() : (parar(false), clearInterval(id))), 4000); cargarYo().catch(() => {}); return id;
}
