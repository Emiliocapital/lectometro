// Lectómetro · recordatorios personalizados en este dispositivo
import { $, $$, esc, ls, S, api, cargarYo, LOGO, IC } from "./base.js";
import { toast, confeti } from "./ui.js";

const DIAS = [[1, "L"], [2, "M"], [3, "M"], [4, "J"], [5, "V"], [6, "S"], [0, "D"]];
const TIPOS = [["meta", "Mi racha y mi meta", "Solo si hoy todavía no cumples"], ["libro", "El libro que estoy leyendo", "Cuando te falta poco o llevas días sin abrirlo"], ["resumen", "Resumen de los domingos", "Tu semana en minutos y páginas"], ["social", "Mensajes y solicitudes", "Si alguien te escribió y no lo has visto"]];
const zona = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return "America/Mexico_City"; } };
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const puede = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
async function suscripcion() { if (!puede()) return null; try { const r = await navigator.serviceWorker.getRegistration(); return (await r?.pushManager.getSubscription()) || null; } catch { return null; } }
const deB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function activar(clave, recordar = true) {
  const p = await Notification.requestPermission();
  if (p !== "granted") throw new Error("Tu dispositivo tiene bloqueadas las notificaciones de Lectómetro. Permítelas en sus ajustes y vuelve a intentarlo.");
  const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
  try { sub = sub || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: deB64(clave) })); }
  catch { throw new Error("Este navegador no pudo activar las notificaciones. Prueba con Chrome, Edge o Safari, o usa tu calendario."); }
  await api("recordatorios/suscribir", { method: "POST", body: { endpoint: sub.endpoint } });
  if (recordar) await api("recordatorios", { method: "PUT", body: { on: true, tz: zona() } });
}
/* Avisos de mensajes: usan el mismo permiso que los recordatorios, pero se prenden y apagan aparte */
export async function invitaMensajes(z) {
  if (!z || !puede() || Notification.permission === "denied" || ls.get("lm-no-avisos-msg") || (await suscripcion()) || !z.isConnected) return;
  z.innerHTML = `<div class="box row between"><div class="row" style="flex-wrap:nowrap">${IC.campana}<span>¿Te avisamos cuando te escriban?</span></div><div class="row" style="gap:6px"><button class="btn primary sm" data-msg-on>Activar</button><button class="btn ghost sm" data-msg-no>Ahora no</button></div></div>`;
}
/* Al cerrar sesión, este dispositivo deja de recibir los avisos de esa cuenta */
export async function soltarDispositivo() { const s = await suscripcion(); if (!s) return; try { await api("recordatorios/suscribir", { method: "PUT", body: { endpoint: s.endpoint } }); await s.unsubscribe(); } catch {} }

function calendario(conf) {
  const [h, m] = conf.h.split(":"), pad = (n) => String(n).padStart(2, "0"), d = new Date(), BY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const f = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${h}${m}00`, by = (conf.dias.length ? conf.dias : [0, 1, 2, 3, 4, 5, 6]).map((x) => BY[x]).join(",");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lectometro//ES", "BEGIN:VEVENT", `UID:lectura-${S.yo.id}@lectometro`, `DTSTAMP:${f}`, `DTSTART:${f}`, "DURATION:PT30M", `RRULE:FREQ=WEEKLY;BYDAY=${by}`, "SUMMARY:📖 Mi rato de lectura", `DESCRIPTION:Tu meta: ${S.yo.meta_diaria} minutos. ${location.origin}/leer`, `URL:${location.origin}/leer`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Mi rato de lectura", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "lectura.ics"; a.click();
}

let R = null; // última respuesta del servidor
export async function vRecordatorios(el) {
  el.innerHTML = `<p class="muted"><span class="cargando"></span></p>`;
  const [d, sub] = await Promise.all([api("recordatorios"), suscripcion()]); if (!el.isConnected) return;
  R = d; const c = d.conf, activo = c.on && sub, iosWeb = esIOS() && !instalada();
  el.innerHTML = `<section class="rec-cab"><div><p class="muted" style="margin:0;max-width:52ch">Un aviso al día, como máximo, con tu libro, tu racha y lo que te falta. Si ya cumpliste tu meta, no te la recordamos.</p></div>
    <div class="aviso-prev" aria-label="Así se vería hoy">${LOGO}<div><small>Lectómetro · así se vería hoy</small><b>${esc(d.ejemplo.titulo)}</b><span>${esc(d.ejemplo.cuerpo)}</span></div></div>
    ${activo ? `<div class="row" style="gap:8px"><span class="chip terminado">✓ Activos en este dispositivo</span><button class="btn sm" data-rec-probar>Enviarme uno de prueba</button><button class="btn ghost sm danger" data-rec-off>Desactivar aquí</button></div>`
      : iosWeb ? `<p class="notice">En iPhone y iPad, primero agrega Lectómetro a tu pantalla de inicio: en Safari toca Compartir y «Agregar a inicio». Ábrela desde ahí y regresa a esta pantalla.</p>`
      : puede() ? `<div class="row" style="gap:8px"><button class="btn primary lg" data-rec-on>Activar en este dispositivo</button>${d.dispositivos ? `<span class="muted small">Ya los recibes en ${d.dispositivos === 1 ? "otro dispositivo" : `${d.dispositivos} dispositivos`}.</span>` : ""}</div>`
      : `<p class="notice">Este navegador no permite notificaciones. Usa la opción de calendario de abajo.</p>`}</section>
  <section class="sec"><h2>Mensajes nuevos</h2><p class="muted small" style="margin:0">Te avisamos en cuanto te escriban. Se ve quién y si mandó foto, audio o libro; el texto no.</p>${sub ? `<label class="rec-tipo"><span><b>Avisarme de cada mensaje</b><small>En todos tus dispositivos con avisos activos</small></span><input type="checkbox" id="recMsg" ${d.mensajes ? "checked" : ""}></label>` : iosWeb ? `<span class="muted small">En iPhone, primero agrega Lectómetro a tu pantalla de inicio.</span>` : puede() ? `<div><button class="btn" data-msg-on>Activar avisos de mensajes</button></div>` : ""}</section>
  <h2 class="sec">Tu rato de lectura</h2>
  <section class="sec"><h2>¿A qué hora?</h2><div class="w-chips rec-hora"><button type="button" data-rec-hora="auto" aria-pressed="${c.hora === "auto"}">${d.conHabito ? `Mi hora habitual · ${esc(d.habitual)}` : `Automática · ${esc(d.habitual)}`}</button><label class="${c.hora !== "auto" ? "on" : ""}">Elegir <input type="time" id="recHora" value="${esc(c.hora === "auto" ? c.h : c.hora)}" aria-label="Hora del recordatorio"></label></div>
    <span class="muted small">${d.conHabito ? "La calculamos con tus sesiones de los últimos dos meses y se ajusta sola." : "Cuando registres unas sesiones, la ajustamos a la hora en que sueles leer."}</span></section>
  <section class="sec"><h2>¿Qué días?</h2><div class="w-chips rec-dias">${DIAS.map(([n, l]) => `<button type="button" data-rec-dia="${n}" aria-pressed="${c.dias.includes(n)}" aria-label="${["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][n]}">${l}</button>`).join("")}</div></section>
  <section class="sec"><h2>¿Sobre qué?</h2><div class="stack" style="gap:0">${TIPOS.map(([k, n, x]) => `<label class="rec-tipo"><span><b>${n}</b><small>${x}</small></span><input type="checkbox" data-rec-tipo="${k}" ${c.tipos[k] ? "checked" : ""}></label>`).join("")}</div></section>
  <section class="sec"><div class="row between"><div><h2>¿Prefieres tu calendario?</h2><span class="muted small">Un evento que se repite a tu hora. No es personalizado, pero funciona en cualquier teléfono.</span></div><button class="btn sm" data-rec-cal>Agregar a mi calendario</button></div></section>`;
  S.yo.recordatorios = JSON.stringify(c);
}
/* Invitación en Inicio: una sola vez, cuando ya hay algo que recordar */
export function bannerAvisos() {
  if (S.yo?.recordatorios || ls.get("lm-no-avisos") || S.lecturas.length < 2 || !(puede() || esIOS())) return "";
  return `<div class="box row between" id="invitaAvisos"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${IC.campana}<div><b style="font-weight:500">¿Te recordamos leer?</b><div class="muted small">Un aviso a tu hora habitual, con tu libro y tu racha. Si ya cumpliste tu meta, no te la recordamos.</div></div></div><div class="row" style="gap:6px"><a class="btn primary sm" data-nav href="/perfil?s=recordatorios">Ver cómo</a><button class="btn ghost sm" data-no-avisos>Ahora no</button></div></div>`;
}
async function guardar(cambio) { const el = $("#perf"); await api("recordatorios", { method: "PUT", body: { ...cambio, tz: zona() } }); if (el?.isConnected) await vRecordatorios(el); }

document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if ("noAvisos" in d) { ls.set("lm-no-avisos", 1); $("#invitaAvisos")?.remove(); return; }
    if ("recOn" in d) { b.disabled = true; b.innerHTML = `<span class="cargando"></span> Activando…`; await activar(R.clave); confeti(0.6); toast("Listo. Te avisamos a tu hora."); return await vRecordatorios($("#perf")); }
    if ("msgNo" in d) { ls.set("lm-no-avisos-msg", 1); b.closest(".box").remove(); return; }
    if ("msgOn" in d) { b.disabled = true; const { clave } = await api("recordatorios"); await activar(clave, false); await api("recordatorios", { method: "PUT", body: { mensajes: true } }); toast("Listo. Te avisamos cuando te escriban."); if ($("#perf")) return await vRecordatorios($("#perf")); b.closest(".box")?.remove(); return; }
    if ("recOff" in d) { await soltarDispositivo(); toast("Este dispositivo ya no recibe avisos."); return await vRecordatorios($("#perf")); }
    if ("recProbar" in d) { b.disabled = true; await api("recordatorios/probar", { method: "POST" }); toast("Enviado. Debe llegar en unos segundos."); setTimeout(() => (b.disabled = false), 4000); return; }
    if (d.recHora) return await guardar({ hora: "auto" });
    if (d.recDia) { const n = Number(d.recDia), l = R.conf.dias; return await guardar({ dias: l.includes(n) ? l.filter((x) => x !== n) : [...l, n] }); }
    if ("recCal" in d) return calendario(R.conf);
  } catch (er) { toast(er.message); if ("recOn" in d && $("#perf")) vRecordatorios($("#perf")).catch(() => {}); else b.disabled = false; }
});
document.addEventListener("change", async (e) => {
  const t = e.target; try { if (t.id === "recMsg") { await api("recordatorios", { method: "PUT", body: { mensajes: t.checked } }); return toast(t.checked ? "Te avisaremos de cada mensaje." : "Ya no te avisaremos de los mensajes."); } if (t.id === "recHora" && t.value) return await guardar({ hora: t.value }); if (t.dataset.recTipo) await guardar({ tipos: { ...R.conf.tipos, [t.dataset.recTipo]: t.checked } }); } catch (er) { toast(er.message); }
});
