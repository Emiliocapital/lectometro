// Lectómetro · todo lo que un widget necesita, ya calculado, en una sola respuesta
import { local, zonaValida } from "./avisos.js";
const DIA = 864e5;
const NIVELES = [["Principiante", 0], ["Intermedio", 600], ["Avanzado", 2000], ["Maestro", 5000], ["Legendario", 10000]];
const masDia = (k, n) => new Date(Date.parse(k + "T00:00:00Z") + n * DIA).toISOString().slice(0, 10);
const metaEn = (h, d, act) => { let v = h.length ? h[0][1] : act; for (const [x, m] of h) if (x <= d) v = m; return v || 20; };

export async function resumenWidget(env, u, tz, ahora = Date.now()) {
  if (!zonaValida(tz)) tz = "America/Mexico_City";
  const [lec, est, act] = await env.DB.batch([
    env.DB.prepare("SELECT x.book_id, x.i, x.s, MAX(x.p1-x.p0,0) p, l.ppp FROM lecturas x JOIN libros l ON l.id=x.book_id WHERE x.user_id=? ORDER BY x.i").bind(u.id),
    env.DB.prepare("SELECT e.book_id, e.estado, e.pag, e.ini, e.fin, l.titulo, l.autor, l.paginas, l.ppp, l.portada FROM estantes e JOIN libros l ON l.id=e.book_id WHERE e.user_id=? AND e.estado<>'lista'").bind(u.id),
    env.DB.prepare("SELECT * FROM activas WHERE user_id=?").bind(u.id),
  ]);
  const L = lec.results, E = est.results, a = act.results[0] || null, hoy = local(ahora, tz), meta = u.meta_diaria || 20;
  let hist = []; try { hist = JSON.parse(u.metas || "[]") || []; } catch {}
  const min = {}, ult = {}; let xp = 0, pal = 0, mp = 0;
  L.forEach((x) => { const d = local(x.i, tz).dia; min[d] = (min[d] || 0) + (x.s > 0 ? x.s / 60 : (x.p * (x.ppp || 250)) / 230); ult[x.book_id] = Math.max(ult[x.book_id] || 0, x.i); xp += x.s / 60 + x.p; if (x.p > 0 && x.s > 30 && (x.p * (x.ppp || 250)) / (x.s / 60) <= 1000) { pal += x.p * (x.ppp || 250); mp += x.s / 60; } });
  const leidos = E.filter((e) => e.estado === "terminado"); xp = Math.round(xp + leidos.length * 100);
  const cumple = (d) => (min[d] || 0) >= metaEn(hist, d, meta);
  let racha = cumple(hoy.dia) ? 1 : 0; for (let k = masDia(hoy.dia, -1); cumple(k); k = masDia(k, -1)) racha++;
  let mejor = 0, corre = 0, prev = null; Object.keys(min).filter(cumple).sort().forEach((d) => { corre = prev && masDia(prev, 1) === d ? corre + 1 : 1; mejor = Math.max(mejor, corre); prev = d; });
  let ni = 0; NIVELES.forEach(([, m], k) => { if (xp >= m) ni = k; }); const sig = NIVELES[ni + 1];
  const ppm = mp ? pal / mp : 0, rec = L.filter((x) => x.i >= ahora - 14 * DIA), pagsRec = rec.reduce((t, x) => t + x.p, 0), ritmo = rec.length ? pagsRec / Math.max(3, Math.min(14, (ahora - rec[0].i) / DIA)) : 0;
  const libro = (e) => { const f = Math.max(0, e.paginas - (e.pag || 0)), n = ritmo >= 0.5 ? Math.max(1, Math.ceil(f / ritmo)) : 0; return { id: e.book_id, titulo: e.titulo, autor: e.autor, pag: e.pag || 0, paginas: e.paginas, portada: e.portada || "", faltaMin: ppm && f ? Math.round((f * (e.ppp || 250)) / ppm) : null, llegada: n && n <= 730 ? local(ahora + n * DIA, tz).dia : null }; };
  const leyendo = E.filter((e) => e.estado === "leyendo").sort((x, y) => (ult[y.book_id] || y.ini || 0) - (ult[x.book_id] || x.ini || 0)); if (a) leyendo.sort((x, y) => (y.book_id === a.book_id) - (x.book_id === a.book_id));
  const lunes = masDia(hoy.dia, -((hoy.dow + 6) % 7)), dia = (d) => ({ d, min: Math.round(min[d] || 0), meta: metaEn(hist, d, meta) });
  const mes = hoy.dia.slice(0, 7), nMes = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0)).getUTCDate();
  let reto = 12; try { reto = JSON.parse(u.widgets || "[]").find((w) => w.t === "reto")?.n || 12; } catch {}
  const deAnio = leidos.filter((e) => e.fin && local(e.fin, tz).dia.slice(0, 4) === hoy.dia.slice(0, 4)).sort((x, y) => x.fin - y.fin);
  return {
    ahora, dia: hoy.dia, nombre: String(u.nombre || "").split(" ")[0], hoy: { min: Math.round(min[hoy.dia] || 0), meta: metaEn(hist, hoy.dia, meta) },
    racha: { actual: racha, mejor, hoy: cumple(hoy.dia) }, nivel: { n: NIVELES[ni][0], i: ni, xp, pct: sig ? (xp - NIVELES[ni][1]) / (sig[1] - NIVELES[ni][1]) : 1, falta: sig ? sig[1] - xp : 0, sig: sig?.[0] || null },
    libros: leyendo.slice(0, 6).map(libro), semana: [...Array(7)].map((_, k) => dia(masDia(lunes, k))), mes: [...Array(nMes)].map((_, k) => dia(`${mes}-${String(k + 1).padStart(2, "0")}`)),
    reto: { n: reto, hechos: deAnio.length, lomos: deAnio.slice(-24).map((e) => ({ t: e.titulo, p: e.paginas })) },
    activa: a ? { libro: a.book_id, desde: a.desde, acum: a.acum, corriendo: !!a.corriendo } : null,
  };
}
