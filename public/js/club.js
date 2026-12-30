// Lectómetro · Perfil → Tu año, Bingo y Buzón; tema del mes
import { $, $$, esc, fmtN, pl, S, api, ls, hash, dayKey, addDays, fecha, minutosConActiva, pagsDe, leido, metaEn, weekStart, portada, IC, NIVELES } from "./base.js";
import { hojaViva } from "./papel.js";
import { modal, cerrar, toast, confeti, celebracion, FONDOS, vibrar, nivelActual } from "./ui.js";
const nv = () => nivelActual(), hoy = () => dayKey(Date.now()), mesHoy = () => hoy().slice(0, 7), MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], nomMes = (m) => MESES[Number(m.slice(5)) - 1], Mayus = (s) => s[0].toUpperCase() + s.slice(1);
const cierra = `<button class="icon-btn" data-cerrar aria-label="Cerrar">${IC.cerrar}</button>`, corrida = (ds) => { let mejor = 0, n = 0, a = null; ds.forEach((d) => { n = a && addDays(a, 1) === d ? n + 1 : 1; mejor = Math.max(mejor, n); a = d; }); return mejor; };

/* Un registro de otro día se guarda a las 8 pm en punto: no dice a qué hora se leyó */
const conHora = (x) => x.s > 0 && x.i % 6e4 !== 0;

/* ---------- resumen de un año («2026») o de un mes («2026-12») ---------- */
export function resumenDe(p) {
  const mins = Object.entries(minutosConActiva()).filter(([d, v]) => d.startsWith(p) && v >= 1).sort(), ses = S.lecturas.filter((x) => dayKey(x.i).startsWith(p)), min = mins.reduce((a, [, v]) => a + v, 0);
  const suma = (de) => { const m = {}; ses.forEach((x) => { const L = S.libros[x.l], k = L && de(L); if (k) m[k] = (m[k] || 0) + x.s / 60 + pagsDe(x); }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0]; };
  const libros = Object.entries(S.estante).filter(([k, b]) => S.libros[k] && leido(b) && b.fin && dayKey(b.fin).startsWith(p)).sort((a, b) => a[1].fin - b[1].fin).map(([k]) => S.libros[k]);
  const h = [0, 0, 0, 0]; ses.filter(conHora).forEach((x) => { if (x.s > 0) h[Math.floor(new Date(x.i).getHours() / 6)] += x.s; }); const momento = Math.max(...h) ? h.indexOf(Math.max(...h)) : -1;
  return { p, min: Math.round(min), pags: ses.reduce((a, x) => a + pagsDe(x), 0), dias: mins.length, racha: corrida(mins.map(([d]) => d)), metas: mins.filter(([d, v]) => v >= metaEn(d)).length, mejor: mins.reduce((a, x) => (x[1] > (a?.[1] || 0) ? x : a), null), libros, genero: suma((L) => (L.genero === "Otro" ? "" : L.genero)), autor: suma((L) => L.autor), favorito: S.libros[suma((L) => L.id)], momento, meses: MESES.map((_, k) => mins.filter(([d]) => Number(d.slice(5, 7)) === k + 1).reduce((a, [, v]) => a + v, 0)) };
}
const TIPOS = [["Lectura de desvelo", "Cuando la casa se duerme, tú sigues en el capítulo."], ["Lectura de madrugón", "Empiezas el día con un libro en la mano."], ["Lectura de sobremesa", "La tarde es tuya y de tus páginas."], ["Lectura de almohada", "El mejor final del día es un capítulo más."]];
const nombreP = (p) => (p.length === 4 ? p : `${nomMes(p)} de ${p.slice(0, 4)}`);
function laminas(r) {
  const y = r.p.length === 4, top = Math.max(...r.meses), max = Math.max(1, top), hrs = r.min >= 120 ? [Math.round(r.min / 60), "horas"] : [r.min, r.min === 1 ? "minuto" : "minutos"];
  return [
    ["a", `<span>${y ? "Tu año lector" : "Tu mes lector"}</span><strong class="g">${esc(Mayus(nombreP(r.p)))}</strong><p>Esto fue lo que pasó entre tú y tus libros.</p>`],
    ["b", `<span>Leíste</span><strong>${fmtN(hrs[0])}</strong><span>${hrs[1]}</span><p>en ${r.dias === 1 ? "un solo día" : `${r.dias} días distintos`}. En total, ${pl(r.pags, "página", "páginas")}.</p>`],
    ...(y && top > 0 ? [["c", `<span>Tu mejor mes fue</span><strong class="g">${Mayus(MESES[r.meses.indexOf(top)])}</strong><div class="a-meses" aria-hidden="true">${r.meses.map((v, k) => `<i style="--v:${Math.round((v / max) * 100)}%" class="${v === top ? "on" : ""}"><b>${MESES[k][0].toUpperCase()}</b></i>`).join("")}</div>`]] : []),
    ...(r.libros.length ? [["d", `<span>Terminaste</span><strong>${r.libros.length}</strong><span>${r.libros.length === 1 ? "libro" : "libros"}</span><div class="a-libros">${r.libros.slice(-6).map((L) => portada(L, "mini")).join("")}</div>`]] : []),
    ...(r.favorito ? [["e", `<span>El libro que más te acompañó</span><div class="a-fav">${portada(r.favorito)}</div><strong class="m">${esc(r.favorito.titulo)}</strong><p>${esc([r.genero && `Tu género fue ${r.genero.toLowerCase()}.`, r.autor && `A quien más leíste: ${r.autor}.`].filter(Boolean).join(" "))}</p>`]] : []),
    ["f", `<span>${r.momento >= 0 ? "Lo tuyo es la" : "Tu constancia"}</span><strong class="g">${r.momento >= 0 ? TIPOS[r.momento][0].toLowerCase() : pl(r.racha, "día seguido", "días seguidos")}</strong><p>${r.momento >= 0 ? TIPOS[r.momento][1] : ""} Leíste hasta ${pl(r.racha, "día seguido", "días seguidos")} y cumpliste tu meta ${pl(r.metas, "vez", "veces")}.</p>`],
    ["a", `<strong class="g">Gracias por leer${y ? " este año" : ""}</strong><p>${y ? `Que ${Number(r.p) + 1} te encuentre con un buen libro.` : "Nos vemos en el siguiente capítulo."}</p><button class="btn" data-ano-compartir="${r.p}">${IC.compartir} Compartir mi resumen</button>`],
  ];
}
export function verResumen(p) {
  const r = resumenDe(p); if (!r.dias) return toast("Todavía no hay lecturas en ese periodo."); const L = laminas(r); let k = 0;
  const m = modal(`<div class="a-puntos">${L.map(() => "<i></i>").join("")}</div>${cierra}<div class="a-lam" aria-live="polite"></div><div class="a-nav"><button class="btn sm" data-a="-1">Anterior</button><button class="btn sm" data-a="1">Siguiente</button></div>`); m.classList.add("ano"); m.setAttribute("aria-label", "Tu resumen de " + nombreP(p));
  const ver = () => { m.dataset.c = L[k][0]; const z = m.querySelector(".a-lam"); z.innerHTML = `<div class="a-in">${L[k][1]}</div>`; m.querySelectorAll(".a-puntos i").forEach((x, j) => x.classList.toggle("on", j <= k)); m.querySelector('[data-a="-1"]').disabled = !k; m.querySelector('[data-a="1"]').disabled = k === L.length - 1; if (k === L.length - 1) confeti(1); };
  const COL = { a: "#621E3E", b: "#434F70", c: "#FFEC8E", d: "#D9828D", e: "#4F5B28", f: "#EACE94" }, hv = hojaViva(m, { hay: (d) => !!L[k + d], cambia: (d) => { k += d; ver(); }, papel: () => COL[L[k][0]] });
  const ir = (d) => { const n = Math.min(L.length - 1, Math.max(0, k + d)); if (n !== k) { if (!hv.activa) hv.pasar(d); if (!m.contains(document.activeElement) || document.activeElement.disabled) m.focus(); } };
  m.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) ir(Number(b.dataset.a)); else if (e.target.closest(".a-lam") && !e.target.closest("button")) ir(1); }); m.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") ir(1); if (e.key === "ArrowLeft") ir(-1); }); ver();
}
async function compartirAno(p) {
  const r = resumenDe(p), W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); await Promise.all([document.fonts?.load("400 90px Fraunces"), document.fonts?.load("500 40px Manrope")]).catch(() => {});
  x.fillStyle = "#621E3E"; x.fillRect(0, 0, W, H); [["#D9828D", 980, 180, 330], ["#EACE94", 60, 1960, 130], ["#667436", 1010, 1720, 210]].forEach(([f, a, b, d]) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, d, 0, 7); x.fill(); });
  const T = (t, y, s, col, f = "Fraunces, Georgia, serif", w = 400) => { x.fillStyle = col; let z = s; do x.font = `${w} ${z}px ${f}`; while (x.measureText(t).width > W - 180 && (z -= 4) > 24); x.fillText(t, 90, y); }, M = "Manrope, system-ui, sans-serif";
  T("Lectómetro", 150, 42, "#F6D9DE", M, 600); T(p.length === 4 ? "Mi año lector" : "Mi mes lector", 480, 64, "#F6D9DE"); T(Mayus(nombreP(p)), 640, 170, "#FFF8E8");
  const datos = [[fmtN(r.min >= 120 ? Math.round(r.min / 60) : r.min), r.min >= 120 ? "horas de lectura" : "minutos de lectura"], [fmtN(r.pags), r.pags === 1 ? "página" : "páginas"], [String(r.libros.length), r.libros.length === 1 ? "libro terminado" : "libros terminados"], [String(r.racha), r.racha === 1 ? "día seguido leyendo" : "días seguidos leyendo"]];
  datos.forEach(([n, t], k) => { T(n, 850 + k * 200, 120, "#FFEC8E"); T(t, 905 + k * 200, 38, "#F6D9DE", M, 500); }); T("lectometro.pages.dev", 1770, 34, "#F6D9DE", M, 600);
  const b = await new Promise((ok) => c.toBlob(ok, "image/png")), f = new File([b], `lectometro-${p}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} } else { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); toast("Imagen descargada."); }
}
const cifras = (r) => `<div class="stats"><div><span>Tiempo</span><b>${r.min >= 600 ? fmtN(Math.round(r.min / 60)) : fmtN(r.min)}</b><span>${r.min >= 600 ? "horas" : "minutos"}</span></div><div><span>Páginas</span><b>${fmtN(r.pags)}</b><span>${pl(r.dias, "día de lectura", "días de lectura")}</span></div><div><span>Terminados</span><b>${r.libros.length}</b><span>${r.libros.length === 1 ? "libro" : "libros"}</span></div><div><span>Seguidos leyendo</span><b>${r.racha}</b><span>${r.racha === 1 ? "día" : "días"}</span></div></div>`;
export function vAno(el) {
  const a = hoy().slice(0, 4), años = [...new Set([a, ...S.lecturas.map((x) => dayKey(x.i).slice(0, 4))])].sort().reverse(), mes = mesHoy(), previo = dayKey(new Date(Number(a), Number(mes.slice(5)) - 1, 0).getTime()).slice(0, 7);
  el.innerHTML = `${años.map((y) => { const r = resumenDe(y); return `<section class="sec"><div class="row between"><h2>${y}${y === a ? ` <span class="muted small">hasta hoy</span>` : ""}</h2>${r.dias ? `<button class="btn primary sm" data-ano="${y}">Ver mi resumen</button>` : ""}</div>${r.dias ? cifras(r) : `<p class="muted" style="margin:0">Cuando registres lecturas, aquí se va armando tu resumen del año.</p>`}</section>`; }).join("")}
  <section class="sec"><h2>Mes a mes</h2>${nv() >= 2 ? `<div class="row" style="gap:6px">${[...new Set([mes, previo, ...S.lecturas.map((x) => dayKey(x.i).slice(0, 7))])].sort().reverse().slice(0, 24).map((m) => `<button class="btn sm" data-ano="${m}">${Mayus(nombreP(m))}</button>`).join("")}</div>` : `<p class="muted" style="margin:0">🔒 En el nivel ${NIVELES[2].n} también tendrás el resumen de cada mes.</p>`}</section>`;
}

/* ---------- bingo ---------- */
/* Las que llevan a() se marcan solas con lo que registras; las demás las marcas tú */
const CASILLAS = [
  ["tresdias", "Lee 3 días seguidos", (c) => corrida(c.dias) >= 3], ["semana7", "Lee 7 días seguidos", (c) => corrida(c.dias) >= 7], ["media", "Lee 30 minutos en un día", (c) => c.max >= 30], ["hora", "Lee una hora en un día", (c) => c.max >= 60], ["pag50", "Lee 50 páginas en un día", (c) => c.maxPag >= 50], ["pag200", "Suma 200 páginas", (c) => c.pags >= 200], ["manana", "Lee antes de las 9 am", (c) => c.horas.some((h) => h >= 4 && h < 9)], ["noche", "Lee después de las 10 pm", (c) => c.noche], ["finde", "Lee en sábado y domingo", (c) => c.dias.some((d) => new Date(d + "T12:00").getDay() === 6 && c.dias.includes(addDays(d, 1)))], ["lunes", "Lee un lunes", (c) => c.dias.some((d) => new Date(d + "T12:00").getDay() === 1)], ["diez", "Lee 10 días distintos", (c) => c.dias.length >= 10], ["metas5", "Cumple tu meta 5 veces", (c) => c.metas >= 5], ["termina", "Termina un libro", (c) => c.fin.length > 0], ["gordo", "Termina uno de más de 400 páginas", (c) => c.fin.some((L) => L.paginas > 400)], ["corto", "Termina uno de menos de 200 páginas", (c) => c.fin.some((L) => L.paginas < 200)], ["empieza", "Empieza un libro nuevo", (c) => c.ini.length > 0], ["autor", "Lee a alguien por primera vez", (c) => c.ini.some((L) => !c.antes.has(L.autor))], ["generos", "Lee dos géneros distintos", (c) => c.generos.size >= 2], ["nota", "Guarda una nota", (c) => c.notas > 0],
  ["cafe", "Lee con un café o un té"], ["afuera", "Lee al aire libre"], ["presta", "Presta un libro"], ["amigo", "Lee algo que te recomendaron"], ["recomienda", "Recomienda un libro por mensaje"], ["resena", "Publica una reseña"], ["celular", "Lee sin mirar el celular"], ["vozalta", "Lee una página en voz alta"], ["relee", "Relee tu parte favorita"], ["libreria", "Visita una librería o biblioteca"], ["poema", "Lee un poema"], ["otroidioma", "Lee algo en otro idioma"], ["regala", "Regala o dona un libro"], ["tapa", "Elige un libro por su portada"], ["pendiente", "Retoma uno que dejaste a medias"],
].map(([k, t, a]) => ({ k, t, a }));
export function tablero(mes, lado, quita = []) {
  const o = CASILLAS.map((c) => [hash(`${S.yo.id}${mes}${c.k}`) * 7919 % 100003, c]).sort((a, b) => a[0] - b[0] || (a[1].k < b[1].k ? -1 : 1)).map((x) => x[1]), n = lado === 5 ? 24 : 9, l = o.slice(0, n), j = l.findIndex((c) => quita.includes(c.k)); if (j >= 0) l[j] = o[n];
  if (lado === 5) l.splice(12, 0, { k: "libre", t: "Libre", a: () => true }); return l;
}
const lineasDe = (on, n) => [...Array(n)].flatMap((_, i) => [[...Array(n)].map((_, j) => i * n + j), [...Array(n)].map((_, j) => j * n + i)]).concat([[...Array(n)].map((_, i) => i * (n + 1)), [...Array(n)].map((_, i) => (i + 1) * (n - 1))]).filter((l) => l.every((k) => on[k]));
function contexto(mes) {
  const m = Object.entries(minutosConActiva()).filter(([d, v]) => d.startsWith(mes) && v >= 1).sort(), ses = S.lecturas.filter((x) => dayKey(x.i).startsWith(mes)), pd = {}; ses.forEach((x) => { const d = dayKey(x.i); pd[d] = (pd[d] || 0) + pagsDe(x); });
  const en = (c) => Object.entries(S.estante).filter(([k, b]) => S.libros[k] && b[c] && dayKey(b[c]).startsWith(mes)).map(([k]) => S.libros[k]);
  return { dias: m.map(([d]) => d), max: Math.max(0, ...m.map((x) => x[1])), metas: m.filter(([d, v]) => v >= metaEn(d)).length, maxPag: Math.max(0, ...Object.values(pd)), pags: ses.reduce((a, x) => a + pagsDe(x), 0), horas: ses.filter(conHora).map((x) => new Date(x.i).getHours()), noche: ses.filter(conHora).some((x) => [x.i, x.i + x.s * 1000].some((t) => { const h = new Date(t).getHours(); return h >= 22 || h < 4; })), fin: en("fin"),
    ini: Object.entries(S.estante).filter(([k, b]) => S.libros[k] && b.ini && dayKey(b.ini).startsWith(mes) && (b.estado === "leyendo" || S.lecturas.some((x) => x.l === k))).map(([k]) => S.libros[k]), // agregar uno que ya habías leído no cuenta como empezarlo
    antes: new Set([...S.lecturas.filter((x) => dayKey(x.i) < mes).map((x) => S.libros[x.l]?.autor), ...Object.entries(S.estante).filter(([k, b]) => (b.ini && dayKey(b.ini) < mes) || (leido(b) && !S.lecturas.some((x) => x.l === k))).map(([k]) => S.libros[k]?.autor)]), generos: new Set(ses.map((x) => S.libros[x.l]?.genero).filter((g) => g && g !== "Otro")), notas: (S.notas || []).filter((n) => dayKey(n.f).startsWith(mes)).length };
}
let B = null;
export async function vBingo(el) {
  el.innerHTML = `<p class="muted"><span class="cargando"></span></p>`; const [d, n] = await Promise.all([api("bingo"), S.notas?.length ? null : api("notas").catch(() => null)]); if (n) S.notas = n.notas; if (!el.isConnected) return;
  B = { mes: d.mes, marcas: [], quita: [], lineas: 0, ...d.datos, el }; pintarBingo();
}
function pintarBingo(k0) {
  const lado = nv() >= 1 ? 5 : 3, l = tablero(B.mes, lado, B.quita), c = contexto(B.mes), on = l.map((x) => (x.a ? x.a(c) : B.marcas.includes(x.k))), li = lineasDe(on, lado), en = new Set(li.flat()), fin = new Date(Number(B.mes.slice(0, 4)), Number(B.mes.slice(5)), 0).getDate(), quedan = B.mes === mesHoy() ? fin - new Date().getDate() : 0;
  B.el.innerHTML = `<div class="row between"><div><h2>Bingo de ${nomMes(B.mes)}</h2><span class="muted small">${li.length ? `${pl(li.length, "línea completa", "líneas completas")}` : "Completa una línea para cantar bingo"} · ${quedan ? `${quedan === 1 ? "queda" : "quedan"} ${pl(quedan, "día", "días")}` : "último día"}</span></div><button class="btn sm" data-bingo-ayuda>Cómo se juega</button></div>
  <div class="bingo n${lado}">${l.map((x, k) => { const cl = `casilla${on[k] ? " on" : ""}${en.has(k) ? " linea" : ""}`; return x.a ? `<div class="${cl}"><span>${x.t}</span><small>${on[k] ? "Hecho" : "Se marca sola"}</small></div>` : `<button class="${cl}" data-casilla="${x.k}" aria-pressed="${on[k]}"><span>${x.t}</span><small>${on[k] ? "Hecho" : "Toca al hacerlo"}</small></button>`; }).join("")}</div>
  ${lado === 3 ? `<p class="muted small" style="margin:0">🔒 En el nivel ${NIVELES[1].n} el tablero crece a 25 casillas.</p>` : ""}${nv() >= 3 ? (B.quita.length ? `<p class="muted small" style="margin:0">Ya cambiaste una casilla este mes.</p>` : `<div><button class="btn sm" data-bingo-cambiar>Cambiar una casilla</button></div>`) : lado === 5 ? `<p class="muted small" style="margin:0">🔒 En el nivel ${NIVELES[3].n} podrás cambiar una casilla al mes.</p>` : ""}`;
  if (k0) B.el.querySelector(`[data-casilla="${k0}"]`)?.focus({ preventScroll: true });
  const lleno = on.every(Boolean); if (li.length < B.lineas) B.lineas = li.length; if (li.length > B.lineas) { B.lineas = li.length; guardarBingo(); vibrar(80); celebracion({ emoji: "✿", titulo: lleno ? "<b>¡Tablero lleno!</b>" : "<b>¡Bingo!</b>", texto: lleno ? "Completaste todas las casillas del mes." : `Llevas ${pl(li.length, "línea", "líneas")} este mes.` }); }
}
const guardarBingo = (k) => api("bingo", { method: "PUT", body: { ...(k ? { k, on: B.marcas.includes(k) } : {}), mes: B.mes, marcas: B.marcas, quita: B.quita, lineas: B.lineas } });

/* ---------- buzón ---------- */
const EST = { nueva: "Recibida", revisando: "La estamos revisando", planeada: "La vamos a hacer", hecha: "¡Ya está hecha!", no: "Por ahora no" };
const pideMencion = (m) => `<fieldset class="legales"><legend>Si hacemos tu mejora, ¿podemos dar las gracias con tu nombre?</legend><label class="check"><input type="radio" name="mencion" value="1" required ${m === 1 ? "checked" : ""}><span>Sí, mencionen a <b>${esc(S.yo.nombre)}</b></span></label><label class="check"><input type="radio" name="mencion" value="0" ${m === 0 ? "checked" : ""}><span>No, prefiero que sea anónimo</span></label></fieldset>`;
export async function vBuzon(el) {
  el.innerHTML = `<p class="muted" style="margin:0;max-width:62ch">¿Qué le falta a Lectómetro? Leemos todas las ideas y aquí ves en qué va la tuya.</p><form class="box stack" id="fSug"><label>Tu idea<textarea class="inp" name="texto" maxlength="1000" required minlength="5" placeholder="Me gustaría que…" style="width:100%;min-height:96px"></textarea></label>${pideMencion()}<div><button class="btn primary" type="submit">Enviar idea</button></div></form><div id="sugs"><span class="cargando"></span></div>`;
  $("#fSug").addEventListener("submit", async (e) => { e.preventDefault(); const f = e.target, b = f.querySelector("[type=submit]"); b.disabled = true; try { await api("sugerencias", { method: "POST", body: { texto: f.texto.value, mencion: f.mencion.value === "1" } }); f.reset(); toast("Gracias. Tu idea ya está en el buzón."); await pintarSugs(); } catch (er) { toast(er.message); } finally { b.disabled = false; } });
  await pintarSugs();
}
async function pintarSugs() {
  const d = await api("sugerencias"), z = $("#sugs"); if (!z) return;
  z.innerHTML = `${d.hechas.length ? `<section class="sec"><h2>Mejoras gracias a ustedes</h2><div class="lista">${d.hechas.map((h) => `<div class="mejora"><b>${esc(h.texto)}</b><span class="muted small">${h.nombre ? `Se hizo gracias a <b class="gracias">${esc(h.nombre)}</b>` : "Se hizo gracias a una persona de la comunidad"} · ${fecha(h.cambio)}</span></div>`).join("")}</div></section>` : ""}
  <section class="sec"><h2>Tus ideas</h2>${d.mias.length ? `<div class="stack">${d.mias.map((s) => `<div class="box stack" style="gap:6px"><div class="row between"><span class="chip ${s.estado === "hecha" ? "terminado" : ""}">${EST[s.estado]}</span><span class="muted small">${fecha(s.creado)}</span></div><p style="margin:0;white-space:pre-wrap">${esc(s.texto)}</p>${s.respuesta ? `<p class="small" style="margin:0"><b>Respuesta:</b> ${esc(s.respuesta)}</p>` : ""}<div class="row between"><label class="check small"><input type="checkbox" data-mencion="${esc(s.id)}" ${s.mencion ? "checked" : ""}> Pueden mencionar mi nombre</label><button class="btn ghost sm danger" data-sug-borrar="${esc(s.id)}">Borrar</button></div></div>`).join("")}</div>` : `<p class="muted" style="margin:0">Aún no mandas ninguna.</p>`}</section>`;
}

/* ---------- tema del mes ---------- */
const muestra = (k) => { const f = FONDOS.find((x) => x.k === k); return f ? `<i class="tira" style="background:${f.m}" aria-hidden="true"></i>` : ""; };
export const cintaTema = () => { const t = S.tema; return t ? `<a class="cinta-tema" data-nav href="/perfil?s=premios">${muestra(t.paleta)}<span><b>${esc(t.titulo)}</b><small>Tema de ${nomMes(t.mes)}</small></span><span class="muted small">Ver y votar</span></a>` : ""; };
/* Solo al cierre del año: del 15 de diciembre al 31 de enero, y se puede quitar */
export function cintaAno() { const d = hoy(), m = d.slice(5), y = m >= "12-15" ? d.slice(0, 4) : m <= "01-31" ? String(Number(d.slice(0, 4)) - 1) : ""; return y && ls.get("lm-ano-visto") !== y && S.lecturas.some((x) => dayKey(x.i).startsWith(y)) ? `<section class="cinta-ano"><div><b>Tu ${y} en libros ya está listo</b><span>Tus horas, tus libros y tu forma de leer.</span></div><div class="row" style="gap:6px"><button class="btn sm" data-ano="${y}">Verlo</button><button class="icon-btn" data-ano-quitar="${y}" aria-label="Quitar este aviso">${IC.cerrar}</button></div></section>` : ""; }
export async function seccionTema(z) {
  if (!z) return;
  const d = await api("temas"); S.tema = d.actual; if (!z.isConnected) return; const t = d.actual, total = d.opciones.reduce((a, o) => a + o.votos, 0), mio = d.opciones.find((o) => o.mio), act = ls.get("lm-fondo", "vino") === t.paleta;
  z.innerHTML = `<h2>Tema de ${nomMes(t.mes)}</h2><div class="tema">${muestra(t.paleta)}<div class="stack" style="gap:4px"><b>${esc(t.titulo)}</b><span class="muted">${esc(t.descr)}</span>${t.por ? `<span class="muted small">Lo propuso ${esc(t.por)}</span>` : ""}</div><button class="btn sm" data-fondo="${t.paleta}" ${act ? "disabled" : ""}>${act ? "Usando sus colores" : "Usar sus colores"}</button></div>
  <h3>Vota por el tema de ${nomMes(d.mes)}</h3>${d.opciones.length ? `<div class="stack" style="gap:8px">${d.opciones.map((o) => `<button class="voto" data-votar="${esc(o.id)}" aria-pressed="${d.voto === o.id}" style="--v:${total ? Math.round((o.votos / total) * 100) : 0}%">${muestra(o.paleta)}<span><b>${esc(o.titulo)}</b><small>${esc(o.descr)}${o.por ? ` · ${esc(o.por)}` : ""}</small></span><em class="num">${pl(o.votos, "voto", "votos")}</em></button>`).join("")}</div>` : `<p class="muted" style="margin:0">Todavía no hay propuestas. Si nadie propone, elegimos uno por ustedes.</p>`}
  ${d.puedo ? `<div><button class="btn sm" data-proponer>${mio ? "Cambiar mi propuesta" : "Proponer un tema"}</button></div>` : `<p class="muted small" style="margin:0">🔒 Lo proponen las personas de nivel ${NIVELES[4].n}. Votar está abierto para todas.</p>`}`; z._d = d;
}
function modalTema(z) {
  const o = z._d.opciones.find((x) => x.mio) || {}, ps = FONDOS.filter((f) => f.marca);
  modal(`<div class="row between"><h2>Tema para ${nomMes(z._d.mes)}</h2>${cierra}</div><form class="stack" id="fTema"><label>Nombre<input class="inp" name="titulo" maxlength="50" required minlength="3" value="${esc(o.titulo || "")}" placeholder="ej. Novelas de carretera" style="width:100%"></label><label>De qué va<input class="inp" name="descr" maxlength="140" value="${esc(o.descr || "")}" style="width:100%"></label><fieldset class="legales"><legend>Colores</legend><div class="paletas">${ps.map((f) => `<label><input type="radio" name="paleta" value="${f.k}" required ${o.paleta === f.k ? "checked" : ""}>${muestra(f.k)}<span>${f.n}</span></label>`).join("")}</div></fieldset><p class="muted small" style="margin:0">Tu nombre se mostrará junto al tema.</p><button class="btn primary" type="submit">Proponer</button></form>`);
  $("#fTema").addEventListener("submit", async (e) => { e.preventDefault(); const f = e.target; try { await api("temas", { method: "POST", body: { titulo: f.titulo.value, descr: f.descr.value, paleta: f.paleta.value } }); cerrar(); toast("Tu tema ya está en la votación."); await seccionTema(z); } catch (er) { toast(er.message); } });
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b || !S.yo) return; const d = b.dataset;
  try {
    if (d.ano) return verResumen(d.ano); if (d.anoCompartir) return compartirAno(d.anoCompartir); if (d.anoQuitar) { ls.set("lm-ano-visto", d.anoQuitar); return b.closest(".cinta-ano").remove(); }
    if ((d.casilla || d.bingoQuita) && B.mes !== mesHoy()) { cerrar(); toast("Empezó un mes nuevo: este es tu tablero."); return vBingo(B.el); }
    if (d.casilla) { const k = d.casilla; B.marcas = B.marcas.includes(k) ? B.marcas.filter((x) => x !== k) : [...B.marcas, k]; pintarBingo(k); return guardarBingo(k); }
    if ("bingoAyuda" in d) return modal(`<div class="row between"><h2>Cómo se juega</h2>${cierra}</div><p style="margin:0">Cada mes tienes un tablero distinto al de tus amistades. Unas casillas se marcan solas con lo que registras; otras las tocas tú cuando las haces.</p><p style="margin:0">Haces bingo al completar una fila, una columna o una diagonal. El día primero empieza un tablero nuevo.</p>`);
    if ("bingoCambiar" in d) { const l = tablero(B.mes, 5, B.quita).filter((x) => x.k !== "libre"); modal(`<div class="row between"><h2>Cambiar una casilla</h2>${cierra}</div><p class="muted small" style="margin:0">Elige la que quieres quitar; sale otra en su lugar. Solo una al mes.</p><div class="lista elige">${l.map((x) => `<button class="persona" data-bingo-quita="${x.k}" style="grid-template-columns:1fr">${x.t}</button>`).join("")}</div>`); return; }
    if (d.bingoQuita) { B.quita = [d.bingoQuita]; cerrar(); pintarBingo(); return guardarBingo(); }
    if (d.sugBorrar) { await api("sugerencias/" + d.sugBorrar, { method: "DELETE" }); return pintarSugs(); }
    if (d.votar) { await api("temas/voto", { method: "POST", body: { id: d.votar } }); toast("Voto guardado. Puedes cambiarlo cuando quieras."); return seccionTema($("#tema")); }
    if ("proponer" in d) return modalTema($("#tema"));
  } catch (er) { toast(er.message); }
});
document.addEventListener("change", async (e) => { const t = e.target; if (t.dataset?.mencion) { try { await api("sugerencias/" + t.dataset.mencion, { method: "PATCH", body: { mencion: t.checked } }); toast("Guardado."); } catch (er) { t.checked = !t.checked; toast(er.message); } } });
