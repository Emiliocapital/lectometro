// Lectómetro · prueba automática de la meta: usa la app como una persona, con clics y teclas de verdad en Chrome.
//   node pruebas/meta.mjs                                 contra http://127.0.0.1:8791
//   LM_URL=http://127.0.0.1:8788 node pruebas/meta.mjs    contra otro puerto de esta computadora
//   LM_TOPE=150 node pruebas/meta.mjs                     con más paciencia, si la computadora está muy ocupada
// Necesita Node 22 o más nuevo y Google Chrome (CHROME=/ruta/a/chrome si está en otro lugar). No instala nada.
// Crea su propia cuenta y la borra al terminar, también si algo falla. Nunca corre contra un servidor de internet.
// Termina con 0 si todo está bien, con 1 si algo falló en la app y con 2 si no pudo empezar.
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TOPE = Math.max(50, Number(process.env.LM_TOPE) || 0), CALMA = Math.ceil(TOPE / 50); // segundos en total; con más tiempo, cada espera también aguanta más
class Falla extends Error { constructor(mensaje, codigo = 1) { super(mensaje); this.codigo = codigo; } }
const esp = (ms) => new Promise((r) => setTimeout(r, ms)), dos = (n) => String(n).padStart(2, "0"), js = JSON.stringify;

/* ---------- solo servidores de esta computadora ---------- */
const DIR = process.env.LM_URL || "http://127.0.0.1:8791";
let sitio = null; try { sitio = new URL(DIR); } catch {}
if (!sitio || !/^https?:$/.test(sitio.protocol) || !["127.0.0.1", "localhost"].includes(sitio.hostname)) {
  console.error(`No corrí la prueba: crea y borra cuentas, así que solo acepta un servidor de esta computadora (127.0.0.1 o localhost). LM_URL dice «${DIR}».`); process.exit(2);
}
const U = sitio.origin;

/* ---------- fechas: para la app siempre es mediodía ----------
   Se usa el huso horario en el que ahora mismo son las 12, así la prueba sale igual a las 3 de la tarde que a las 11:59 de la noche. */
const HUSO = 12 - new Date().getUTCHours(), TZ = -60 * HUSO, ZONA = `Etc/GMT${HUSO > 0 ? "-" : "+"}${Math.abs(HUSO)}`;
const diaDe = (ms) => new Date(ms - TZ * 6e4).toISOString().slice(0, 10), [ANIO, MES, DIA] = diaDe(Date.now()).split("-").map(Number);
const nombreMes = (m) => new Date(2026, m - 1, 1).toLocaleDateString("es-MX", { month: "long" }), titulo = ({ a, m }) => `${nombreMes(m)} ${a}`;
/* Día y mes con el mismo número (11 de noviembre): se escribe igual en un Chrome en español que en uno en inglés */
const HOY = { a: ANIO, m: MES }, ANTES = MES === 1 ? { a: ANIO - 1, m: 12 } : { a: ANIO, m: MES - 1 }, OTRO_ANIO = { a: ANIO - 1, m: 10 };
const clave = ({ a, m }) => `${a}-${dos(m)}-${dos(m)}`;

/* ---------- la API, con la cuenta de la prueba ---------- */
const CAB = { "x-lm": "1", "content-type": "application/json", "x-tz": String(TZ) };
CAB["cf-connecting-ip"] = `2001:db8::${Math.floor(Math.random() * 65535).toString(16)}`; // el servidor local admite 10 registros por hora por conexión: cada prueba es otra. En internet este dato lo pone Cloudflare
async function api(ruta, metodo = "GET", cuerpo, limite = 12000) {
  let r; try { r = await fetch(`${U}/api/${ruta}`, { method: metodo, headers: CAB, redirect: "error", signal: AbortSignal.timeout(limite * CALMA), body: cuerpo && js(cuerpo) }); }
  catch (e) { throw new Falla(`El servidor no contestó a ${metodo} /api/${ruta} (${e.cause?.code || e.name}).`); }
  const d = await r.json().catch(() => ({})), c = r.headers.getSetCookie()[0]; if (c) CAB.cookie = c.split(";")[0];
  if (!r.ok) throw new Falla(`El servidor contestó ${r.status} a ${metodo} /api/${ruta}: ${d.error || "sin explicación"}`);
  return d;
}

/* ---------- Chrome ---------- */
const CHROME = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].find((r) => r && existsSync(r));
let chrome, perfil, ws, pagina, nMsg = 0; const esperan = new Map(), errores = [];
const cdp = (method, params = {}, sessionId = pagina) => new Promise((ok, no) => {
  const id = ++nMsg; esperan.set(id, (m) => (m.error ? no(new Falla(`Chrome no pudo hacer ${method}: ${m.error.message}`)) : ok(m.result)));
  ws.send(js({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});
async function abrirChrome() {
  perfil = mkdtempSync(join(tmpdir(), "lectometro-prueba-"));
  chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--no-first-run", "--disable-extensions", "--disable-background-networking", "--use-mock-keychain", "--mute-audio",
    `--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE ${sitio.hostname}`, `--user-data-dir=${perfil}`, "about:blank"], { stdio: "ignore", detached: true }); // este Chrome solo alcanza el servidor local
  const puerto = join(perfil, "DevToolsActivePort"), listo = () => existsSync(puerto) && readFileSync(puerto, "utf8").includes("/");
  for (let i = 0; i < 150 * CALMA && !listo(); i++) await esp(100); if (!listo()) throw new Falla("Chrome no abrió.", 2);
  const [p, ruta] = readFileSync(puerto, "utf8").split("\n"); ws = new WebSocket(`ws://127.0.0.1:${p}${ruta}`);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Falla("No pude conectarme con Chrome.", 2)); });
  ws.onclose = () => terminar(new Falla("Chrome se cerró a media prueba."));
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data); if (m.id) { esperan.get(m.id)?.(m); return esperan.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") { const x = m.params.exceptionDetails; errores.push(x.exception?.description?.split("\n").slice(0, 2).join(" ") || x.text); }
  };
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank" }); pagina = (await cdp("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  for (const x of ["Page", "Runtime", "Network"]) await cdp(`${x}.enable`);
  await cdp("Emulation.setTimezoneOverride", { timezoneId: ZONA }); await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const [name, value] = CAB.cookie.split("="); await cdp("Network.setCookie", { name, value, url: U + "/", httpOnly: true });
}

/* ---------- lo que ve una persona ---------- */
async function ev(codigo) { const r = await cdp("Runtime.evaluate", { expression: codigo, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; }
/* Texto de un elemento o, sin decir cuál, de lo que está hasta arriba en la pantalla */
const texto = (sel) => ev(`(${sel ? `document.querySelector(${js(sel)})` : `document.querySelector(".fiesta") || document.querySelector("#capa .modal") || document.querySelector("#foco") || document.querySelector("#main") || document.body`})?.innerText.replace(/\\s+/g, " ").trim() ?? ""`).catch(() => "");
async function hasta(codigo, falla, ms = 6000) { for (const fin = Date.now() + ms * CALMA; ; await esp(60)) { const v = await ev(codigo).catch(() => null); if (v) return v; if (Date.now() > fin) throw new Falla(falla); } }
const esta = (sel, falla, ms) => hasta(`!!document.querySelector(${js(sel)})`, falla, ms), noEsta = (sel, falla, ms) => hasta(`!document.querySelector(${js(sel)})`, falla, ms);
/* Lo que debe leerse, con palabras completas y en ese orden; «…» es cualquier cosa en medio. Así las frases pueden mejorar sin romper la prueba */
async function dice(sel, debia, donde) {
  const patron = debia.split(" … ").map((x) => `(?<![\\p{L}\\p{N}])${x}${/\d$/.test(x) ? "(?!\\p{N})" : ""}`).join(".*");
  await hasta(`new RegExp(${js(patron)}, "iu").test((document.querySelector(${js(sel)})?.innerText || "").replace(/\\s+/g, " "))`, "").catch(async () => { const t = await texto(sel); throw new Falla(`${donde} debía decir «${debia}» y ${t ? `dice «${t.slice(0, 160)}»` : "no aparece"}.`); });
}
/* Foto del dibujo de la meta sin movimiento: para saber si de verdad se ve distinto, no solo si el número cambió */
async function retrato() {
  await ev("scrollTo(0, 0)"); await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); await esp(120);
  const clip = await ev(`(() => { const r = document.querySelector(".hero .fig").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, scale: 1 }; })()`), { data } = await cdp("Page.captureScreenshot", { format: "png", clip });
  await cdp("Emulation.setEmulatedMedia", { features: [] }); return data;
}
const avance = (av, q) => hasta(`Math.abs(getComputedStyle(document.querySelector(".hero .fig")).getPropertyValue("--av") - ${av}) < 0.01`, `La figura de Inicio no llegó a ${Math.round(av * 100)} % ${q}.`);
async function calendario(mes, dia) {
  await dice("#mesT", titulo(mes), "El calendario"); const d = await ev(`[...document.querySelectorAll("#mesC .fig-mini.fg-luna")].map((x) => x.parentElement.querySelector("small").textContent).join(", ")`);
  if (d !== String(dia)) throw new Falla(`En ${titulo(mes)} debía verse la luna solo el día ${dia} y se ve en: ${d || "ninguno"}.`);
}

/* ---------- lo que hace una persona ---------- */
/* Clic en el centro de lo que se ve, solo si está quieto y nada lo tapa. Antes espera un poco: la app ignora el segundo toque de un doble toque */
async function clic(sel, nombre, { veces = 1, desde = null } = {}) {
  await esp(330); const fin = Date.now() + 5000 * CALMA; let p = null, antes = null;
  for (;;) {
    p = await ev(`(() => { const e = document.querySelector(${js(sel)}); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" });
      const r = e.getBoundingClientRect(), x = r.x + ${desde ?? "r.width / 2"}, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); if (!r.width) return null;
      return { x, y, libre: !!t && (e.contains(t) || t.contains(e)), encima: t ? (t.className?.baseVal ?? t.className) || t.tagName : "el borde de la pantalla" }; })()`).catch(() => null);
    if (p?.libre && antes?.x === p.x && antes.y === p.y) break; antes = p; if (Date.now() > fin) break; await esp(40);
  }
  if (!p) throw new Falla(`No encontré ${nombre} en la pantalla.`); if (!p.libre) throw new Falla(`No se puede tocar ${nombre}: lo tapa «${p.encima}».`);
  for (let k = 1; k <= veces; k++) for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: k });
}
const TECLAS = { Enter: [13, "\r"], Escape: [27], Backspace: [8] };
async function tecla(key) {
  const [windowsVirtualKeyCode, text] = TECLAS[key] || [key.charCodeAt(0), key], k = { key, code: TECLAS[key] ? key : `Digit${key}`, windowsVirtualKeyCode };
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", ...k, ...(text ? { text } : {}) }); await cdp("Input.dispatchKeyEvent", { type: "keyUp", ...k }); await esp(20);
}
const valor = (sel) => ev(`document.querySelector(${js(sel)})?.value`);
async function escribe(sel, numero, nombre) {
  await clic(sel, nombre, { veces: 3 }); await tecla("Backspace"); for (const c of String(numero)) await tecla(c);
  const v = await valor(sel); if (v !== String(numero)) throw new Falla(`En ${nombre} escribí ${numero} y el campo dice «${v}».`);
}
async function escribeFecha(sel, f, nombre) {
  for (const orden of [dos(f.m) + dos(f.m) + f.a, f.a + dos(f.m) + dos(f.m)]) { await clic(sel, nombre, { desde: 14 }); for (const c of orden) await tecla(c); if ((await valor(sel)) === clave(f)) return; }
  throw new Falla(`En ${nombre} escribí la fecha ${clave(f)} y el campo dice «${await valor(sel)}».`);
}
const abrirRegistro = () => clic(".hero [data-registrar]", "«Ya leí: registrar»"), sinVentana = (q) => noEsta("#capa .modal", `La ventana no se cerró ${q}.`);
const escape = async () => { await tecla("Escape"); await sinVentana("con la tecla Esc"); }, listo = async () => { await clic("#capa .btn.primary[data-cerrar]", "Listo"); await sinVentana("con Listo"); };
let fiesta = 0; // cuándo apareció la celebración: se quita sola a los 7 segundos
async function celebra(debia, cuando) { await esta(".fiesta", `No apareció la celebración ${cuando}.`); fiesta = Date.now(); await dice(".fiesta", debia, "La celebración"); }
async function cierraFiesta() { if (Date.now() - fiesta < 5500) await clic(".fiesta", "la celebración"); await noEsta(".fiesta", "La celebración no se quitó al tocarla.", 2000); }
/* Sin internet de verdad: ni la página ni su service worker alcanzan el servidor */
let ayudante = null; // la sesión de Chrome con el service worker
async function internet(hay) {
  if (!ayudante) {
    let sw; await ev(`fetch("/manifest.webmanifest").then((r) => r.ok)`).catch(() => {}); // si estaba dormido, despierta
    for (let i = 0; i < 40 && !sw; i++) { sw = (await cdp("Target.getTargets", {}, null)).targetInfos.find((x) => x.type === "service_worker" && x.url.startsWith(U)); if (!sw) await esp(100); }
    if (!sw) throw new Falla("La app no dejó funcionando su service worker: sin conexión no abriría.");
    ayudante = (await cdp("Target.attachToTarget", { targetId: sw.targetId, flatten: true }, null)).sessionId; await cdp("Network.enable", {}, ayudante);
  }
  for (const x of [pagina, ayudante]) await cdp("Network.emulateNetworkConditions", { offline: !hay, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }, x);
}

/* ---------- el recorrido ---------- */
let libro, ficha, vacia, media;
const PASOS = [
  ["Abrir la app por primera vez", async () => {
    await cdp("Page.navigate", { url: U + "/" }); await dice(".hero .meta-num", "0 de 20 min", "La meta en Inicio");
    await hasta(`navigator.serviceWorker.getRegistration().then((r) => r?.active?.state === "activated")`, "El service worker no se instaló: sin conexión la app no abriría.", 10000);
    const faltan = await ev(`(async () => { const hay = []; for (const k of await caches.keys()) hay.push(...(await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname));
      return performance.getEntriesByType("resource").map((r) => new URL(r.name)).filter((u) => u.origin === location.origin && /\\.(js|css)$/.test(u.pathname) && !hay.includes(u.pathname)).map((u) => u.pathname).join(", "); })()`);
    if (faltan) throw new Falla(`Recién instalada y sin conexión no abriría: sw.js no guarda ${faltan}.`);
  }],
  ["Elegir figura y meta", async () => {
    await clic(".hero [data-editar-meta]", "la figura de Inicio"); await clic('[data-fig="luna"]', "la figura Luna"); await esta('[data-fig="luna"][aria-pressed="true"]', "Toqué Luna y no quedó marcada.");
    const tono = await ev(`document.querySelector(".fig-tonos button:nth-child(2)")?.dataset.figTono`); await clic(".fig-tonos button:nth-child(2)", "el segundo estilo de la luna");
    await escribe("#metaNueva", 10, "los minutos al día"); await clic("[data-guardar-meta]", "Guardar"); await sinVentana("al guardar la meta");
    await esta(".hero .fig.fg-luna", "Guardé la Luna y en Inicio no aparece."); await dice(".hero .meta-num", "0 de 10 min", "La meta en Inicio"); vacia = await retrato();
    const { yo } = await api("yo"); if (yo.meta_fig !== `luna:${tono}` || yo.meta_diaria !== 10) throw new Falla(`Elegí luna:${tono} y 10 min; el servidor guardó ${yo.meta_fig} y ${yo.meta_diaria} min.`);
  }],
  ["Registrar 4 minutos", async () => {
    await abrirRegistro(); await escribe("#regMin", 4, "los minutos"); await escribe("#regPags", 6, "las páginas"); await clic("[data-guardar-reg]", "Guardar");
    await dice("#capa .xp-pop ~ h2", "4 min … 6 páginas", "El resumen de lo que registré"); await listo();
    await dice(".hero .meta-num", "4 de 10 min", "La meta en Inicio"); await avance(0.4, "con 4 de 10 minutos");
    media = await retrato(); if (media === vacia) throw new Falla("La figura se ve igual con 4 minutos que vacía.");
  }],
  ["Cumplir la meta y celebrar", async () => {
    await abrirRegistro(); await escribe("#regPags", 6, "las páginas"); await escribe("#regMin", 6, "los minutos"); await tecla("Enter");
    await celebra("hoy … 10 min", "al llegar a 10 de 10 minutos"); await esta(".fiesta .fig.fg-luna.llena", "En la celebración la luna no se llenó."); await cierraFiesta();
    await dice("#capa .modal", "hoy", "El resumen de la meta cumplida"); await escape();
    await dice(".hero .meta-num", "10 de 10 min", "La meta en Inicio"); await avance(1, "con la meta cumplida"); await esta(".hero .fig.llena", "La figura de Inicio no quedó completa.");
    if ((await retrato()) === media) throw new Falla("La figura se ve igual completa que a medias.");
    await dice(".hero-racha", "1 día", "La racha"); await esta(".semana .es-hoy .fig-mini.fg-luna", "La semana no muestra la luna de hoy."); await dice("#misiones .mision.ok:nth-child(2)", "10 min", "La misión de la meta, ya cumplida,");
  }],
  ["Registrar otro día y ver el mes", async () => {
    await abrirRegistro(); await escribeFecha("#regFecha", ANTES, "el día"); await escribe("#regMin", 21, "los minutos"); await escribe("#regPags", 6, "las páginas"); await clic("[data-guardar-reg]", "Guardar");
    await celebra(`${ANTES.m} de ${nombreMes(ANTES.m)} … 21 min`, "del otro día"); await cierraFiesta(); await listo(); // cada día se juzga con la meta que tenía: entonces eran 20 minutos, no 10, y la frase dice lo que se leyó
    await dice(".hero .meta-num", "10 de 10 min", "La meta de hoy, después de registrar otro día,");
    await clic(".hero-racha [data-ver-mes]", "«Ver mes»"); await calendario(HOY, DIA); await clic('[data-mes-mover="-1"]', "la flecha del mes anterior"); await calendario(ANTES, ANTES.m);
    await escape(); await hasta(`"verMes" in document.activeElement.dataset`, "Al cerrar el calendario, el foco no regresó a «Ver mes».");
  }],
  ["Leer con cronómetro", async () => {
    await clic(".hero [data-iniciar]", "«Seguir con…»"); await esta("#foco .fig.fg-luna", "La pantalla de lectura no abrió con mi figura.");
    await hasta(`Number(document.querySelector("#foco [data-clock]").textContent.replace(/\\D/g, "")) >= 2`, "El cronómetro no avanza.");
    await clic("#foco [data-terminar]", "Terminar"); await clic('#capa [data-fin-mas="5"]', "+5 páginas"); await clic("[data-confirmar-fin]", "Guardar sesión");
    await dice("#capa .xp-pop ~ h2", "5 páginas", "El resumen de la sesión"); await listo(); await noEsta("#foco", "La pantalla de lectura no se cerró al terminar.");
    const y = await api("yo"), u = y.lecturas.at(-1); if (y.activa || y.lecturas.length !== 4 || u.p1 - u.p0 !== 5 || u.s < 2) throw new Falla(`Leí 5 páginas con cronómetro y el servidor guardó: ${js(u)}${y.activa ? ", y la sesión sigue abierta" : ""}.`);
  }],
  ["Meta de libros del año", async () => {
    await clic("[data-meta-anual]", "«Poner meta»"); await escribe("#anualN", 1, "los libros al año"); await tecla("Enter"); await sinVentana("al guardar la meta del año"); await dice(".anual", "0 de 1", "Los libros del año");
    await abrirRegistro(); await escribe("#regHasta", libro.paginas, "la página a la que llegué"); await tecla("Enter");
    await celebra("año", "al terminar el libro que completa la meta del año"); await cierraFiesta(); await esta("#capa .modal .stats", "Al terminar el libro no aparecieron sus estadísticas."); await escape();
    await dice(".anual", "1 de 1", "Los libros del año"); await hasta(`document.querySelectorAll(".anual .librero i:not(.falta)").length === 1`, "El libro terminado no apareció en el librero.");
  }],
  ["Cambiar la fecha en que lo terminé", async () => {
    await ficha; await clic('#tabs a[href="/biblioteca"]', "Biblioteca"); await clic('a[href="/biblioteca?s=leidos"]', "Leídos"); await clic(`#bibLista a[href="/libro/${libro.id}"]`, "el libro");
    await clic("[data-fecha-fin]", "«Cambiar fecha»"); await escribeFecha("#finFecha", OTRO_ANIO, "la fecha"); await clic("[data-guardar-fecha]", "Guardar"); await sinVentana("al guardar la fecha");
    await dice(".ficha-acc", `${OTRO_ANIO.m} … ${OTRO_ANIO.a}`, "La ficha del libro"); const fin = diaDe((await api("yo")).estante[libro.id].fin); if (fin !== clave(OTRO_ANIO)) throw new Falla(`Puse ${clave(OTRO_ANIO)} y el servidor guardó ${fin}.`);
    await clic('#tabs a[href="/"]', "Inicio"); await dice(".anual", "0 de 1", "Con el libro terminado el año pasado, la meta de este año");
  }],
  ["Sin conexión", async () => {
    await internet(false); await clic(".hero [data-editar-meta]", "la figura de Inicio"); await clic('[data-fig="flor"]', "la figura Flor"); await clic("[data-guardar-meta]", "Guardar"); await dice("#toast", "conexión", "El aviso al guardar sin internet");
    await esta("[data-guardar-meta]:not(:disabled)", "Sin internet, la ventana debía seguir abierta para volver a intentar.");
    await internet(true); await clic("[data-guardar-meta]", "Guardar, ya con internet"); await sinVentana("al guardar ya con internet"); await esta(".hero .fig.fg-flor", "Con internet de regreso no se guardó la Flor.");
    await internet(false); await cdp("Page.reload"); await esta("body > .empty [data-recargar]", "Sin internet la app no abre: debía verse su aviso con el botón Reintentar.", 9000); await dice("body", "conexión", "La app sin internet");
    await internet(true); await clic("[data-recargar]", "Reintentar"); await dice(".hero .meta-num", "de 10 min", "Inicio después de Reintentar"); await esta(".hero .fig.fg-flor", "Al volver el internet, Inicio no muestra la Flor.");
  }],
];

/* ---------- correr y dejar todo limpio ---------- */
let paso = "Preparar la prueba", saliendo = false, registro = null; const inicio = Date.now(), seg = (t) => ((Date.now() - t) / 1000).toFixed(1) + " s", muerto = () => chrome.exitCode !== null || chrome.signalCode !== null;
const matar = () => { if (chrome?.pid && !muerto()) try { process.kill(process.platform === "win32" ? chrome.pid : -chrome.pid, "SIGKILL"); } catch {} };
async function terminar(e) {
  if (saliendo) return; saliendo = true; let codigo = 0; const nota = (t) => console.error("        " + t), pronto = (p) => Promise.race([p.catch(() => null), esp(3000)]);
  if (e) {
    codigo = e.codigo ?? 1; console.error(`  FALLA ${paso}`); nota(e instanceof Falla ? e.message : e.stack); if (errores.length) nota(`Errores de la página: ${errores.join(" · ")}`);
    if (codigo === 1 && pagina && ws.readyState === 1) {
      const t = await pronto(texto()), f = await pronto(cdp("Page.captureScreenshot", { format: "png" })), ruta = join(tmpdir(), "lectometro-falla.png");
      if (t) nota(`En pantalla: ${t.slice(0, 220)}`); if (f) { writeFileSync(ruta, Buffer.from(f.data, "base64")); nota(`Foto: ${ruta}`); }
    }
  }
  if (await registro?.then(() => true, () => false)) await api("yo/cuenta", "DELETE").catch((x) => { codigo ||= 1; nota(`No pude borrar la cuenta local de la prueba. ${x.message}`); });
  matar(); if (chrome && !muerto()) await Promise.race([new Promise((ok) => chrome.once("exit", ok)), esp(3000)]);
  if (perfil) try { rmSync(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch {}
  console.log(codigo ? `La prueba no pasó (${seg(inicio)}).` : `Todo bien: ${PASOS.length} pasos en ${seg(inicio)}.`); process.exit(codigo);
}
process.on("exit", matar); for (const x of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(x, () => terminar(new Falla("Interrumpiste la prueba.", 130)));
setTimeout(() => terminar(new Falla(`Pasaron ${TOPE} segundos y este paso no terminó. Si la computadora está muy ocupada, dale más tiempo: LM_TOPE=${TOPE * 3}.`)), TOPE * 1000);
try {
  if (typeof WebSocket === "undefined") throw new Falla(`Necesito Node 22 o más nuevo; tienes ${process.version}.`, 2);
  if (!CHROME) throw new Falla("No encontré Google Chrome. Dime dónde está: CHROME=/ruta/a/chrome node pruebas/meta.mjs", 2);
  const r = await fetch(U + "/", { redirect: "manual", signal: AbortSignal.timeout(12000 * CALMA) }).catch(() => null);
  if (r?.status !== 200 || !(await r.text()).includes("<title>Lectómetro")) throw new Falla(`Lectómetro no responde en ${U}. Levanta el servidor local (está en el README) o pon tu puerto en LM_URL.`, 2);
  if (r.headers.has("cf-ray")) throw new Falla(`${U} lleva a un servidor de internet, no a uno local: ahí no corro.`, 2);
  console.log(`Lectómetro · prueba de la meta en ${U}`);
  const n = "prueba." + Math.random().toString(36).slice(2, 10).padEnd(8, "0"); const reto = await api("captcha", "GET"); let sol = 0; while (createHash("sha256").update(`${reto.s}:${sol}`).digest().readUInt32BE(0) >>> (32 - reto.bits)) sol++; // el mismo cálculo que hace el teléfono
  registro = api("registro", "POST", { acepta: { terminos: true, revision: true }, captcha: { s: reto.s, n: sol }, nombre: "Prueba", usuario: n, email: `${n}@prueba.local`, edad: 30, pass: `${Math.random().toString(36).slice(2)}-local` }); await registro;
  libro = (await api("libros", "POST", { titulo: "La psicología del dinero", autor: "Morgan Housel", paginas: 306, isbn: "9786075697109", idioma: "Español", portada: "/covers/9786075697109.jpg" })).libro; // con ese ISBN usa el del catálogo; si no está, lo agrega
  await api("estante", "POST", { book_id: libro.id, estado: "leyendo" }); ficha = api(`libros/${libro.id}`, "GET", null, 30000).catch(() => {}); // la primera vez el servidor busca la sinopsis en internet: que se adelante
  await abrirChrome();
  for (const [nombre, hacer] of PASOS) { paso = nombre; const t = Date.now(); await hacer(); if (errores.length) throw new Falla("La página tuvo un error."); console.log(`  bien  ${nombre} · ${seg(t)}`); }
  await terminar();
} catch (e) { await terminar(e); }
