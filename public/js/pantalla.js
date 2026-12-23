// Lectómetro · Perfil → Widgets: cómo ponerlos en el iPhone (con Scriptable) y en la Mac (app nativa)
import { $, esc, S, api, nativa, ago, pl, IC } from "./base.js";
import { toast, confirmar } from "./ui.js";

const CUALES = [["avance", "Tu libro, tu página y tu porcentaje"], ["hoy", "Minutos de hoy, tu racha y tu semana"], ["calendario", "Se pinta cada día que lees"], ["reto", "Tu librero del año"], ["portada", "La portada se revela conforme lees"], ["cronometro", "Empieza y pausa desde ahí"]];
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const esMac = () => /macintosh/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1);
let codigoActual = "";

/* Código corto que cada persona pega: baja el dibujo de los widgets y lo mantiene al día */
const codigo = (llave) => `// Lectómetro · mis widgets
// Este código es solo tuyo: no lo compartas. Tus amistades copian el suyo en ${location.host} → Perfil → Widgets.
const LLAVE = "${llave}", SITIO = "${location.origin}";
const fm = FileManager.local(), archivo = fm.joinPath(fm.documentsDirectory(), "lectometro-widget.js");
if (!fm.fileExists(archivo) || config.runsInApp || Date.now() - fm.modificationDate(archivo).getTime() > 6 * 3600e3) {
  try {
    const r = new Request(SITIO + "/widget-iphone.js"); r.timeoutInterval = 12;
    const t = await r.loadString();
    if (r.response.statusCode === 200 && t.includes("LECTOMETRO-WIDGET")) fm.writeString(archivo, t);
  } catch (e) {} // sin internet se usa el que ya estaba
}
await importModule(archivo)(LLAVE, SITIO);
Script.complete();
`;

export async function vWidgets(el) {
  const ios = esIOS(), app = nativa();
  const iphone = `<section class="${ios || !esMac() ? "" : "sec"} stack" style="gap:16px"><h2>En tu iPhone</h2><p class="muted" style="margin:0;max-width:60ch">Usamos <b>Scriptable</b>, una app gratuita de la App Store que muestra widgets hechos a la medida. Se hace una sola vez y toma unos dos minutos.${ios ? "" : " Abre esta página en tu iPhone para seguir los pasos ahí."}</p>
    <ol class="pasos-w">
      <li><div><b>Instala Scriptable</b><span>Es gratis.</span></div><a class="btn sm" href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener noreferrer">Abrir App Store</a></li>
      <li><div><b>Copia tu código</b><span>Ya trae tu cuenta conectada. Es solo tuyo: no lo compartas.</span></div><button class="btn primary sm" data-w-copiar>Copiar mi código</button></li>
      <li><div><b>Pégalo en Scriptable</b><span>Se abre un código en blanco: pega ahí y toca ▶ para ver tus widgets.</span></div><a class="btn sm" href="scriptable:///add">Abrir Scriptable</a></li>
      <li><div><b>Ponlo en tu pantalla de inicio</b><span>Mantén presionada la pantalla → Editar → Agregar widget → Scriptable. Después toca el widget y en <b>Script</b> elige el que pegaste.</span></div></li>
    </ol><div id="wCodigo"></div>
    <div class="stack" style="gap:8px"><b style="font-weight:500">¿Cuál quieres ver?</b><span class="muted small">Al editar el widget, escribe una de estas palabras en <b>Parameter</b>. Toca una para copiarla. Puedes poner varios.</span>
      <div class="cuales">${CUALES.map(([k, d]) => `<button type="button" data-w-palabra="${k}"><b>${k}</b><span>${d}</span></button>`).join("")}</div></div></section>`;
  const mac = `<section class="${esMac() ? "" : "sec"} stack" style="gap:14px"><h2>En tu Mac</h2>${app ? `<p class="muted" style="margin:0">Ya estás en la app. Haz clic derecho en el escritorio → <b>Editar widgets</b> → Lectómetro, y arrastra los que quieras.</p>` : `<p class="muted" style="margin:0;max-width:60ch">Descarga la app, ábrela e inicia sesión. Luego haz clic derecho en el escritorio → <b>Editar widgets</b> → Lectómetro.</p><div class="row" style="gap:10px"><a class="btn ${esMac() ? "primary" : ""}" href="/api/descargar/mac">Descargar para Mac</a><span class="muted small">macOS 15 o más nuevo</span></div><p class="notice">La primera vez, macOS avisa que no puede verificarla porque no viene de la App Store. Ábrela desde Configuración del Sistema → Privacidad y seguridad → «Abrir de todos modos».</p>`}</section>`;
  el.innerHTML = `<div class="w-portada"><img src="/capturas/widgets-iphone.jpg" alt="Widgets de Lectómetro: avance, portada, hoy, calendario y reto" width="1150" height="602"></div>
  ${esMac() ? mac + iphone : iphone + mac}
  <section class="sec"><div class="row between"><div><h2>Comparte Lectómetro</h2><span class="muted small">Cada quien crea su cuenta y copia su propio código.</span></div><button class="btn" data-w-invitar>${IC.compartir} Invitar</button></div></section>
  <section class="sec" id="wLlaves" hidden></section>`;
  pintarLlaves(el).catch(() => {});
}
async function pintarLlaves(el) {
  const { llaves } = await api("llaves"), s = el.querySelector("#wLlaves"); if (!s) return; s.hidden = !llaves.length;
  s.innerHTML = `<div class="row between"><div><h2>Widgets conectados</h2><span class="muted small">${pl(llaves.length, "dispositivo o código activo", "dispositivos o códigos activos")}. Solo pueden ver tu resumen y empezar o pausar tu lectura.</span></div><button class="btn ghost sm danger" data-w-soltar>Desconectar todos</button></div>
  <div class="lista">${llaves.map((l) => `<div class="persona" style="grid-template-columns:1fr auto"><b style="font-weight:500">${esc(l.nombre)}</b><span class="muted small">${l.usado ? "usado " + ago(l.usado) : "creado " + ago(l.creado) + ", sin usar"}</span></div>`).join("")}</div>`;
}
const nueva = async () => (codigoActual = codigo((await api("llaves", { method: "POST", body: { nombre: esIOS() ? "iPhone (Scriptable)" : "Código para iPhone" } })).llave));

document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if ("wCopiar" in d) {
      b.disabled = true; const listo = codigoActual ? Promise.resolve(codigoActual) : nueva(); let ok = false;
      // Safari solo deja copiar dentro del toque: se le entrega la promesa del texto
      try { if (window.ClipboardItem) { await navigator.clipboard.write([new ClipboardItem({ "text/plain": listo.then((t) => new Blob([t], { type: "text/plain" })) })]); ok = true; } } catch {}
      const t = await listo; if (!ok) { try { await navigator.clipboard.writeText(t); ok = true; } catch {} }
      b.disabled = false; b.textContent = ok ? "✓ Copiado" : "Copiar mi código"; toast(ok ? "Copiado. Ahora pégalo en Scriptable." : "Selecciona el código de abajo y cópialo.");
      $("#wCodigo").innerHTML = ok ? "" : `<textarea readonly rows="6" style="font-family:var(--f-num);font-size:.78rem">${esc(t)}</textarea>`; if (!ok) $("#wCodigo textarea").select();
      return pintarLlaves($("#perf"));
    }
    if (d.wPalabra) { try { await navigator.clipboard.writeText(d.wPalabra); toast(`«${d.wPalabra}» copiado. Pégalo en Parameter.`); } catch { toast(`Escribe «${d.wPalabra}» en Parameter.`); } return; }
    if ("wInvitar" in d) { const x = { title: "Lectómetro", text: "Llevo mis lecturas en Lectómetro. Mide lo que lees, tiene racha, widgets y podemos vernos ahí:", url: location.origin }; if (navigator.share) { try { await navigator.share(x); } catch {} } else { await navigator.clipboard.writeText(x.url); toast("Enlace copiado."); } return; }
    if ("wSoltar" in d) { if (!(await confirmar("¿Desconectar todos tus widgets?", "Dejarán de mostrar tus datos. Para volver a usarlos copias un código nuevo; en la Mac, abre la app.", "Desconectar", true))) return; await api("llaves", { method: "DELETE" }); codigoActual = ""; toast("Widgets desconectados."); return pintarLlaves($("#perf")); }
  } catch (er) { b.disabled = false; toast(er.message); }
});
