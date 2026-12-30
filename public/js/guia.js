// Lectómetro · guía para poner los widgets en iPhone: cuatro escenas dibujadas con el motor propio
import { bucle, curva, parte } from "./motor.js";
const OSC = "#1F2430", CLA = "#F4F5F7", AZUL = "#2F6FDE";
const ringBook = (g, x, y, w, h, v) => { g.caja(x, y, w, h, 14, g.T.papel); g.caja(x + w - 40, y + 10, 30, 44, 4, g.T.vino); g.caja(x + w - 36, y + 14, 22, 36, 2, g.T.rosa, 0.5); g.txt("VOY LEYENDO", x + 11, y + 15, 6.5, "#973F51", { w: 700 }); g.txt("Hábitos", x + 11, y + 29, 12, g.T.ink, { fam: "Fraunces, Georgia, serif", w: 400 }); g.aro(x + 25, y + h - 21, 12, 1, "#E5DCCB", 4); if (v > 0) g.aro(x + 25, y + h - 21, 12, 0.63 * v, g.T.vino, 4); g.txt(Math.round(63 * v) + "%", x + 44, y + h - 21, 11, g.T.ink, { w: 700 }); };
const ESCENAS = {
  /* 1. instalar */
  instalar: [4600, (g, p) => { g.tel("#fff", () => {
    g.txt("App Store", 70, 48, 13, "#111", { w: 700 }); g.icono(72, 72, 54, OSC, "{ }"); g.txt("Scriptable", 136, 86, 13, "#111", { w: 700 }); g.txt("Gratis", 136, 103, 10, "#777");
    const b = curva(parte(p, 0.4, 0.72)), listo = p > 0.74; if (p < 0.38) g.boton(136, 114, 66, 24, "Obtener", "#E8EEF9", AZUL, g.tocado(p, 0.34)); else if (!listo) { g.aro(150, 126, 10, 1, "#DDE3EE", 3); g.aro(150, 126, 10, b, AZUL, 3); } else g.boton(136, 114, 66, 24, "Abrir", AZUL, "#fff");
    [0, 1, 2].forEach((k) => g.caja(72 + k * 50, 158, 44, 88, 8, ["#EDEFF3", "#E4E8EF", "#EDEFF3"][k])); [262, 274, 286].forEach((y, k) => g.caja(72, y, [134, 118, 90][k], 5, 2.5, "#E7E9EE"));
  }); g.dedo(p, [[0.08, 236, 250], [0.34, 170, 126, 1], [0.62, 212, 210]]); }],
  /* 2. copiar */
  copiar: [4600, (g, p) => { const ok = p > 0.42, v = curva(parte(p, 0.44, 0.66)); g.tel(g.T.cielo, () => {
    g.libroI(70, 38, 22); g.txt("Lectómetro", 98, 50, 11, g.T.ink, { w: 600 }); g.txt("Widgets", 70, 80, 20, g.T.ink, { fam: "Fraunces, Georgia, serif", w: 400 }); g.caja(68, 100, 140, 96, 12, g.T.papel);
    [0, 1, 2, 3, 4, 5].forEach((k) => g.caja(80, 114 + k * 12, [92, 108, 70, 100, 84, 54][k], 5, 2.5, k % 2 ? "#D9B8C2" : "#B9C6DD")); g.boton(68, 210, 140, 34, ok ? "✓ Copiado" : "Copiar mi código", ok ? "#4F5B28" : g.T.vino, "#fff", g.tocado(p, 0.38));
  }); if (v > 0) { const y = 150 - v * 34; g.c.save(); g.c.translate(138 + v * 74, y); g.c.rotate(v * 0.16); g.caja(-34, -24, 68, 48, 8, "#fff"); g.aro(0, 0, 0.01, 1, "#fff"); [0, 1, 2].forEach((k) => g.caja(-24, -13 + k * 11, [46, 34, 40][k], 5, 2.5, k % 2 ? "#D9B8C2" : "#B9C6DD")); g.c.restore(); } g.dedo(p, [[0.06, 230, 290], [0.38, 150, 228, 1], [0.7, 196, 280]]); }],
  /* 3. pegar y correr */
  pegar: [7600, (g, p) => { const ed = p > 0.17, menu = p > 0.38 && p < 0.5, cod = parte(p, 0.5, 0.62), fin = curva(parte(p, 0.77, 0.86)); g.tel(CLA, () => {
    if (!ed) { g.txt("Scripts", 70, 52, 18, "#111", { w: 700 }); g.txt("+", 202, 50, 24, AZUL, { al: "center", w: 500 }); [0, 1].forEach((k) => g.caja(68 + k * 72, 76, 66, 60, 12, ["#D8DCE6", "#E4E7EE"][k])); return; }
    g.caja(56, 8, 164, 306, 0, "#fff"); g.txt("Untitled Script", 138, 46, 10, "#111", { al: "center", w: 700 }); g.txt("▶", 202, 296, 17, AZUL, { al: "center" }); g.caja(56, 278, 164, 1, 0, "#E3E5EA");
    [...Array(11)].forEach((_, k) => { const a = parte(cod, k / 13, k / 13 + 0.16); if (a) g.caja(70 + (k % 4 === 2 ? 10 : 0), 68 + k * 17, [120, 96, 74, 110, 128, 60, 104, 88, 116, 70, 48][k] * a, 6, 3, ["#C9A0AE", "#A9B7D3", "#C6CBA0"][k % 3]); });
    if (menu) { const e = curva(parte(p, 0.38, 0.41)); g.caja(100, 128, 76, 32, 9, OSC, e); g.txt("Pegar", 138, 145, 12, "#fff", { al: "center", w: 600, a: e }); }
    if (fin) { g.caja(56, 8, 164, 306, 0, "#000", 0.3 * fin); const y = 122 + (1 - fin) * 40; g.caja(72, y, 132, 88, 16, "#fff", fin); g.txt("¡Conectado!", 138, y + 32, 14, "#111", { al: "center", w: 700, a: fin }); g.aro(138, y + 62, 11, fin, "#4F5B28", 3); if (fin > 0.6) g.linea([[133, y + 62], [137, y + 66], [144, y + 58]], "#4F5B28", 3); }
  }); g.dedo(p, [[0.03, 236, 160], [0.14, 202, 50, 1], [0.24, 138, 170], [0.33, 138, 184, 1], [0.38, 138, 184], [0.47, 138, 146, 1], [0.58, 190, 230], [0.72, 202, 296, 1], [0.8, 232, 300]]); }],
  /* 4. ponerlo en la pantalla */
  poner: [8800, (g, p) => { const mueve = p > 0.15 && p < 0.93, hoja = curva(parte(p, 0.27, 0.33)) * (1 - curva(parte(p, 0.43, 0.48))), puesto = curva(parte(p, 0.45, 0.52)), cfg = curva(parte(p, 0.6, 0.66)) * (1 - curva(parte(p, 0.82, 0.86))), lleno = curva(parte(p, 0.86, 0.96)); g.tel("#9AA7C0", () => {
    g.caja(56, 8, 164, 306, 0, "#DDECFA", 0.35); const col = ["#E5A3AD", "#667436", "#EACE94", "#434F70", "#D9828D", "#83854E", "#621E3E", "#C6C954"];
    col.forEach((f, k) => { const x = 70 + (k % 4) * 35, y = 150 + Math.floor(k / 4) * 42, j = mueve ? Math.sin(p * 330 + k * 2) * 0.05 : 0; g.c.save(); g.c.translate(x + 14, y + 14); g.c.rotate(j); g.caja(-14, -14, 28, 28, 7, f); g.c.restore(); });
    if (mueve) { g.boton(66, 34, 48, 20, "Editar", "rgba(255,255,255,.85)", g.T.ink, g.tocado(p, 0.24)); }
    if (puesto) { const x = 69, y = 62, w = 138, h = 76; g.c.save(); g.c.translate(x + w / 2, y + h / 2); const e = 0.7 + puesto * 0.3; g.c.scale(e, e); g.c.translate(-x - w / 2, -y - h / 2); if (lleno) ringBook(g, x, y, w, h, lleno); else { g.caja(x, y, w, h, 14, OSC); g.txt("{ }", x + w / 2, y + 30, 20, "#fff", { al: "center", w: 700 }); g.txt("Elige un script", x + w / 2, y + 54, 9, "#C7CCD8", { al: "center" }); } g.c.restore(); }
    if (hoja > 0) { const y = 314 - 200 * hoja; g.caja(56, y, 164, 220, 18, "#fff"); g.txt("Agregar widget", 138, y + 20, 10, "#777", { al: "center", w: 600 }); g.caja(72, y + 36, 132, 26, 8, "#ECEEF2"); g.txt("Scriptable", 84, y + 50, 11, "#111"); g.icono(76, y + 76, 32, OSC, "{ }"); g.txt("Scriptable", 118, y + 92, 12, "#111", { w: 600 }); g.boton(78, y + 128, 120, 30, "+ Agregar widget", AZUL, "#fff", g.tocado(p, 0.42)); }
    if (cfg > 0) { g.caja(56, 8, 164, 306, 0, "#000", 0.28 * cfg); const y = 160 + (1 - cfg) * 150; g.caja(66, y, 144, 118, 18, "#fff"); g.txt("Scriptable", 138, y + 18, 11, "#111", { al: "center", w: 700 }); g.caja(76, y + 34, 124, 30, 8, "#F0F1F5"); g.txt("Script", 84, y + 50, 10, "#111"); g.txt(p > 0.75 ? "Untitled Script" : "Elegir", 194, y + 50, 9.5, AZUL, { al: "right", w: 600 }); g.caja(76, y + 72, 124, 30, 8, "#F0F1F5"); g.txt("Parameter", 84, y + 88, 10, "#111"); g.txt("avance", 194, y + 88, 9.5, "#999", { al: "right" }); }
  }); g.dedo(p, [[0.02, 236, 270], [0.1, 138, 270, 1], [0.15, 138, 270], [0.24, 90, 44, 1], [0.33, 190, 200], [0.42, 138, 257, 1], [0.5, 190, 210], [0.58, 138, 100, 1], [0.67, 160, 180], [0.74, 180, 210, 1], [0.81, 226, 70, 1], [0.9, 238, 250]]); }],
};
export const PASOS = [["instalar", "Instala Scriptable"], ["copiar", "Copia tu código"], ["pegar", "Toca +, pega y toca ▶"], ["poner", "Agrega el widget y elige tu script"]];
const DICE = { instalar: "App Store: tocar Obtener en Scriptable.", copiar: "En Lectómetro: tocar Copiar mi código.", pegar: "En Scriptable: tocar el signo más, mantener presionada la hoja en blanco, tocar Pegar y tocar el triángulo. Debe decir Conectado.", poner: "En la pantalla de inicio: mantener presionado, Editar, Agregar widget, Scriptable. Luego tocar el widget y en Script elegir Untitled Script." };
export const guiaHTML = (boton) => `<ol class="guia">${PASOS.map(([k, t], i) => `<li><canvas data-guia="${k}" width="280" height="330" role="img" aria-label="${DICE[k]}"></canvas><b><i>${i + 1}</i>${t}</b>${boton[k] || ""}</li>`).join("")}</ol>`;
export const animarGuia = (el) => el.querySelectorAll("[data-guia]").forEach((z) => bucle(z, ESCENAS[z.dataset.guia][1], ESCENAS[z.dataset.guia][0]));
