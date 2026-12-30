// LECTOMETRO-WIDGET 4 · dibuja los widgets de Lectómetro en Scriptable.
// Este código es solo tuyo: no lo compartas. Tus amistades copian el suyo en Lectómetro → Perfil → Widgets.
module.exports = async (LLAVE, BASE = "https://lectometro.pages.dev", VIDRIO = false) => {
  const fm = FileManager.local(), ruta = (n) => fm.joinPath(fm.documentsDirectory(), n);
  const C = { papel: "#F4F9FE", tinta: "#4C0C29", gris: "#75505F", linea: "#CDE1F4", calido: "#A8475A", calidoT: "#973F51", bien: "#667436", azul: "#621E3E" };
  // Pantalla transparente o con tinte: iOS deja lo claro claro y lo oscuro oscuro, así que ahí todo va en blanco sobre oscuro
  if (VIDRIO) Object.assign(C, { papel: "#2A1820", tinta: "#FFFFFF", gris: "#DADADA", linea: "#FFFFFF", calido: "#FFFFFF", calidoT: "#FFFFFF", bien: "#FFFFFF", azul: "#FFFFFF" });
  const PASTEL = ["#F0C4AC", "#B9D3C0", "#C4BCE3", "#ADCBE2", "#EBD98E", "#E5B4BF"];
  const TIPOS = { avance: "Avance del libro", portada: "Portada que se revela", hoy: "Hoy y tu racha", calendario: "Calendario de lectura", reto: "Reto del año", cronometro: "Cronómetro con botones" };
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, dur = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const fecha = (k) => (k ? `${Number(k.slice(8))} de ${MESES[Number(k.slice(5, 7)) - 1]}` : null);
  const llano = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  /* ---------- datos ---------- */
  const zona = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } })();
  const pide = async (camino, metodo = "GET", cuerpo = null) => {
    const r = new Request(BASE + camino); r.method = metodo; r.timeoutInterval = 12;
    r.headers = { authorization: "Bearer " + LLAVE, "x-lm": "1", "content-type": "application/json" }; if (cuerpo) r.body = JSON.stringify(cuerpo);
    const d = await r.loadJSON(), st = r.response && r.response.statusCode; if (st !== 200) { const e = new Error((d && d.error) || "Sin respuesta"); e.st = st; throw e; } return d;
  };
  const accion = args.widgetAction && args.widgetAction.id; let D = null, cerrada = false, guardado = false;
  try { D = accion ? await pide("/api/widget/accion?zona=" + encodeURIComponent(zona), "POST", { accion }) : await pide("/api/widget?zona=" + encodeURIComponent(zona)); fm.writeString(ruta("lectometro.json"), JSON.stringify(D)); }
  catch (e) { if (e.st === 401) cerrada = true; else { try { D = JSON.parse(fm.readString(ruta("lectometro.json"))); guardado = !!D; } catch (x) {} } } // sin internet: lo último que se supo
  /* Si eso último es de otro día, hoy empieza en cero, como en la app. La racha de ayer se queda como estaba: quizá leyó después de ese dato */
  const diaDe = (n) => { const h = new Date(), f = new Date(h.getFullYear(), h.getMonth(), h.getDate() + n), z = (x) => String(x).padStart(2, "0"); return `${f.getFullYear()}-${z(f.getMonth() + 1)}-${z(f.getDate())}`; };
  if (guardado && D.dia < diaDe(0)) {
    const h = new Date(), sabe = {}; [...D.mes, ...D.semana].forEach((x) => (sabe[x.d] = x)); const dia = (n) => sabe[diaDe(n)] || { d: diaDe(n), min: 0, meta: D.hoy.meta };
    if (D.dia < diaDe(-1)) D.racha.actual = 0; D.racha.hoy = false; if (D.dia.slice(0, 4) < diaDe(0).slice(0, 4)) { D.reto.hechos = 0; D.reto.lomos = []; }
    D.semana = [...Array(7)].map((_, k) => dia(k - ((h.getDay() + 6) % 7))); D.semanaMin = null; D.mes = [...Array(new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate())].map((_, k) => dia(k + 1 - h.getDate())); D.hoy = dia(0); D.dia = diaDe(0);
  }

  const portadaDe = async (l) => {
    if (!l || !l.portada) return null; const f = ruta("lm-" + String(l.id).replace(/[^\w-]/g, "") + "-" + (l.portada.length % 97) + ".jpg");
    try { if (fm.fileExists(f)) { const i = fm.readImage(f); if (i) return i; } } catch (e) {}
    try { const r = new Request(/^https:/.test(l.portada) ? BASE + "/api/img?u=" + encodeURIComponent(l.portada) : BASE + l.portada); r.timeoutInterval = 12; const i = await r.loadImage(); if (i) { try { fm.writeImage(f, i); } catch (e) {} return i; } } catch (e) {}
    return null;
  };

  /* ---------- pincel ----------
     Cada widget se dibuja dos veces: hoja 0 = fondo (colores y portadas) y hoja 1 = contenido, transparente (texto, anillos, barras).
     Con la pantalla de inicio transparente o con tinte, iOS quita el fondo y deja el contenido en grises: por eso nada importante vive solo en el fondo, y con VIDRIO el fondo es solo papel oscuro.
     En las figuras, «a» es la opacidad en el fondo y «f» en el contenido (0 = no aparece). El mismo color encima de sí mismo no cambia, así que a todo color se ve igual. */
  const TAM = [[932, 170, 364, 382], [896, 169, 360, 379], [844, 158, 338, 354], [812, 155, 329, 345], [736, 157, 348, 357], [667, 148, 321, 324], [568, 141, 292, 311]];
  const alto = Math.max(Device.screenSize().width, Device.screenSize().height), t = TAM.find((x) => alto >= x[0]) || TAM[TAM.length - 1];
  const medidas = { small: [t[1], t[1]], medium: [t[2], t[1]], large: [t[2], t[3]] };
  let g = null, hoja = 0; const cubiertas = {}, col = (c, a = 1) => new Color(c, a);
  const F = { l: (s) => Font.lightSystemFont(s), r: (s) => Font.systemFont(s), m: (s) => Font.mediumSystemFont(s), s: (s) => Font.semiboldSystemFont(s), b: (s) => Font.boldSystemFont(s) };
  const llena = (c, a, f) => { const q = hoja ? f : VIDRIO && c !== C.papel ? 0 : a; if (q) g.setFillColor(col(c, q)); return q > 0; };
  const caja = (x, y, w, h, c, a = 1, f = 0) => { if (llena(c, a, f)) g.fillRect(new Rect(x, y, w, h)); };
  const redonda = (x, y, w, h, r, c, a = 1, f = 0) => { if (!llena(c, a, f)) return; const p = new Path(); p.addRoundedRect(new Rect(x, y, w, h), r, r); g.addPath(p); g.fillPath(); };
  const punto = (x, y, r, c, a = 1, f = 0) => { if (llena(c, a, f)) g.fillEllipse(new Rect(x - r, y - r, r * 2, r * 2)); };
  const filo = (x, y, w, h, r, c, a, grueso = 1) => { if (!hoja) return; const p = new Path(), k = grueso / 2; p.addRoundedRect(new Rect(x + k, y + k, w - grueso, h - grueso), r, r); g.addPath(p); g.setStrokeColor(col(c, a)); g.setLineWidth(grueso); g.strokePath(); };
  /* Las portadas van en el fondo a color; con VIDRIO van en el contenido, donde sí se ven */
  const enPortada = () => hoja === (VIDRIO ? 1 : 0), foto = (i, x, y, w, h) => { if (enPortada()) g.drawImageInRect(i, new Rect(x, y, w, h)); };
  const sombra = (x, y, w, h, c, a) => { if (enPortada()) { g.setFillColor(col(c, a)); g.fillRect(new Rect(x, y, w, h)); } };
  /* Libro visto de lado: lomo + portada en perspectiva. DrawContext no gira imágenes, así que la portada se corta en tiras cada vez más bajas */
  const tiras = (img, alto, n) => [...Array(n)].map((_, k) => { const a = (alto * 2) / 3, d = new DrawContext(); d.size = new Size(a / n, alto); d.opaque = true; d.respectScreenScale = false; d.drawImageInRect(img, new Rect((-k * a) / n, 0, a, alto)); return d.getImage(); });
  const deLado = (l, x, y, w, h, piso = false) => {
    const t = cubiertas[l.id], s = Math.max(3, w * (w / h > 0.45 ? 0.13 : 0.24)), cw = w - s, baja = h * 0.07, sube = piso ? 0 : h * 0.035;
    if (t) { foto(t[0], x, y, s, h); t.forEach((i, k) => { const q = (k + 0.5) / t.length; foto(i, x + s + (cw * k) / t.length, y + baja * q, cw / t.length + (k < t.length - 1 ? 0.5 : 0), h - (baja + sube) * q); }); sombra(x, y, s, h, "#000000", 0.38); sombra(x + s, y, 0.8, h, "#000000", 0.35); sombra(x + s + 0.8, y, 0.8, h, "#FFFFFF", 0.22); }
    else { const n = 24, p = pastel(l.titulo); for (let k = 0; k < n; k++) { const q = (k + 0.5) / n; caja(x + s + (cw * k) / n, y + baja * q, cw / n + (VIDRIO ? 0 : 0.4), h - (baja + sube) * q, p, 1, VIDRIO ? 0.3 : 0); } caja(x, y, s, h, p, 1, VIDRIO ? 0.55 : 0); sombra(x, y, s, h, "#000000", 0.18); }
    if (!hoja) return; const o = new Path(); [[x, y], [x + s, y], [x + w, y + baja], [x + w, y + h - sube], [x + s, y + h], [x, y + h], [x, y]].forEach(([a, b], k) => { const q = new Point(a, b); k ? o.addLine(q) : o.move(q); });
    g.addPath(o); g.setStrokeColor(col(C.tinta, VIDRIO ? 0.6 : 0.35)); g.setLineWidth(0.8); g.strokePath();
  };
  const texto = (s, x, y, w, h, fuente, c, donde = "i") => { if (!hoja) return; g.setFont(fuente); g.setTextColor(col(c)); donde === "c" ? g.setTextAlignedCenter() : donde === "d" ? g.setTextAlignedRight() : g.setTextAlignedLeft(); g.drawTextInRect(String(s), new Rect(x, y, w, h)); };
  const cabe = (s, ancho, tam, lineas = 1) => { const n = Math.floor((ancho / (tam * 0.51)) * lineas * (lineas > 1 ? 0.92 : 1)); s = String(s || ""); return s.length > n ? s.slice(0, Math.max(1, n - 1)).trim() + "…" : s; };
  const renglones = (s, ancho, tam) => (String(s).length * tam * 0.51 > ancho ? 2 : 1);
  const ceja = (s, x, y, w = 200) => texto(String(s).toUpperCase(), x, y, w, 14, F.b(10), C.calidoT);
  const racha = (n, der, y) => texto(`🔥 ${n}`, der - 70, y - 2, 70, 18, F.s(13), C.tinta, "d");
  const anillo = (cx, cy, r, grueso, p, c, base = C.linea) => {
    const trazo = (q, color, a = 1) => { const path = new Path(), n = Math.max(2, Math.ceil(90 * q)); for (let k = 0; k <= n + (q >= 1 ? 1 : 0); k++) { const a = -Math.PI / 2 + 2 * Math.PI * q * (k / n), pt = new Point(cx + r * Math.cos(a), cy + r * Math.sin(a)); k ? path.addLine(pt) : path.move(pt); } g.addPath(path); g.setStrokeColor(col(color, a)); g.setLineWidth(grueso); g.strokePath(); };
    if (hoja || !VIDRIO) trazo(1, base, hoja ? 0.3 : 1); if (!hoja) return; p = Math.max(0, Math.min(1, p)); if (p <= 0) return; trazo(p, c);
    if (p < 1) [0, p].forEach((q) => { const a = -Math.PI / 2 + 2 * Math.PI * q; punto(cx + r * Math.cos(a), cy + r * Math.sin(a), grueso / 2, c, 0, 1); });
  };
  const mezcla = (a, b, q) => "#" + [1, 3, 5].map((k) => Math.round(parseInt(a.substr(k, 2), 16) * (1 - q) + parseInt(b.substr(k, 2), 16) * q).toString(16).padStart(2, "0")).join("");
  const fondoTarjeta = (x, y, w, h) => {
    if (VIDRIO) return caja(x, y, w, h, C.papel);
    const n = Math.ceil(w / 2); for (let k = 0; k < n; k++) { const q = k / (n - 1); caja(x + (w * k) / n, y, w / n + 0.7, h, q < 0.5 ? mezcla("#CFE3F6", "#F6FAFE", q * 2) : mezcla("#F6FAFE", "#F2DCE1", (q - 0.5) * 2)); }
    const m = Math.ceil(h / 2); for (let k = 0; k < m; k++) { const q = k / (m - 1); if (q > 0.35) caja(x, y + (h * k) / m, w, h / m + 0.7, "#E9BFC8", 0.5 * ((q - 0.35) / 0.65)); }
  };
  const pastel = (s) => PASTEL[[...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 6];
  const tapa = (l, x, y, h) => { const w = (h * 2) / 3; [6, 4, 2].forEach((k) => redonda(x - k / 2, y + k, w + k, h, 5, "#000000", 0.06)); deLado(l, x, y, w, h); if (!cubiertas[l.id]) texto(l.titulo, x + w * 0.13 + 5, y + 12, w * 0.87 - 9, h - 26, F.s(Math.max(7, h / 13)), C.tinta); };

  const librero = (chico) => { const leyendo = D.libros.slice(0, chico ? 1 : 2), hechos = D.reto.lomos.map((l) => ({ id: l.id, titulo: l.t, p: l.p, portada: l.c })).filter((l) => !leyendo.some((x) => x.id === l.id)); return { leyendo, hechos: hechos.slice(-(chico ? 6 : 22)) }; };

  /* ---------- widgets: cada uno se dibuja dentro de su recuadro ---------- */
  const pct = (l) => Math.min(1, l.pag / Math.max(1, l.paginas)), cien = (l) => Math.round(pct(l) * 100) + "%";
  const dib = {
    avance(x, y, w, h, l, img) {
      fondoTarjeta(x, y, w, h); const m = 16;
      if (w > h * 1.5) {
        const ch = h - m * 2, cw = (ch * 2) / 3, tw = w - m * 3 - cw, r2 = renglones(l.titulo, tw, 19), tl = r2 > 1 ? 17 : 19; tapa(l, x + w - m - cw, y + m, ch);
        ceja("Voy leyendo", x + m, y + m); texto(cabe(l.titulo, tw, 19, 2), x + m, y + m + 13, tw, 23 * r2, F.l(tl), C.tinta); texto(cabe(l.autor, tw, 12), x + m, y + m + (r2 > 1 ? 54 : 38), tw, 16, F.r(12), C.gris);
        const R = 24, cx = x + m + 27, cy = y + h - m - 27; anillo(cx, cy, R, 6.5, pct(l), C.calido, "#D5DFEA"); texto(cien(l), cx - 27, cy - 8, 54, 18, F.m(13), C.tinta, "c");
        texto(`pág. ${l.pag} de ${l.paginas}`, x + m + 65, cy - 17, tw - 62, 17, F.m(13), C.tinta); texto(l.llegada ? `Terminas el ${fecha(l.llegada)}` : l.faltaMin ? `≈ ${dur(l.faltaMin)} para terminar` : `Faltan ${pl(l.paginas - l.pag, "página", "páginas")}`, x + m + 65, cy + 1, tw - 60, 28, F.r(11), C.gris);
      } else {
        tapa(l, x + m, y + m, 66); const cx = x + w - m - 28, cy = y + m + 30; anillo(cx, cy, 25, 7, pct(l), C.calido, "#D5DFEA"); texto(cien(l), cx - 28, cy - 8, 56, 18, F.m(14), C.tinta, "c");
        const tw = w - m * 2, r2 = renglones(l.titulo, tw, 14); texto(cabe(l.titulo, tw, 14, 2), x + m, y + h - m - 14 - 17 * r2, tw, 18 * r2, F.m(14), C.tinta); texto(`pág. ${l.pag} de ${l.paginas}`, x + m, y + h - m - 13, tw, 15, F.r(11), C.gris);
      }
    },
    portada(x, y, w, h, l, img) {
      const q = pct(l), ih = (w * 3) / 2, dy = y; if (img) foto(img, x, dy, w, ih); else { caja(x, y, w, h, pastel(l.titulo)); texto(l.titulo, x + 16, y + 18, w - 32, h - 40, F.s(18), C.tinta, "c"); }
      if (q < 1) { if (VIDRIO) sombra(x, y + h * q, w, h * (1 - q) + 1, "#000000", 0.62); else caja(x, y + h * q, w, h * (1 - q) + 1, C.papel, 0.87); if (q > 0) caja(x, y + h * q - 1, w, 2.5, C.calido, 1, 1); }
      redonda(x + w - 68, y + h - 40, 56, 27, 13.5, "#1B1F26", 0.62); texto(cien(l), x + w - 68, y + h - 36, 56, 20, F.s(15), "#FFFFFF", "c");
    },
    anilloHoy(cx, cy, r, tam) { const q = D.hoy.min / Math.max(1, D.hoy.meta); anillo(cx, cy, r, 9, q, q >= 1 ? C.bien : C.azul); texto(D.hoy.min, cx - r, cy - tam * 0.78, r * 2, tam * 1.25, F.l(tam), C.tinta, "c"); texto(`de ${D.hoy.meta} min`, cx - r, cy + tam * 0.42, r * 2, 14, F.r(10), C.gris, "c"); },
    hoy(x, y, w, h) {
      caja(x, y, w, h, C.papel); const m = 16;
      if (w > h * 1.5) {
        const r = (h - m * 2) / 2 - 5; dib.anilloHoy(x + m + r + 5, y + h / 2, r, 32); const bx = x + m * 2 + r * 2 + 14, bw = x + w - m - bx; ceja("Tu semana", bx, y + m); racha(D.racha.actual, x + w - m, y + m);
        texto(dur(D.semanaMin != null ? D.semanaMin : D.semana.reduce((a, d) => a + d.min, 0)), bx, y + m + 15, bw, 28, F.l(22), C.tinta); dib.barras(bx, y + m + 48, bw, h - m * 2 - 48);
      } else { ceja("Hoy", x + m, y + m); racha(D.racha.actual, x + w - m, y + m); const r = (h - m * 2 - 24) / 2 - 5; dib.anilloHoy(x + w / 2, y + h - m - r - 4, r, 30); }
    },
    barras(x, y, w, h) {
      const tope = Math.max((D.semana[0].meta * 5) / 4, ...D.semana.map((d) => d.min)), e = 6, bw = (w - e * 6) / 7, bh = h - 14;
      D.semana.forEach((d, k) => { const hoy = d.d === D.dia, v = Math.max(3, (bh * d.min) / tope), bx = x + k * (bw + e); redonda(bx, y + bh - v, bw, v, Math.min(3, v / 2), hoy ? C.calido : d.min >= d.meta ? C.azul : d.min ? "#D9A5B0" : C.linea, 1, hoy ? 1 : d.min >= d.meta ? 0.7 : d.min ? 0.45 : 0.25); texto("LMMJVSD"[k], bx - 4, y + bh + 2, bw + 8, 12, hoy ? F.b(9) : F.r(9), hoy ? C.tinta : C.gris, "c"); });
    },
    mes(x, y, w, h) {
      ceja(MESES[Number(D.dia.slice(5, 7)) - 1], x, y); racha(D.racha.actual, x + w, y); const cw = w / 7, y0 = y + 18, [a, m0] = D.dia.split("-").map(Number), hueco = (new Date(a, m0 - 1, 1).getDay() + 6) % 7, filas = Math.ceil((hueco + D.mes.length) / 7), ch = (h - 32) / filas, r = Math.min(cw, ch) / 2 - 0.4;
      [..."LMMJVSD"].forEach((l, k) => texto(l, x + k * cw, y0, cw, 12, F.s(9), C.gris, "c"));
      D.mes.forEach((d, k) => { const p = hueco + k, cx = x + (p % 7) * cw + cw / 2, cy = y0 + 14 + Math.floor(p / 7) * ch + ch / 2, lleno = d.min >= d.meta, hoy = d.d === D.dia; if (hoy) filo(cx - r - 1.6, cy - r - 1.6, r * 2 + 3.2, r * 2 + 3.2, r + 0.8, C.calidoT, 1, 1.6); if (lleno) punto(cx, cy, r, C.bien, 1, 0.4); else if (d.min) punto(cx, cy, r, C.bien, 0.15, 0.15); texto(k + 1, cx - cw / 2, cy - 6.5, cw, 14, d.min || hoy ? F.b(10) : F.m(10), lleno && !VIDRIO ? C.papel : d.d > D.dia ? "#A5A9B0" : C.tinta, "c"); });
    },
    calendario(x, y, w, h) {
      caja(x, y, w, h, C.papel); const m = 16; if (w <= h * 1.5) return dib.mes(x + m, y + m, w - m * 2, h - m * 2);
      const cw = h - m * 2; dib.mes(x + m, y + m, cw, cw); const sx = x + m * 2 + cw + 8, sw = x + w - m - sx, leidos = D.mes.filter((d) => d.min).length, total = D.mes.reduce((a, d) => a + d.min, 0);
      [[leidos, leidos === 1 ? "día leído" : "días leídos"], [dur(total), "este mes"], [D.racha.mejor, "tu mejor racha"]].forEach(([v, s], k) => { const yy = y + m + k * (cw / 3); texto(v, sx, yy, sw, 27, F.l(21), C.tinta); texto(s, sx, yy + 24, sw, 14, F.r(11), C.gris); });
    },
    /* El librero: los terminados, los que estás leyendo (más anchos y con su cinta) y los lugares que faltan */
    reto(x, y, w, h) {
      caja(x, y, w, h, C.papel); const m = 16, R = D.reto, iw = w - m * 2, { leyendo, hechos } = librero(w <= h * 1.5), chico = w <= h * 1.5, e = 3, hay = hechos.length + leyendo.length, total = Math.min(chico ? 7 : 24, R.sin ? hay : Math.max(R.n, hay)), base = y + h - m - 24, tope = base - (y + m + 24);
      const lee = Math.min(tope * 0.58, iw / 3), lw = Math.min(27, (iw - e * (total - 1) - lee * leyendo.length) / Math.max(1, total - leyendo.length)); let bx = x + m;
      ceja(`${R.sin ? "Tu" : "Reto"} ${D.dia.slice(0, 4)}`, x + m, y + m); texto(R.sin ? String(R.hechos) : chico ? `${R.hechos}/${R.n}` : `${R.hechos} de ${R.n}`, x + w - m - 90, y + m - 2, 90, 18, F.m(13), C.tinta, "d");
      hechos.forEach((l) => { const v = tope * Math.min(1, 0.74 + l.p / 2400); deLado(l, bx, base - v, lw, v, true); bx += lw + e; });
      leyendo.forEach((l) => { deLado(l, bx, base - tope, lee, tope, true); caja(bx + lee * 0.74, base - tope + 3, 5, 15, VIDRIO ? "#FFFFFF" : "#A8475A", 0, 1); bx += lee + e; });
      for (let k = hay; k < total; k++) { const v = tope * (0.6 + ((k * 37) % 28) / 100); redonda(bx, base - v, lw, v, 2, C.linea); redonda(bx + 1, base - v + 1, lw - 2, v, 1.5, C.papel); filo(bx, base - v, lw, v, 2, C.linea, 0.55); bx += lw + e; }
      redonda(x + m, base, iw, 4, 2, C.calido, 0.6, 0.5); texto(!chico && leyendo.length ? cabe(`Leyendo ${leyendo[0].titulo}`, iw, 12) : R.sin ? (R.hechos === 1 ? "libro terminado" : "libros terminados") : R.hechos >= R.n ? "¡Reto cumplido!" : `${pl(R.n - R.hechos, "libro", "libros")} más${chico ? "" : " y lo logras"}`, x + m, y + h - m - 14, iw, 16, F.r(12), C.gris);
    },
    vacio(x, y, w, h, a, b) { caja(x, y, w, h, C.papel); ceja("Lectómetro", x + 16, y + 16); texto(a, x + 16, y + h - 74, w - 32, 26, F.l(19), C.tinta); texto(b, x + 16, y + h - 48, w - 32, 34, F.r(11), C.gris); },
  };
  const lienzo = (w, fam, pinta) => {
    const [W, H] = medidas[fam], dibuja = (k) => { hoja = k; g = new DrawContext(); g.size = new Size(W, H); g.opaque = !k; g.respectScreenScale = true; pinta(W, H); return g.getImage(); };
    w.backgroundImage = dibuja(0); w.setPadding(0, 0, 0, 0); const i = w.addImage(dibuja(1)); i.centerAlignImage(); i.applyFittingContentMode();
  };

  /* ---------- cronómetro: corre en vivo y se controla desde el widget ---------- */
  const boton = (fila, t, id, fuerte, url) => { const b = fila.addStack(); b.backgroundColor = col(C.tinta, fuerte ? 0.16 : 0.07); if (fuerte) { b.borderColor = col(C.tinta); b.borderWidth = 1.5; } b.cornerRadius = 15; b.setPadding(7, 14, 7, 14); b.centerAlignContent(); const x = b.addText(t); x.font = F.s(13); x.textColor = col(C.tinta); x.lineLimit = 1; if (id && typeof b.setAction === "function") b.setAction(t, { id }); else b.url = url || BASE + "/leer"; };
  const cronometro = (w, fam) => {
    const a = D.activa, l = (a && D.libros.find((x) => x.id === a.libro)) || D.libros[0], izq = (s, f, c, n = 1) => { const x = w.addText(s); x.font = f; x.textColor = col(c); x.lineLimit = n; x.leftAlignText(); return x; };
    w.backgroundColor = col(C.papel); w.setPadding(16, 16, 14, 16); w.url = BASE + "/leer";
    izq((a ? (a.corriendo ? "● Leyendo" : "En pausa") : "Listo para leer").toUpperCase(), F.b(10), C.calidoT); w.addSpacer(null);
    if (a && a.corriendo) { const d = w.addDate(new Date(a.desde - a.acum * 1000)); d.applyTimerStyle(); d.font = F.l(fam === "medium" ? 38 : 32); d.textColor = col(C.tinta); d.lineLimit = 1; d.minimumScaleFactor = 0.6; d.leftAlignText(); }
    else if (a) { const s = Math.floor(a.acum), z = (n) => String(n).padStart(2, "0"); izq(s >= 3600 ? `${Math.floor(s / 3600)}:${z(Math.floor((s % 3600) / 60))}:${z(s % 60)}` : `${Math.floor(s / 60)}:${z(s % 60)}`, F.l(fam === "medium" ? 38 : 32), C.gris); }
    izq(l.titulo, F.l(a ? 13 : 17), a ? C.gris : C.tinta, a ? 1 : 2); if (!a) izq(`pág. ${l.pag} de ${l.paginas}`, F.r(11), C.gris); w.addSpacer(null);
    const f = w.addStack(); f.spacing = 8; if (!a) boton(f, "Empezar", "iniciar", true); else { boton(f, a.corriendo ? "Pausar" : "Seguir", "pausa", true); if (fam === "medium") boton(f, "Terminar", null, false); }
  };

  /* ---------- armar ---------- */
  const arma = async (tipo, fam) => {
    const w = new ListWidget(); w.refreshAfterDate = new Date(Date.now() + (D && D.activa && D.activa.corriendo ? 5 : 20) * 60e3);
    if (/^accessory/.test(fam)) {
      const l = D && D.libros[0], di = (s, f) => { const x = w.addText(s); x.font = f; x.lineLimit = 1; x.minimumScaleFactor = 0.7; return x; };
      if (!D) di("Lectómetro", F.s(12)); else if (fam === "accessoryInline") di(`🔥 ${D.racha.actual} · ${D.hoy.min}/${D.hoy.meta} min`, F.r(12));
      else if (fam === "accessoryCircular") { w.addAccessoryWidgetBackground = true; const a = di(tipo === "hoy" || !l ? String(D.hoy.min) : cien(l), F.s(16)), b = di(tipo === "hoy" || !l ? "min" : "leído", F.r(9)); a.centerAlignText(); b.centerAlignText(); }
      else { di(l ? l.titulo : "¿Qué sigue?", F.s(14)); if (l) di(`pág. ${l.pag} de ${l.paginas} · ${cien(l)}`, F.r(12)); di(`🔥 ${pl(D.racha.actual, "día", "días")} · hoy ${D.hoy.min} min`, F.r(12)); }
      w.url = BASE + "/leer"; return w;
    }
    if (!medidas[fam]) fam = "large"; const l = D && D.libros[0];
    if (!D) { lienzo(w, fam, (a, b) => dib.vacio(0, 0, a, b, cerrada ? "Vuelve a conectar" : "Sin conexión", cerrada ? "En Lectómetro: Perfil → Widgets → copia tu código otra vez." : "Se actualiza solo cuando haya internet.")); w.url = BASE + "/perfil?s=widgets"; return w; }
    if (!l && ["avance", "portada", "cronometro"].includes(tipo)) { lienzo(w, fam, (a, b) => dib.vacio(0, 0, a, b, "¿Qué sigue?", "Elige tu próximo libro.")); w.url = BASE + "/buscar"; return w; }
    if (tipo === "cronometro" && fam !== "large") { cronometro(w, fam); return w; }
    const img = l && ["avance", "portada", "cronometro"].includes(tipo) ? await portadaDe(l) : null;
    if (img && tipo !== "portada") cubiertas[l.id] = tiras(img, 420, 28);
    if (tipo === "reto") { const { leyendo, hechos } = librero(fam === "small"), fin = Date.now() + 9000; for (const x of [...leyendo, ...hechos.reverse()]) { if (Date.now() > fin) break; const i = await portadaDe(x); if (i) cubiertas[x.id] = tiras(i, 240, leyendo.includes(x) ? 16 : 8); } } // las que no alcancen a bajar salen la próxima vez
    lienzo(w, fam, (W, H) => {
      if (fam !== "large") return dib[tipo](0, 0, W, H, l, img);
      if (tipo === "portada") return dib.portada(0, 0, W, H, l, img);
      const m = medidas.medium[1], abajo = H - m; if (tipo === "avance" || tipo === "cronometro") { dib.avance(0, 0, W, m, l, img); dib.calendario(0, m, W, abajo); } else { dib[tipo](0, 0, W, m, l, img); dib[tipo === "hoy" ? "calendario" : "hoy"](0, m, W, abajo); }
    });
    w.url = BASE + ({ avance: "/libro/" + (l && l.id), portada: "/libro/" + (l && l.id), hoy: "/leer", calendario: "/perfil", reto: "/biblioteca?s=leidos" }[tipo] || "/leer"); return w;
  };
  const cual = (p) => { p = llano(p); return Object.keys(TIPOS).find((k) => p && (k.startsWith(p) || p.startsWith(k))) || { racha: "hoy", semana: "hoy", mes: "calendario", libro: "avance", temporizador: "cronometro" }[p] || "avance"; };

  /* «portada: hábitos»: después del tipo, cualquier parte del título elige el libro entre los que estás leyendo. Si no hay ninguno así, sale el de siempre */
  const elige = (p) => {
    const limpio = (t) => llano(t).replace(/[^a-z0-9ñ]+/g, " ").trim(), k = cual(p), [, ...resto] = limpio(p).split(" "); if (!D || k === "cronometro" || !resto.length || limpio(p) === limpio(TIPOS[k])) return k;
    const i = D.libros.findIndex((l) => { const t = " " + limpio(l.titulo); return resto.every((x) => t.includes(" " + x)); }); if (i > 0) D.libros.unshift(...D.libros.splice(i, 1)); return k;
  };

  if (config.runsInWidget) { Script.setWidget(await arma(elige(args.widgetParameter), config.widgetFamily || "small")); return; }
  // Al tocar ▶ dentro de Scriptable: vista previa
  const a = new Alert(), ks = Object.keys(TIPOS); a.title = D ? `¡Conectado, ${D.nombre}!` : cerrada ? "Tu código ya no sirve" : "Sin conexión";
  a.message = D ? "Toca uno para verlo. Para ponerlo: mantén presionada tu pantalla de inicio → Editar → Agregar widget → Scriptable. Luego edita el widget y en Parameter escribe su nombre: " + ks.join(", ") + "." : cerrada ? "En Lectómetro abre Perfil → Widgets y copia tu código otra vez." : "Revisa tu internet e intenta de nuevo.";
  if (D) ks.forEach((k) => a.addAction(TIPOS[k])); a.addCancelAction("Listo"); const n = await a.presentSheet(); if (n < 0 || !D) return;
  const v = await arma(ks[n], ks[n] === "portada" ? "small" : "medium"); ks[n] === "portada" ? await v.presentSmall() : await v.presentMedium();
};
