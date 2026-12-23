// Lectómetro · Perfil → Panel: uso de la app. Solo existe para la cuenta que administra.
import { $, esc, fmtN, pl, ago, fecha, S, api, avatar } from "./base.js";

const QUE = { registro: ["creó su cuenta", "✨"], entrar: ["inició sesión", "→"], recuperar: ["recuperó su acceso", "↺"], descarga: ["descargó la app de Mac", "↓"], widget: ["conectó un widget", "▦"], instalar: ["instaló la app web", "+"] };
const nombres = (() => { try { return new Intl.DisplayNames(["es"], { type: "region" }); } catch { return null; } })();
const pais = (c) => { try { return c && c !== "—" ? nombres?.of(c) || c : "Sin dato"; } catch { return c; } };
const corta = (d) => { const [a, m, x] = d.split("-").map(Number); return new Date(a, m - 1, x).toLocaleDateString("es-MX", { day: "numeric", month: "short" }); };

/* Una medida por gráfica, con su propia escala; el detalle sale al pasar o tocar */
function barras(titulo, vals, dias, uno, varios, nota = "") {
  const max = Math.max(1, ...vals), tot = vals.reduce((a, b) => a + b, 0), pico = vals.indexOf(max);
  return `<figure class="p-graf"><figcaption><b>${titulo}</b><span class="muted small">${nota || pl(tot, uno, varios) + " en 30 días"}</span></figcaption><div class="p-bar" role="img" aria-label="${titulo}${nota ? "" : `: ${tot} en 30 días`}; el día más alto, ${corta(dias[pico])}, con ${max}">${vals.map((v, k) => `<span tabindex="0" style="--v:${((v / max) * 100).toFixed(1)}%" data-t="${corta(dias[k])}: ${pl(v, uno, varios)}"><i class="${v ? "" : "cero"}"></i></span>`).join("")}</div><div class="p-eje"><span>${corta(dias[0])}</span><span>Hoy</span></div></figure>`;
}
function reparto(titulo, l, nombre = (x) => x) {
  const max = Math.max(1, ...l.map((x) => x.n)); return `<div><h3>${titulo}</h3>${l.length ? l.map((x) => `<div class="p-rep"><span>${esc(nombre(x.valor))}</span><i style="--v:${((x.n / max) * 100).toFixed(1)}%"></i><b class="num">${fmtN(x.n)}</b></div>`).join("") : `<p class="muted small" style="margin:0">Aún sin datos.</p>`}</div>`;
}
let D = null;
const filas = (q = "") => { const l = D.personas.filter((p) => `${p.nombre} ${p.usuario}`.toLowerCase().includes(q.toLowerCase())); return l.length ? l.map((p) => `<tr><td><span class="p-quien">${avatar(p, "sm")}<span><b>${esc(p.nombre)}</b><small>@${esc(p.usuario)}</small></span></span></td><td>${p.visto ? ago(p.visto) : "—"}</td><td>${p.entro ? ago(p.entro) : "—"}</td><td>${fecha(p.creado)}</td><td>${p.pais ? esc(pais(p.pais)) : "—"}</td><td>${esc(p.disp || "—")}</td><td class="num">${p.descargas || "—"}</td><td class="num">${p.widgets || "—"}</td><td>${esc(p.ref || "—")}</td></tr>`).join("") : `<tr><td colspan="9" class="muted">Nadie coincide.</td></tr>`; };

export async function vPanel(el) {
  el.innerHTML = `<p class="muted"><span class="cargando"></span></p>`; D = await api("admin"); if (!el.isConnected) return; const t = D.totales, g = D.github;
  const dato = (n, v, s) => `<div><span>${n}</span><b>${v}</b><span>${s}</span></div>`;
  el.innerHTML = `<div class="stats">${dato("Cuentas", fmtN(t.cuentas), `${pl(t.nuevas7 || 0, "nueva", "nuevas")} en 7 días`)}${dato("Activas hoy", fmtN(t.hoy || 0), `${fmtN(t.act7 || 0)} en 7 días`)}${dato("Visitas", fmtN(t.visitas7), `7 días · ${fmtN(t.visitasHoy)} hoy`)}${dato("Descargas para Mac", fmtN(t.descargas.total), `${fmtN(t.descargas.conCuenta)} con cuenta`)}${dato("Con widgets", fmtN(t.conWidget), pl(t.conWidget, "persona", "personas"))}${g?.descargas != null ? dato("GitHub", fmtN(g.estrellas), `estrellas · ${pl(g.copias, "copia", "copias")} · ${pl(g.descargas, "descarga", "descargas")}`) : dato("Con recordatorios", fmtN(t.conAvisos), pl(t.conAvisos, "persona", "personas"))}</div>
  <div class="p-grafs">${barras("Visitas a la portada", D.series.visitas, D.dias, "visita", "visitas")}${barras("Personas activas por día", D.series.activas, D.dias, "persona", "personas", `hasta ${pl(Math.max(0, ...D.series.activas), "persona", "personas")} en un día`)}</div>
  <section class="sec"><h2>De dónde llegan <span class="muted small">· visitas de 30 días</span></h2><div class="p-reps">${reparto("Sitio", D.grupos.ref, (x) => (x === "directo" ? "Directo o enlace" : x))}${reparto("País", D.grupos.pais, pais)}${reparto("Dispositivo", D.grupos.disp)}</div></section>
  <section class="sec"><h2>Lo más reciente</h2>${D.ultimos.length ? `<ul class="p-act">${D.ultimos.map((e) => { const [q, i] = QUE[e.tipo] || [e.tipo, "·"]; return `<li><i aria-hidden="true">${i}</i><span><b>${e.nombre ? esc(e.nombre) : ["descarga", "instalar"].includes(e.tipo) ? "Alguien sin cuenta" : "Una cuenta ya borrada"}</b> ${q}<small>${[e.disp, e.pais && pais(e.pais), e.ref && "desde " + e.ref].filter(Boolean).map(esc).join(" · ")}</small></span><time class="muted small">${ago(e.t)}</time></li>`; }).join("")}</ul>` : `<p class="muted" style="margin:0">Aquí verás registros, entradas y descargas conforme pasen.</p>`}</section>
  <section class="sec"><div class="row between"><h2>Personas <span class="muted num small">${D.personas.length}</span></h2>${D.personas.length > 8 ? `<input class="inp" id="pQ" type="search" placeholder="Buscar" aria-label="Buscar persona" style="width:200px">` : ""}</div><div class="p-tabla"><table><thead><tr>${["Persona", "Última vez", "Inició sesión", "Se registró", "País", "Dispositivo", "Descargas", "Widgets", "Llegó de"].map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody id="pFilas">${filas()}</tbody></table></div></section>
  <p class="muted small" style="max-width:70ch">Este panel solo lo ves tú. No muestra lecturas, notas ni mensajes de nadie, y no se guarda la dirección IP. De quien descarga sin tener cuenta solo se sabe país y tipo de dispositivo; GitHub nunca dice quién descargó, solo cuántas veces.</p>`;
}
document.addEventListener("input", (e) => { if (e.target.id === "pQ") $("#pFilas").innerHTML = filas(e.target.value.trim()); });
