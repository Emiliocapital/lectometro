// Lectómetro · autorización obligatoria, prueba contra robots y reportes
import { $, esc, api, IC, LOGO } from "./base.js";
import { modal, cerrar, toast, confirmar, comprimir } from "./ui.js";

/* ---------- autorización ---------- */
/* Aviso simplificado: va donde se piden los datos (artículo 16 de la ley) */
export const avisoCorto = `<details class="aviso-corto full"><summary>Aviso de privacidad en corto</summary><p><span data-legal="responsable">Quien administra Lectómetro</span>, con domicilio en <span data-legal="domicilio">el que indica el aviso completo</span>, usa tus datos de cuenta, perfil, lectura y lo que compartes para darte el servicio y cuidar a la comunidad. Con tu permiso, también para recordatorios y para mencionarte si se hace una mejora que pediste. No vende tus datos. Puedes limitar quién te ve, descargar tus datos o borrar tu cuenta en Perfil → Privacidad y ajustes, o escribir a <span data-legal="contacto">quien administra</span>. El <a href="/privacidad" target="_blank" rel="noopener">aviso completo</a> está aquí.</p></details>`;
export const casillasLegales = (edad = 18) => `<fieldset class="legales full"><legend>Para usar Lectómetro</legend>
  <label class="check"><input type="checkbox" data-acepta="terminos"><span>Acepto los <a href="/terminos" target="_blank" rel="noopener">términos y condiciones</a> y el <a href="/privacidad" target="_blank" rel="noopener">aviso de privacidad</a>.</span></label>
  <label class="check"><input type="checkbox" data-acepta="revision"><span>Autorizo que un sistema automático revise los mensajes, fotos, audios y publicaciones que comparta, para impedir contenido sexual o que dañe a menores. De mis mensajes, una persona solo ve lo que ese sistema señale o alguien reporte.</span></label>
  <label class="check" data-tutor ${edad < 18 ? "" : "hidden"}><input type="checkbox" data-acepta="tutor"><span>Tengo menos de 18 años y mi mamá, papá o tutor leyó esto y me autoriza a usar Lectómetro.</span></label></fieldset>`;
export const llenarLegal = () => api("legal").then((d) => document.querySelectorAll("[data-legal]").forEach((x) => (x.textContent = d[x.dataset.legal] || x.textContent))).catch(() => {});
export const leerCasillas = (f) => Object.fromEntries([...f.querySelectorAll("[data-acepta]")].map((x) => [x.dataset.acepta, x.checked]));
document.addEventListener("input", (e) => { if (e.target.id === "rEdad") { const t = $("[data-tutor]"); if (t) t.hidden = !(Number(e.target.value) >= 13 && Number(e.target.value) < 18); } });
/* Cuentas que ya existían: no se entra hasta autorizar, pero sí se pueden llevar o borrar sus datos */
export function vAceptar({ nombre, edad }, seguir) {
  document.title = "Antes de seguir · Lectómetro";
  document.body.innerHTML = `<main class="aceptar"><div class="logo">${LOGO}Lectómetro</div><div class="tarjeta stack">
  <h1>Hola, ${esc(String(nombre).split(" ")[0])}. Antes de seguir, necesitamos tu autorización</h1>
  <p>Ahora puedes mandar fotos, audios y ligas para comprar libros. Para que siga siendo un lugar seguro, sobre todo para menores, hay reglas nuevas.</p>
  <ul><li><b>Qué guardamos:</b> nombre, usuario, correo, edad, tus lecturas y lo que compartes.</li><li><b>Qué revisamos:</b> lo que mandas o publicas pasa por un filtro automático. Tus notas privadas no.</li><li><b>Quién lo ve:</b> quien administra puede consultar tu perfil, lecturas y publicaciones, sin cambiarlos. De tus mensajes, solo lo que el filtro señale o alguien reporte. El panel no muestra tus notas.</li><li><b>Seguridad:</b> de todas las cuentas guardamos una huella cifrada de correo, red y aparato, para que no regrese quien fue dado de baja.</li><li><b>Qué no hacemos:</b> no vendemos tus datos ni ponemos anuncios.</li></ul>
  ${avisoCorto}<form class="form" id="fAceptar">${casillasLegales(edad)}<button class="btn primary lg full" type="submit">Aceptar y entrar</button></form>
  <div class="stack" style="gap:6px"><span class="muted small">¿No quieres aceptar? Puedes llevarte tus datos, borrar tu cuenta o salir.</span><div class="row" style="gap:6px"><button class="btn sm" data-ac="datos">Descargar mis datos</button><button class="btn sm danger" data-ac="borrar">Borrar mi cuenta</button><button class="btn sm" data-ac="salir">Cerrar sesión</button></div></div></div></main><div id="capa"></div>`;
  llenarLegal(); $("#fAceptar").addEventListener("submit", async (e) => { e.preventDefault(); const b = e.target.querySelector("[type=submit]"); b.disabled = true; try { await api("aceptar", { method: "POST", body: leerCasillas(e.target) }); await seguir(); } catch (er) { toast(er.message); b.disabled = false; } });
  document.querySelectorAll("[data-ac]").forEach((b) => (b.onclick = async () => { try {
    if (b.dataset.ac === "salir") { await api("salir", { method: "POST" }); location.href = "/"; }
    if (b.dataset.ac === "datos") { const d = await api("yo/datos"), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" })); a.download = "lectometro-mis-datos.json"; a.click(); }
    if (b.dataset.ac === "borrar" && (await confirmar("¿Borrar tu cuenta para siempre?", "Se borran tu perfil, lecturas, notas, publicaciones, mensajes y amistades. No se puede deshacer.", "Borrar todo", true))) { await api("yo/cuenta", { method: "DELETE" }); location.href = "/"; }
  } catch (er) { toast(er.message); } }));
}

/* ---------- no soy un robot: el teléfono resuelve un cálculo corto; no usa servicios de terceros ---------- */
export const cajaCaptcha = () => `<button class="captcha full" type="button" role="checkbox" aria-checked="false" data-captcha><i aria-hidden="true"></i><span>No soy un robot</span></button>`;
export const resuelto = (f) => f.querySelector("[data-captcha]")?._r || null;
export function reiniciarCaptcha(f) { const b = f.querySelector("[data-captcha]"); if (b) { b._r = null; b.setAttribute("aria-checked", "false"); b.querySelector("span").textContent = "No soy un robot"; } }
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-captcha]"); if (!b || b._r || b.getAttribute("aria-busy") === "true") return; const t = b.querySelector("span"); b.setAttribute("aria-busy", "true"); t.textContent = "Comprobando…";
  try {
    const { s, bits } = await api("captcha"), enc = new TextEncoder(); let n = 0, listo = -1;
    while (listo < 0) { const l = await Promise.all([...Array(400)].map((_, k) => crypto.subtle.digest("SHA-256", enc.encode(`${s}:${n + k}`)))); const k = l.findIndex((x) => new DataView(x).getUint32(0) >>> (32 - bits) === 0); if (k >= 0) listo = n + k; n += 400; }
    b._r = { s, n: listo }; b.setAttribute("aria-checked", "true"); t.textContent = "Listo, gracias";
  } catch (er) { t.textContent = "No soy un robot"; toast(er.message); } finally { b.removeAttribute("aria-busy"); }
});

/* ---------- reportar y bloquear ---------- */
const MOTIVOS = { menores: "Pone en riesgo a menores", sexual: "Contenido sexual", intima: "Foto íntima sin consentimiento", suplanta: "Se hace pasar por otra persona", acoso: "Acoso o amenazas", violencia: "Violencia o algo ilegal", spam: "Spam o engaño", otro: "Otra cosa" };
export function modalReportar(tipo, id, persona, alTerminar) {
  modal(`<div class="row between"><h2>Reportar</h2><button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button></div>
  <form class="stack" id="fReporte"><p class="muted small" style="margin:0">La otra persona no sabrá que fuiste tú. Quien administra verá lo que reportas.</p><div class="priv">${Object.entries(MOTIVOS).map(([k, n]) => `<label><input type="radio" name="motivo" value="${k}" required><span>${n}</span></label>`).join("")}</div>
  <label class="small">¿Algo más? (opcional)<textarea class="inp" name="detalle" maxlength="300" style="min-height:64px;width:100%"></textarea></label>
  <div class="stack" style="gap:6px"><div class="row" style="gap:6px"><button class="btn sm" type="button" id="repMas">${IC.camara} Agregar capturas</button><button class="btn sm" type="button" id="repNo" hidden>Quitar capturas</button></div><input type="file" id="repFotos" accept="image/*" multiple hidden><span class="muted small" id="repN">Hasta 3. Ayudan a comprobar lo que pasó. No subas fotos íntimas.</span></div>
  ${persona ? `<label class="check"><input type="checkbox" name="bloquear"> También bloquear a ${esc(persona.nombre)}</label>` : ""}
  <p class="small" id="ayudaMenor" hidden>Si hay una niña, niño o adolescente en peligro, llama al <b>911</b>. También puedes denunciar de forma anónima en <a href="https://teprotejomexico.org" target="_blank" rel="noopener noreferrer">teprotejomexico.org</a>. No reenvíes ni guardes el material.</p>
  <div class="row" style="justify-content:flex-end"><button class="btn" type="button" data-cerrar>Cancelar</button><button class="btn primary" type="submit">Reportar</button></div></form>`);
  const f = $("#fReporte"); let caps = []; $("#repMas").onclick = () => $("#repFotos").click(); $("#repNo").onclick = () => { caps = []; $("#repFotos").value = ""; $("#repN").textContent = "Sin capturas."; $("#repNo").hidden = true; }; $("#repFotos").addEventListener("change", async (e) => { try { caps = await Promise.all([...e.target.files].slice(0, 3).map((x) => comprimir(x, 1400, 0.8))); $("#repN").textContent = caps.length === 1 ? "1 captura lista" : `${caps.length} capturas listas`; $("#repNo").hidden = !caps.length; } catch (er) { toast(er.message); } });
  f.addEventListener("change", () => ($("#ayudaMenor").hidden = f.motivo.value !== "menores"));
  f.addEventListener("submit", async (e) => { e.preventDefault(); const b = f.querySelector("[type=submit]"); b.disabled = true; try { await api("reportes", { method: "POST", body: { tipo, id, motivo: f.motivo.value, detalle: f.detalle.value, evidencias: caps } }); if (f.bloquear?.checked) await api("bloqueos/" + persona.id, { method: "POST" }); cerrar(); toast("Gracias. Ya quedó para revisión."); alTerminar?.(!!f.bloquear?.checked); } catch (er) { toast(er.message); b.disabled = false; } });
}
export async function bloquear(persona) { if (!(await confirmar(`¿Bloquear a ${persona.nombre}?`, "Dejan de ser amistades y no podrá escribirte, encontrarte ni mandarte solicitud.", "Bloquear", true))) return false; await api("bloqueos/" + persona.id, { method: "POST" }); toast("Persona bloqueada."); return true; }
