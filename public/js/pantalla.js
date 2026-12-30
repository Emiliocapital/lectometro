// Lectómetro · Perfil → Widgets: cómo ponerlos en el iPhone (con Scriptable) y en la Mac (app nativa)
import { $, $$, esc, ls, S, api, nativa, ago, pl, IC } from "./base.js";
import { toast, confirmar, confeti } from "./ui.js";
import { guiaHTML, animarGuia } from "./guia.js";

const CUALES = [["avance", "Tu libro, tu página y tu porcentaje"], ["hoy", "Minutos de hoy, tu racha y tu semana"], ["calendario", "Se pinta cada día que lees"], ["reto", "Tu librero del año"], ["portada", "La portada se revela conforme lees"], ["cronometro", "Empieza y pausa desde ahí"]];
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const esMac = () => /macintosh/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1);
let llaveActual = "";
/* Con la pantalla transparente o con tinte, iOS quita los colores: el widget se dibuja en claro sobre oscuro */
const vidrio = () => ls.get("lm-vidrio", false) === true;

/* «var» y no «const»: si alguien lo pega dos veces en el mismo script, también corre. Código completo: no baja nada más, así que lo que se pega es lo que corre. La llave va al final, lejos de lo que se ve al compartir pantalla */
async function codigo(llave) {
  const r = await fetch("/widget-iphone.js", { cache: "no-cache" }), t = await r.text(); if (!r.ok || !t.includes("module.exports = async")) throw new Error("No se pudo preparar tu código. Intenta otra vez.");
  return t.replace("module.exports = async", "var lectometro = async").trim() + `\nawait lectometro("${llave}", "${location.origin}", ${vidrio()});\nScript.complete();\n`;
}

export async function vWidgets(el) {
  const ios = esIOS(), app = nativa(), leyendo = Object.keys(S.estante).filter((id) => S.estante[id].estado === "leyendo" && S.libros[id]).map((id) => S.libros[id]);
  const iphone = `<section class="${ios || !esMac() ? "" : "sec"} stack" style="gap:16px"><h2>En tu iPhone</h2>${ios ? "" : `<p class="muted" style="margin:0">Abre esta página en tu iPhone.</p>`}
    <div class="stack" style="gap:8px"><b style="font-weight:500">¿Cómo está tu pantalla de inicio?</b><div class="seg" role="group" aria-label="Estilo de tu pantalla de inicio">${[[false, "A color"], [true, "Transparente o con tinte"]].map(([v, t]) => `<button type="button" data-w-vidrio="${v}" aria-pressed="${vidrio() === v}">${t}</button>`).join("")}</div><span class="muted small">Si la cambias después, copia tu código otra vez.</span></div>
    ${guiaHTML({ instalar: `<a class="btn" href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener noreferrer">Instalar</a>`, copiar: `<button class="btn primary" data-w-copiar>Copiar mi código</button>`, pegar: `<a class="btn" href="scriptable:///add">Abrir Scriptable</a>`, poner: "" })}
    <div id="wEstado" role="status"></div>
    <details class="w-cod"><summary>Ver el código</summary><div id="wCodigo"><button class="btn sm" data-w-ver>Mostrar</button></div></details>
    <div class="stack" style="gap:8px"><b style="font-weight:500">¿Cuál quieres ver?</b><span class="muted small">Escribe la palabra en <b>Parameter</b>.</span>
      <div class="cuales">${CUALES.map(([k, d]) => `<button type="button" data-w-palabra="${k}"><b>${k}</b><span>${d}</span></button>`).join("")}</div></div>
    ${leyendo.length > 1 ? `<div class="stack" style="gap:8px"><b style="font-weight:500">¿Qué libro sale en «portada»?</b><span class="muted small">El último que leíste. Para elegir otro, tócalo y pégalo en <b>Parameter</b>. Para «avance» cambia la primera palabra.</span>
      <div class="cuales">${leyendo.map((l) => `<button type="button" data-w-palabra="${esc("portada: " + l.titulo)}"><b>${esc(l.titulo)}</b><span>${esc(l.autor || "")}</span></button>`).join("")}</div></div>` : ""}</section>`;
  const mac = `<section class="${esMac() ? "" : "sec"} stack" style="gap:14px"><h2>En tu Mac</h2>${app ? `<p class="muted" style="margin:0">Ya estás en la app. Haz clic derecho en el escritorio → <b>Editar widgets</b> → Lectómetro, y arrastra los que quieras.</p>` : `<p class="muted" style="margin:0;max-width:60ch">Descarga la app, ábrela e inicia sesión. Luego haz clic derecho en el escritorio → <b>Editar widgets</b> → Lectómetro.</p><div class="row" style="gap:10px"><a class="btn ${esMac() ? "primary" : ""}" href="/api/descargar/mac">Descargar para Mac</a><span class="muted small">macOS 15 o más nuevo</span></div><p class="notice">La primera vez, macOS avisa que no puede verificarla porque no viene de la App Store. Ábrela desde Configuración del Sistema → Privacidad y seguridad → «Abrir de todos modos».</p>`}</section>`;
  el.innerHTML = `<div class="w-portada"><img src="/capturas/widgets-iphone.jpg?v=2" alt="Widgets de Lectómetro: avance, portada, hoy, calendario y reto" width="1150" height="602"></div>
  ${esMac() ? mac + iphone : iphone + mac}
  <section class="sec"><div class="row between"><div><h2>Comparte Lectómetro</h2><span class="muted small">Cada quien crea su cuenta y copia su propio código.</span></div><button class="btn" data-w-invitar>${IC.compartir} Invitar</button></div></section>
  <section class="sec" id="wLlaves" hidden></section>`;
  animarGuia(el); pintarLlaves(el).catch(() => {});
}
/* Después de copiar, pregunta si el código ya corrió: así se sabe al momento que quedó */
let espia = null;
function vigilar(id) {
  clearInterval(espia); const z = () => $("#wEstado"), fin = Date.now() + 15 * 60e3; if (z()) z().innerHTML = `<p class="notice"><span class="cargando"></span> Esperando a que lo pegues en Scriptable y toques ▶…</p>`;
  espia = setInterval(async () => { if (!z() || Date.now() > fin) return clearInterval(espia); if (document.hidden) return; try { const { llaves } = await api("llaves"); if (llaves.some((l) => l.creado >= id && l.usado)) { clearInterval(espia); z().innerHTML = `<p class="notice"><b>✓ ¡Conectado!</b> Solo falta el paso 4.</p>`; confeti(0.8); pintarLlaves($("#perf")); } } catch {} }, 4000);
}
async function pintarLlaves(el) {
  const { llaves } = await api("llaves"), s = el.querySelector("#wLlaves"); if (!s) return; s.hidden = !llaves.length;
  s.innerHTML = `<div class="row between"><div><h2>Widgets conectados</h2><span class="muted small">${pl(llaves.length, "dispositivo o código activo", "dispositivos o códigos activos")}. Solo pueden ver tu resumen y empezar o pausar tu lectura.</span></div><button class="btn ghost sm danger" data-w-soltar>Desconectar todos</button></div>
  <div class="lista">${llaves.map((l) => `<div class="persona" style="grid-template-columns:1fr auto"><b style="font-weight:500">${esc(l.nombre)}</b><span class="muted small">${l.usado ? "usado " + ago(l.usado) : "creado " + ago(l.creado) + ", sin usar"}</span></div>`).join("")}</div>`;
}
let naceLlave = 0;
const nueva = async () => { if (!llaveActual) { naceLlave = Date.now() - 60e3; llaveActual = (await api("llaves", { method: "POST", body: { nombre: esIOS() ? "iPhone (Scriptable)" : "Código para iPhone" } })).llave; } return codigo(llaveActual); };

const mostrarCodigo = (t) => { const z = $("#wCodigo"); z.closest("details").open = true; z.innerHTML = `<textarea readonly rows="8" spellcheck="false" aria-label="Código para pegar en Scriptable">${esc(t)}</textarea>`; const a = z.firstChild; a.focus(); a.setSelectionRange(0, t.length); };

document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if ("wCopiar" in d) {
      b.disabled = true; const listo = nueva(); let ok = false;
      // Safari solo deja copiar dentro del toque: se le entrega la promesa del texto
      try { if (window.ClipboardItem) { await navigator.clipboard.write([new ClipboardItem({ "text/plain": listo.then((t) => new Blob([t], { type: "text/plain" })) })]); ok = true; } } catch {}
      const t = await listo; if (!ok) { try { await navigator.clipboard.writeText(t); ok = true; } catch {} }
      b.disabled = false; b.textContent = ok ? "✓ Copiado" : "Copiar mi código"; toast(ok ? "Copiado. Ahora ábrelo en Scriptable." : "Copia el código de abajo.");
      if (!ok) mostrarCodigo(t); vigilar(naceLlave);
      return pintarLlaves($("#perf"));
    }
    if ("wVidrio" in d) { ls.set("lm-vidrio", d.wVidrio === "true"); $$("[data-w-vidrio]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); const c = $("[data-w-copiar]"); if (c) c.textContent = "Copiar mi código"; const z = $("#wCodigo"); if (z) z.innerHTML = `<button class="btn sm" data-w-ver>Mostrar</button>`; return; }
    if ("wVer" in d) { b.disabled = true; mostrarCodigo(await nueva()); vigilar(naceLlave); return; }
    if (d.wPalabra) { try { await navigator.clipboard.writeText(d.wPalabra); toast(`«${d.wPalabra}» copiado. Pégalo en Parameter.`); } catch { toast(`Escribe «${d.wPalabra}» en Parameter.`); } return; }
    if ("wInvitar" in d) { const x = { title: "Lectómetro", text: "Llevo mis lecturas en Lectómetro. Mide lo que lees, tiene racha, widgets y podemos vernos ahí:", url: location.origin }; if (navigator.share) { try { await navigator.share(x); } catch {} } else { await navigator.clipboard.writeText(x.url); toast("Enlace copiado."); } return; }
    if ("wSoltar" in d) { if (!(await confirmar("¿Desconectar todos tus widgets?", "Dejarán de mostrar tus datos. Para volver a usarlos copias un código nuevo; en la Mac, abre la app.", "Desconectar", true))) return; await api("llaves", { method: "DELETE" }); llaveActual = ""; toast("Widgets desconectados."); return pintarLlaves($("#perf")); }
  } catch (er) { b.disabled = false; toast(er.message); }
});
