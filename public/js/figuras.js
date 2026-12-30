// Lectómetro · figuras de la meta diaria. Cada una se completa con la variable CSS --av (0 a 1); sus animaciones están en styles.css
// svg(id, tono): contenido de un viewBox de 120 × 120 · mini(tono): versión ya completa, de 24 × 24
export const FIGURAS = {
bebida: {
  k: "bebida",
  n: "Bebida",
  d: "Se sirve mientras lees.",
  uno: "taza", varios: "tazas",
  tonos: [
    ["cafe", "Café", { a: "#A8754F", b: "#CFA57B", c: "#F9ECDA", d: "#8A5C40" }],
    ["matcha", "Matcha", { a: "#9DB978", b: "#BAD097", c: "#F3F7E3", d: "#7E9E5C" }],
    ["jamaica", "Jamaica", { a: "#C4536C", b: "#DB7E91", c: "#F9CBD0", d: "#F0A45D" }],
    ["limonada", "Limonada", { a: "#F0DE84", b: "#F7ECB0", c: "#FFFDEB", d: "#9CC069" }],
  ],
  listo: (t) => ({ cafe: "Tu café está servido.", matcha: "Tu matcha está servido.", jamaica: "Tu agua de jamaica está servida.", limonada: "Tu limonada está servida." })[t] || "Tu bebida está servida.",
  svg: (id, t) => {
    const frio = t === "jamaica" || t === "limonada";
    const tinta = 'stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
    const linea = (d, w, x) => `<path d="${d}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
    // el nivel sube 50 unidades: de y=95 (vacío) a y=45 (88 % del interior)
    const nivel = `<g clip-path="url(#${id}-v)"><g style="opacity:clamp(0, calc(var(--av) * 40), 1);transform:translateY(calc((1 - var(--av)) * 50px))"><g class="m">`;
    // la elipse de la superficie se angosta igual que el fondo del vaso
    const ancho = '<g style="transform:scale(min(calc(.4 + var(--av) * 2.6), calc(.79 + var(--av) * .27), calc(.92 + var(--av) * .08)));transform-origin:50px 45px">';
    const fin = "</g></g></g></g>";
    const cuerpo = "M19 38C19 60 21 78 25 90C27.2 96.6 29.4 100.3 33.4 102.8C37.6 105.4 43.5 106.3 50 106.3C56.5 106.3 62.4 105.4 66.6 102.8C70.6 100.3 72.8 96.6 75 90C79 78 81 60 81 38";
    const libro = "M41 67.6c3-1.7 6-1.7 9 .5 3-2.2 6-2.2 9-.5v12c-3-1.7-6-1.7-9 .5-3-2.2-6-2.2-9-.5zM50 68.1v12";
    const atras = `<clipPath id="${id}-v"><path d="M21.8 38A28.2 7.6 0 0 1 78.2 38C78.2 58 76.4 74 73 84C70 92.5 62 97 50 97C38 97 30 92.5 27 84C23.6 74 21.8 58 21.8 38Z"/></clipPath>
<ellipse cx="54" cy="107.5" rx="36" ry="4" fill="var(--ink)" opacity=".08"/>
<path class="vi" d="M81 49C88 45.5 105 47 105 64C105 81 90 88.5 76.2 88.5L78 80.8C87 80.8 97 74.5 97 64.5C97 56 88 54.5 81 57Z" fill="var(--p4)" ${tinta}/>
${linea("M91 51.6C97.5 52.6 101 57 101 63.5", 2, 'class="br" stroke="#fff"')}
<path class="vi" d="${cuerpo}A31 8.5 0 0 0 19 38Z" fill="var(--p4)"/>
<path d="M19 38A31 8.5 0 0 1 81 38" fill="none" ${tinta}/>
<g stroke="var(--ink)" opacity=".32">${linea("M66 87.6q3.8-.9 6-2.4M66.8 75.5q4-1 6.8-2.6M68 63.2q4.2-1 7.2-2.8", 1.3, "")}${linea("M22 45A28 7.8 0 0 0 78 45", 1.3, 'stroke-dasharray=".1 4.4"')}${frio ? "" : linea(libro, 1.3, "")}</g>`;

    const grano = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="5" ry="3.4" fill="var(--fd)" stroke="var(--ink)" stroke-width="1.2"/>${linea("M-4 .4C-2-1.6 2 1.8 4-.4", 1.2, 'stroke="var(--fc)" opacity=".75"')}</g>`;
    const caliente = () => `${t === "cafe" ? grano(43.5, 91.2, -22) + grano(55.5, 91.6, 18) + grano(49.5, 87, -8) : `<path d="M34.5 92C38 90.5 42.5 86 48.5 86C55 86 60 90.5 65 91.5C60 97 40 97.5 34.5 92Z" fill="var(--fa)"/>${linea("M43 90.7q3-2.3 6-2.1M56 92.6h.1M39.5 93.2h.1", 1.4, 'stroke="var(--fc)" opacity=".8"')}`}
${nivel}<path d="M5 45h90v70H5z" fill="var(--fa)"/>${ancho}
<path class="o" d="M10 39H90V48C78 52 74 58 66 58.6C58 59.2 55 62.5 46 61.5C38 60.6 36 57.5 29 56.5C22 55.5 17 51 10 48Z" fill="var(--fb)" opacity=".5"/>
<path class="o i" d="M10 39H90V41C80 44 76 49.5 66 52.2C60 54 56 53 51 54C46 55 43 52.6 38 53C31 53.5 22 48 10 41Z" fill="var(--fc)"/>
<g fill="var(--fc)"><circle cx="34" cy="57" r="1.5"/><circle cx="65" cy="57.2" r="1.9"/><circle cx="69.3" cy="55.2" r="1.2"/></g>
<g style="transform:translateY(calc(5px * (1 - clamp(0, calc(var(--av) * 2.8), 1))))"><ellipse cx="50" cy="39.5" rx="28" ry="7.8" fill="var(--fb)"/>
<g class="p">${t === "cafe" ? '<path d="M50 44.6C44.5 42 39.6 40 39.6 37C39.6 34.9 42 33.9 44.5 33.9C47.2 33.9 49.2 35 50 36.5C50.8 35 52.8 33.9 55.5 33.9C58 33.9 60.4 34.9 60.4 37C60.4 40 55.5 42 50 44.6Z" fill="var(--fc)"/>' : `<path d="M36.5 41.8C39 34.5 52 31.8 65 35.3C60 43.4 47 46.6 36.5 41.8Z" fill="var(--fc)"/>${linea("M32.5 43.6C40 40.8 49 38.4 58.5 37M43.6 40L47.2 36.3M50.3 38.4L54.4 35.5M46.3 39.3L51.8 41.7", 1.2, 'stroke="var(--fa)"')}`}</g></g>${fin}`;

    const popote = "M42 89L60.6 28.5Q62 24 66.2 22L75.5 17.5";
    const cubo = (x, y, r, dx, tope) => `<g style="transform:translate(calc(var(--av) * ${dx}px), calc(-1px * max(0, var(--av) * 50 - ${tope})))"><g class="h"><g transform="translate(${x} ${y}) rotate(${r})"><rect x="-6.5" y="-6.5" width="13" height="13" rx="3.2" fill="#fff" fill-opacity=".62" stroke="#2F3846" stroke-opacity=".4" stroke-width="1.3"/>${linea("M-3.3 .6v-2.4q0-1.5 1.5-1.5h2.4", 1.5, 'stroke="#fff"')}</g></g></g>`;
    const tubo = (c, w, x) => `<path d="${popote}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x || ""}/>`;
    const R = (r, g) => `${(r * Math.cos(g * Math.PI / 180)).toFixed(1)} ${(r * Math.sin(g * Math.PI / 180)).toFixed(1)}`;
    const gajos = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const g = i * 45 + 12; return `M${R(2.4, g)}L${R(7.7, g - 15)}Q${R(9, g)} ${R(7.7, g + 15)}Z`; }).join("");
    const pulpa = t === "jamaica" ? "#F9BF78" : "#C6DE8C";
    const rodaja = `<g class="p r"><g transform="translate(20 32.5)"><circle r="12.4" fill="var(--fd)" ${tinta}/><circle r="10" fill="#FFF8E8"/><path d="${gajos}" fill="${pulpa}" stroke="${pulpa}" stroke-width="1" stroke-linejoin="round"/></g></g>`;
    const menta = t === "limonada" ? `<g class="p" style="transform-origin:47px 38px"><g stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"><path d="M47 39C41 40.5 36.5 37 35.5 29.5C42.5 28 47.5 32 47 39Z" fill="#93C48C"/><path d="M47 39C46 31.5 50 27 57 27C57.5 34.5 53.5 39 47 39Z" fill="#93C48C"/><path d="M47 39C40 35 38.5 26.5 43.5 19.5C51 24 52.5 32.5 47 39Z" fill="#AFD8A2"/></g>${linea("M46.5 35.5C45.7 31.5 44.9 28 44.3 25.5M43.5 36L40.5 33.3M50 36L53 32", 1.2, 'stroke="#5E9160"')}</g>` : "";
    const fria = () => `${nivel}<path d="M5 45h90v70H5z" fill="var(--fa)"/>${ancho}<ellipse cx="50" cy="45" rx="28" ry="7.8" fill="var(--fb)"/>${linea("M31 45.5q5 2.3 11 2.6M62 41.5q5 .4 9 2", 1.2, 'class="o" stroke="var(--fc)" opacity=".8"')}${fin}
${menta}${cubo(49.5, 73.5, 28, 0, 29.5)}${tubo("var(--ink)", 7.6)}${tubo("#FFFAF0", 4.2)}${tubo("var(--fd)", 4.2, 'stroke-dasharray="4 4.2" stroke-dashoffset="1"')}<ellipse cx="75.7" cy="17.4" rx="1.3" ry="3" transform="rotate(-26 75.7 17.4)" fill="#FFFAF0" stroke="var(--ink)" stroke-width="1.5"/>
${cubo(43, 86.5, -10, -7.5, 12)}${cubo(57.5, 85.5, 14, 9, 13.5)}
${nivel}${ancho}<path d="M-60 45H22A28 7.8 0 0 0 78 45H160V220H-60Z" fill="var(--fa)" opacity=".6"/>${linea("M22 45A28 7.8 0 0 0 78 45", 1.3, 'stroke="var(--fc)" opacity=".9"')}${fin}${rodaja}`;

    const frente = `<g clip-path="url(#${id}-v)"><path d="M78.2 42C77.8 60 76.4 74 73 84C70 92.5 62 97 50 97C62 93.5 68.5 86 70.6 74C72.2 62 74.5 50 78.2 42Z" fill="#2F3846" opacity=".12"/>${frio ? "" : linea(libro, 1.5, 'stroke="#fff" transform="translate(.7 .8)" style="opacity:clamp(.2, calc((var(--av) - .36) * 1.7), .66)"')}</g>
${linea("M22 42.5C22.6 60 23.9 74.5 27 84C30 92.5 38 97 50 97C62 97 70 92.5 73 84C76.1 74.5 77.4 60 78 42.5", 1.2, 'stroke="var(--ink)" opacity=".3"')}
<g class="br" stroke="#fff">${linea("M27.5 53C28 65 29.2 73 31.4 81M33.8 87.2l.9 1.5", 3, "")}${linea("M39 101.4Q50 103.6 61 101.4", 2, "")}</g>
<path d="${cuerpo}A31 8.5 0 0 1 19 38Z" fill="none" ${tinta}/>`;
    const vapor = `<g class="v" fill="var(--fb)"><path d="M36 28C27 21.5 40 17 34.5 10.5C45 16.5 31.5 22 36 28Z"/><path d="M50.5 26C39.5 19.5 54.5 13.5 48.5 6.5C60.5 13 45 19.5 50.5 26Z"/><path d="M64 28C55 21.5 68 17 62.5 10.5C73 16.5 59.5 22 64 28Z"/></g>`;
    return atras + (frio ? fria() : caliente()) + frente + (frio ? "" : vapor);
  },
  mini: (t) => {
    const frio = t === "jamaica" || t === "limonada", i = 'stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"';
    return `<path d="M16.5 11.5c3-.8 5 .5 5 2.8s-2 3.9-5.8 3.9" fill="none" ${i}/>${frio ? `<path d="M9.5 12L12.8 3l3-1.3" fill="none" ${i}/>` : `<path d="M8.5 6c-1.6-1.4 1.2-2.4 0-4.2M13 6c-1.6-1.4 1.2-2.4 0-4.2" fill="none" stroke="var(--fb)" stroke-width="1.5" stroke-linecap="round"/>`}<path d="M4.5 9.5c0 4 .4 6.8 1.2 9 .7 2 2 3 5 3s4.3-1 5-3c.8-2.2 1.2-5 1.2-9z" fill="var(--fa)" ${i}/><ellipse cx="10.7" cy="9.5" rx="6.2" ry="1.9" fill="var(--f${frio ? "b" : "c"})" ${i}/>${frio ? `<circle cx="5" cy="8" r="3.3" fill="var(--fd)" ${i}/>` : ""}`;
  },
},

flor: (() => {
// Flor en maceta: crece el tallo, abren las hojas y después 12 pétalos, uno por uno, como las horas del reloj.
// Todo lo de la flor se dibuja con su centro en 0,0; los pétalos apuntan hacia arriba y el CSS los gira a su hora (--i).
return (() => {
  const f = (n) => String(+n.toFixed(1)).replace(/^(-?)0\./, "$1.");
  const une = (l) => l.join(" ").replace(/ -/g, "-");
  const pares = (s) => s.split(" ").map((p) => p.split(",").map(Number));
  // Pétalo simétrico: se da la mitad izquierda como «x,radio», de la base a la punta.
  const sim = (s) => {
    const h = pares(s), q = [...h, ...h.slice(0, -1).reverse().map(([a, b]) => [-a, b])].map(([a, b]) => f(a) + " " + f(-b));
    return "M" + q[0] + "C" + une(q.slice(1)) + "Z";
  };
  // Rueda de n lóbulos en un solo trazo: medio lóbulo como «fracción de ángulo,radio», del valle (-1) a la punta (0).
  const rueda = (n, perfil, c = "C", giro = 0, x = 0, y = 0) => {
    const h = 180 / n, m = pares(perfil), t = [...m, ...m.slice(0, -1).reverse().map(([k, r]) => [-k, r])], q = [];
    const pt = (a, r) => f(x + r * Math.sin(a * Math.PI / 180)) + " " + f(y - r * Math.cos(a * Math.PI / 180));
    for (let i = 0; i < n; i++) for (const [k, r] of t.slice(1)) q.push(pt(giro + (2 * i + k) * h, r));
    return "M" + pt(giro - h, m[0][1]) + c + une(q) + "Z";
  };
  const puntos = (r, n, x = "") => `<circle${x} r="${r}" stroke-dasharray="0 ${(2 * Math.PI * r / n).toFixed(2)}"/>`;
  const SEIS = [0, 1, 2, 3, 4, 5];

  const FLORES = {
    dalia: {
      p: sim("-3,9 -6,13 -8.8,18.5 -8.3,24.5 -8,29.5 -3,31.5 0,35.5"),
      pd: `<path d="M0-35.5C-2-32.8-4.8-31.2-6.8-29.4-4.6-29.8-1.8-29.6 0-27.6 1.8-29.6 4.6-29.8 6.8-29.4 4.8-31.2 2-32.8 0-35.5Z" fill="var(--fc)"/><path d="M0-22V-30.5" stroke="var(--fb)" stroke-width="1.4"/>`,
      q: sim("-2.6,8 -4.4,10 -6.4,13.5 -6,17.5 -5.6,21 -2,22.5 0,25.5"), qd: `<path d="M0-15V-20.5" stroke="#C25C82" stroke-width="1.3"/>`,
      f1: "var(--fa)", f2: "var(--fa)", f3: "#E07FA2",
      o: `<path d="${rueda(8, "-1,9.4 -1,11.6 -.55,13.2 0,13.8")}" fill="var(--o1)" stroke-width="1.5"/><path d="${rueda(5, "-1,5 -1,7 -.55,8.2 0,8.8", "C", 36)}" fill="var(--o2)" stroke-width="1.3"/><circle r="2.6" fill="var(--o3)" stroke-width="1.3"/>`,
      verde: "--o1:#B9D0A0;--o2:#CFE0B4;--o3:#E6EFCF", madura: "--o1:#CC6488;--o2:#E07FA2;--o3:var(--fd)",
      hoja: ["M0 0C2.5-7 8-11.5 13-13L13.5-11.8C17-14.8 21-15.8 24.5-15.2L24.5-13.9C27.5-15 30.5-15.2 34-14.6 32.5-11 30.5-8.2 28-6L26.6-6.4C24-2.2 20 .8 16 1.9L15 .8C10.5 3 4 2.4 0 0Z", "M0 0C10-3.5 20-9 31-13.6 29.5-10.5 28-8 26-6 23-2.2 19 .2 15.5 1 10.5 2 5 1.4 0 0Z", "M0 0C10-3.5 19-8.4 27.5-12"],
      maceta: ["#DDA27E", "#C5845F", "#F1CDB2"], dibujo: `<path d="M50.5 104l3.2-3.6 3.2 3.6 3.1-3.6 3.1 3.6 3.2-3.6 3.2 3.6" stroke="#FBEFE2" stroke-width="1.5"/>`,
      ala: ["#F0A04E", "#F6C184"],
    },
    girasol: {
      p: sim("-2.8,10 -5.2,14 -7,19 -6.3,24.5 -5.6,29.5 -2,32 0,36"),
      pd: `<path d="M-3-11C-3.6-16-1.4-20 0-24 1.4-20 3.6-16 3-11Z" fill="var(--fb)"/><path d="M0-22V-29.5" stroke="var(--fb)" stroke-width="1.4"/>`,
      f1: "var(--fa)", f2: "var(--fa)", f3: "var(--fb)", detras: 1,
      o: `<circle r="13.5" fill="var(--o1)"/><circle r="6.5" fill="var(--o2)" stroke="none"/><g stroke="var(--o3)" stroke-width="1.8">${puntos(10.4, 18)}${puntos(6.9, 12)}${puntos(3.4, 6)}</g>`,
      verde: "--o1:#C3D6A2;--o2:#D9E6BE;--o3:#8FAE78", madura: "--o1:var(--fd);--o2:#A8754E;--o3:#4B3021",
      hoja: ["M0 0C2-1.5 3-3 3.2-5 4-12.5 13-18 22-16 27-14.9 31-15 35-16.6 33-6.5 25 3.6 14.5 4 9 4.2 5.5 2 3.8-1Z", "M3-2C13-5 23-11 33-15 30.5-6.5 23.5 2.6 14.5 3 9.5 3.2 6 1.2 3-2Z", "M0 0C11-3.5 20-9 29-13.6M12-4.6C12.5-7.5 14-10 16.5-12"],
      maceta: ["#F6F0E4", "#D5DEE6", "#FFFFFF"], dibujo: `<path d="M50 104q2.5-4.4 5 0 2.5-4.4 5 0 2.5-4.4 5 0 2.5-4.4 5 0" stroke="#5B83AE" stroke-width="1.5"/>`,
    },
    margarita: {
      p: sim("-2.6,8 -4.4,13 -6.6,21 -6.2,28.5 -5.9,33.4 -3,35.8 0,35.8"),
      pd: `<path d="M-3-10C-4-13-4.4-15-4.6-17-3-15.6-1.6-15 0-15S3-15.6 4.6-17C4.4-15 4-13 3-10Z" fill="var(--fb)"/><path d="M-1.9-15L-2.3-26M1.9-15L2.2-22" stroke="var(--fb)" stroke-width="1.3"/>`,
      f1: "var(--fa)", f2: "#EEF1F5",
      o: `<circle r="10.5" fill="var(--o1)"/><g stroke="var(--o3)" stroke-width="1.7">${puntos(7, 12)}${puntos(3.2, 6)}</g>`,
      verde: "--o1:#DCE6B0;--o3:#A9BF7E", madura: "--o1:var(--fd);--o3:#CB8D2C",
      hoja: ["M0 0C4-3 5-6 7-8.5 9-12 13.5-12.4 15.5-10.4 17-14.2 22-15.2 24.5-12.8 27-15.6 32.5-15.4 34-11.8 35-8 31.5-5 28.5-6 27.5-2 22.5-1 20-3 17.5.6 12.5 1.2 10.5-1 7.5 1.6 3 1.6 0 0Z", "", "M0 0C9-3 18-7 28-10.6"],
      maceta: ["#8FAFCB", "#6F92B2", "#C2D6E6"], dibujo: `<path d="M51 100h.01M56 104h.01M60.5 99.8h.01M65 103.6h.01M69 100h.01" stroke="#F7F4EC" stroke-width="1.9"/>`,
      ala: ["#8FBBDD", "#C0DAEC"],
    },
    violeta: {
      p: sim("-2.6,7 -4.4,12 -10,16.5 -10,25.5 -10,32.5 -4.6,36.5 0,33"),
      pd: `<path d="M-2.8-8C-4.6-12-6-16-5.4-21.5-4-19-3-17.6-2.2-16.8-1.6-20-1-23 0-26.5 1-23 1.6-20 2.2-16.8 3-17.6 4-19 5.4-21.5 6-16 4.6-12 2.8-8Z" fill="var(--fb)"/><path d="M-7.2-25.5C-7.2-29-5.8-31-3.6-31.3" stroke="var(--fc)" stroke-width="1.4"/>`,
      f1: "var(--fa)", f2: "#8A73C2",
      o: `<path d="${rueda(6, "-1,6.5 -1,8.4 -.55,9.6 0,9.8")}" fill="var(--o1)" stroke-width="1.5"/><circle r="3.9" fill="var(--o2)" stroke-width="1.4"/>`,
      verde: "--o1:#DDE8C4;--o2:#B9D0A0", madura: "--o1:#FBF6EA;--o2:var(--fd)",
      hoja: ["M0 0C2.5-1.5 4-3 4.6-5 4.2-12 11-17.2 18.5-16 24.5-15 28.5-13.5 32.5-13.8 32-5.5 26 3 17 3.6 11 4 6.5 1.2 4.6-2Z", "M3.6-2.2C13-4.5 22-9.5 30.5-12.7 29.5-5.5 24.5 2 17 2.6 11.5 3 7 .8 3.6-2.2Z", "M0 0C10-3 19-8 27-11.4M12.5-4C12-7 13-10 15-12"],
      maceta: ["#E9CB86", "#D0AB5E", "#F9EBC4"], dibujo: `<path d="M52 99.5l.6 5.8M57.3 99.5l.2 5.8M62.7 99.5l-.2 5.8M68 99.5l-.6 5.8" stroke="#FBF3DD" stroke-width="1.5"/>`,
      ala: ["#F4D477", "#FBE9B0"],
    },
  };
  const doble = (d) => `<path d="${d}"/><path d="${d}" transform="scale(-1 1)"/>`;
  const mariposa = ([a, b]) => `<g class="al"><g fill="${b}">${doble("M.8.6C4 .4 8.8.6 10 3.4 11 6.6 8 10 5.2 9.2 2.6 8.4 1.2 5 .8 2.4Z")}</g><g fill="${a}">${doble("M.8-1.2C2.6-7.4 8.2-12.2 12.8-11.8 14.8-11.6 14-8 12.6-5.2 11.8-3.4 11.6-1.8 10.4-.6 7.8 1.2 3.4 1 .8.8Z")}</g><g stroke-width="1.2">${doble("M3.4-2C6-3.6 8.4-6 10-8.6M3.6-1.2C6-1.8 8-2.6 9.6-3.8")}</g></g><path d="M0-3.2V5.8" stroke-width="2.4"/><path d="M0-3.8C-.4-7-1.6-9-3.6-10M0-3.8C.4-7 1.6-9 3.6-10" stroke-width="1.2"/>`;
  const ABEJA = `<g class="al" fill="#E3EDF4"><path d="M1-4.6C-5.4-9.4-5.4-16.4-1-16.5 3.4-16.5 4.4-9.8 2.6-4.8Z"/><path d="M3-4.8C3.4-11 8-15.6 11.2-13.4 14.2-11.2 9.8-5.5 4.6-4Z"/></g><path d="M-8 .4C-8-4.2-3-5.6 1.6-5.4 7-5 10.6-2.4 12.2.8 10.2 4 6 6 1.2 6-4 6-8 4.6-8 .4Z" fill="#F4C65C"/><path d="M-.6-4.8C.4-2 .4 2.4-.6 5.4M4.8-4.4C5.8-2 5.8 2.4 4.8 5" stroke="#2F3846" stroke-width="2.6"/><path d="M-6.6-3C-7.6-5.8-9-7-10.8-7.2M-4.6-4.2C-4.8-6.8-5.8-8.6-7.4-9.2" stroke-width="1.2"/><path d="M-4.8-.4h.01" stroke="#2F3846" stroke-width="2"/>`;

  const M = `stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"`, disco = (r, c) => `<circle cx="12" cy="12" r="${r}" fill="${c}" ${M}/>`;
  const MINIS = {
    dalia: () => `<path d="${rueda(8, "-1,7.6 -.75,9.8 0,11.2", "Q", 0, 12, 12)}" fill="var(--fa)" ${M}/><path d="${rueda(5, "-1,4.6 -.8,6.4 0,7.2", "Q", 0, 12, 12)}" fill="var(--fb)"/>${disco(2.2, "var(--fd)")}`,
    girasol: () => `<path d="${rueda(10, "-1,7.4 -.7,9 0,11.4", "Q", 0, 12, 12)}" fill="var(--fa)" ${M}/>${disco(4.9, "var(--fd)")}<circle cx="12" cy="12" r="2.4" fill="none" stroke="var(--fa)" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="0 2.51"/>`,
    margarita: () => { const d = "M12 4V20M4 12H20M6.34 6.34L17.66 17.66M17.66 6.34L6.34 17.66"; return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="var(--ink)" stroke-width="6.2"/><path d="${d}" stroke="var(--fa)" stroke-width="3.6"/></g>${disco(3.8, "var(--fd)")}`; },
    violeta: () => `<path d="${rueda(5, "-1,6.4 -1.15,10.8 -.5,11 -.12,11 0,9.4", "Q", 0, 12, 12)}" fill="var(--fa)" ${M}/><path d="M12 12V7M12 12l4.8-1.600M12 12l3 4M12 12l-3 4M12 12l-4.800-1.600" stroke="var(--fb)" stroke-width="2.800" stroke-linecap="round"/>${disco(2.6, "var(--fd)")}`,
  };

  return {
    k: "flor", n: "Flor", d: "Abre un pétalo a la vez mientras lees.", uno: "flor", varios: "flores",
    tonos: [
      ["dalia", "Dalia", { a: "#EE9DB8", b: "#D56E95", c: "#FBDCE5", d: "#F5CB62" }],
      ["girasol", "Girasol", { a: "#F7CB57", b: "#E09F3A", c: "#FCE9B0", d: "#7A5238" }],
      ["margarita", "Margarita", { a: "#FFFFFF", b: "#D9E1EA", c: "#FFF6D8", d: "#F5C84E" }],
      ["violeta", "Violeta", { a: "#A48ED6", b: "#66509B", c: "#D3C6EE", d: "#F5C84E" }],
    ],
    listo: (t) => ({ dalia: "Tu dalia abrió todos sus pétalos.", girasol: "Tu girasol ya mira al sol.", margarita: "Tu margarita dijo que sí.", violeta: "Tu violeta floreció completa." })[t],
    svg: (id, t) => {
      const F = FLORES[t], [m1, m2, m3] = F.maceta, [h1, h2, h3] = F.hoja, V = "var(--v)", papel = "var(--surface)";
      const u = (r, x = "") => `<use href="#${id}-${r}"${x}/>`;
      const abre = (r, impar) => SEIS.map((i) => u(r, ` style="--i:${i * 2 + impar}"`)).join("");
      // contorno tenue de una vuelta de 12 (seis atrás y seis enfrente)
      const tenue = (r, g, giro) => u(g, ` transform="rotate(${giro + 30})"`) + `<g transform="rotate(${giro})"><g id="${id}-${g}">${SEIS.map((i) => u(r, i ? ` transform="rotate(${i * 60})"` : "")).join("")}</g></g>`;
      const tallo = `d="M60 42C60 52 58.4 58 58.6 66 58.8 76 60.6 82 60.4 124"`, mac = `d="M46.8 95.6L49 105.4Q49.6 108 52.3 108H67.7Q70.4 108 71 105.4L73.2 95.6Z"`;
      return `<defs><clipPath id="${id}-c"><path d="M0 0H120V89H0Z"/></clipPath><path id="${id}-a" d="${F.p}"/><g id="${id}-p">${u("a")}<g stroke="none">${F.pd}</g>${t === "dalia" ? u("a", ' fill="none"') : ""}</g>`
        + (F.q ? `<path id="${id}-b" d="${F.q}"/><g id="${id}-q">${u("b")}${F.qd}</g>` : "")
        + `<g id="${id}-o">${F.o}</g><g id="${id}-h"><path d="${h1}" fill="${V}"/>${h2 && `<path d="${h2}" fill="var(--vs)" stroke="none"/>`}<path d="${h3}" stroke-width="1.3"/></g></defs>`
        + `<ellipse cx="60" cy="108.6" rx="23" ry="2.8" fill="var(--ink)" opacity=".08"/>`
        + `<g class="${t}" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">`
        + `<path d="M49 91C50.5 88 55 87.2 60 87.2S69.5 88 71 91Z" fill="#A67C60" stroke-width="1.5"/><g class="va">`
        // lámina para colorear: contorno de lo que falta
        + `<g transform="translate(60 42.5)" opacity=".26" stroke-width="1.4" fill="${papel}" style="--o1:${papel};--o2:${papel};--o3:${papel}">${F.detras ? tenue("a", "g", 15).replace(`id="${id}-g"`, `id="${id}-g"`) : ""}${tenue("a", "f", 0)}${F.q ? tenue("b", "e", 15) : ""}${u("o")}</g>`
        + `<g transform="translate(59 84.5) scale(-1 1)">${u("h", ' class="h1"')}</g><g transform="translate(61 83)">${u("h", ' class="h2"')}</g>`
        // tallo que sale de la tierra
        + `<g clip-path="url(#${id}-c)"><g class="ta"><path ${tallo} stroke-width="5.8"/><path ${tallo} stroke="${V}" stroke-width="2.4"/></g></g>`
        + `<g transform="translate(60 42.5)"><g class="v">`
        + (F.detras ? `<g transform="rotate(15)" fill="${F.f3}">${abre("p", 0)}${abre("p", 1)}</g>` : "")
        + `<g fill="${F.f2}">${abre("p", 1)}</g><g fill="${F.f1}">${abre("p", 0)}</g>`
        + (F.q ? `<g transform="rotate(15)" fill="${F.f3}" stroke-width="1.3">${abre("q", 1)}${abre("q", 0)}</g>` : "")
        + `</g><g class="ce">${u("o", ` style="${F.verde}"`)}<g class="ll">${u("o", ` style="${F.madura}"`)}</g></g>`
        // botón
        + `<g class="ta"><g class="bo"><path d="M0-9C4.5-5.5 5.5-.5 3.5 4H-3.5C-5.5-.5-4.5-5.5 0-9Z" fill="var(--fa)"/><path d="M-5.6-1C-3.5 1-1.5 0 0-2.5 1.5 0 3.5 1 5.6-1 6.4 4.5 3.6 7.3 0 7.3S-6.4 4.5-5.6-1Z" fill="${V}"/></g></g>`
        // visita
        + `<g transform="translate(${F.ala ? "35-19) rotate(26" : "35-19) rotate(14"})" stroke-width="1.5"><g class="bi">${F.ala ? mariposa(F.ala) : ABEJA}</g></g>`
        + `</g></g>`
        + `<path ${mac} fill="${m1}"/><path d="M67.5 95.6L66 108H67.7Q70.4 108 71 105.4L73.2 95.6Z" fill="${m2}" stroke="none"/><path d="M47 97.2H73" stroke="${m2}" stroke-width="2.4" stroke-linecap="butt"/>${F.dibujo}<path ${mac}/>`
        + `<rect x="44" y="90" width="32" height="6" rx="2.2" fill="${m1}"/><path d="M47.6 92.8h6" stroke="${m3}" stroke-width="1.4"/>`
        + `</g>`;
    },
    mini: (t) => MINIS[t](),
  };
})();
})(),

luna: {
  k: "luna", n: "Luna", d: "Crece de nueva a llena mientras lees.", uno: "luna", varios: "lunas",
  // a: cara iluminada · b: penumbra · c: cara oscura · d: cielo
  tonos: [
    ["plata", "Plata", { a: "#E9ECF3", b: "#B3BCD0", c: "#3D4A69", d: "#2E3A57" }],
    ["miel", "Miel", { a: "#F6D590", b: "#D2A262", c: "#4A4668", d: "#373659" }],
    ["rosa", "Rosa", { a: "#F5CDD5", b: "#CD97AB", c: "#4E4872", d: "#3D3961" }],
    ["azul", "Azul", { a: "#C6DFF6", b: "#8BADD4", c: "#365179", d: "#28416A" }],
  ],
  listo: () => "Luna llena. El conejo lee contigo.",
  svg: (id, tono) => {
    const DER = "M0-30A30 30 0 0 1 0 30Z", IZQ = "M0-30A30 30 0 0 0 0 30Z", R = (n) => +n.toFixed(2);
    // terminador: s va de 1 a -1; p le suma la penumbra, que se cierra en luna nueva y en luna llena
    const s = "1 - 2*var(--av)", p = "1 - 2*var(--av) + .45*var(--av)*(1 - var(--av))";
    const ancho = (v) => `style="transform:scaleX(clamp(0,calc(${v}),1))"`;
    const estrella = (x, y, r, k) => r < 2 ? `<circle class="e" cx="${x}" cy="${y}" r="${r}" style="--k:${k}"/>`
      : `<path class="e" style="--k:${k}" d="M${x} ${R(y - r)}q${R(r * 0.16)} ${R(r * 0.84)} ${r} ${r}q-${R(r * 0.84)} ${R(r * 0.16)}-${r} ${r}q-${R(r * 0.16)}-${R(r * 0.84)}-${r}-${r}q${R(r * 0.84)}-${R(r * 0.16)} ${r}-${r}z"/>`;
    const crater = (g, dist, rx, ry) => `<ellipse cx="${dist}" rx="${rx}" ry="${ry}" transform="rotate(${g})"/>`;
    const usa = (q, x, y, e, g) => `<use href="#${id}-${q}" transform="translate(${x} ${y})${g ? ` rotate(${g})` : ""} scale(${e})"/>`;
    const filo = (d, o) => `<path fill="none" stroke="var(--fa)" stroke-width="1.2" d="${d}" style="opacity:calc(var(--av)*${o})"/>`;
    const flor = (x, y, e, g, k) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${e})"><g class="b" style="--k:${k}"><use href="#${id}-f"/></g></g>`;
    const halo = { plata: "#DCE4F8", miel: "#F79C84", rosa: "#F2A0BA", azul: "#9CCBF4" }[tono];
    const mar = tono === "miel" ? "#6B3F2E" : "var(--fc)"; // en Miel, mares color ámbar; en la cara oscura casi no se notan
    const paisaje = {
      plata: () => `<defs><path id="${id}-p" d="M0-10C.6-8.5 1.6-7.2 2.8-6.4 2.3-6.1 1.8-6 1.3-6 2-4.7 3-3.6 4.1-3 3.4-2.6 2.6-2.5 1.9-2.5 2.6-1.4 3.8-.5 5 0 3.6.6 2 .8.8.8V2H-.8V.8C-2 .8-3.6.6-5 0-3.8-.5-2.6-1.4-1.9-2.5-2.6-2.5-3.4-2.6-4.1-3-3-3.6-2-4.7-1.3-6-1.8-6-2.3-6.1-2.8-6.4-1.6-7.2-.6-8.5 0-10Z"/></defs>
<path fill="#273250" d="M4 93C17 86.5 29 85 42 88.5S68 95.5 83 89.5 104 85 116 90V116H4Z"/>${filo("M4 93.6C17 87.1 29 85.6 42 89.1S68 96.1 83 90.1 104 85.6 116 90.6", 0.2)}
<g fill="#1B2339">${usa("p", 23, 97, 1.5)}${usa("p", 32, 97, 1.9)}${usa("p", 40, 98.5, 1.2)}${usa("p", 95, 95.5, 1.6)}<path d="M4 101C18 94.4 36 94.4 54 98.6S86 98.6 98 93.4 112 90.6 116 90.6V116H4ZM74 103V90.6H72.2L79.8 84 82 85.9V83H84.6V88.2L87.4 90.6H85.6V103Z"/></g><rect x="77.6" y="91.4" width="4" height="4.2" rx=".7" fill="#F7CF86"/>`,
      miel: () => `<path fill="#34304F" d="M4 95C20 88 34 92 46 93S84 88 116 95V116H4Z"/>
<path fill="#29253F" d="M53 84.4H67L68.4 87.6H71.6L73.2 91H77L79 94.6H83L85.6 100H34.4L37 94.6H41L43 91H46.8L48.4 87.6H51.6Z"/>${filo("M53 85H67M48.4 88.2H71.6M43 91.6H77M37 95.2H83", 0.32)}<path fill="var(--fa)" d="M57 85H63L65.4 101H54.6Z" style="opacity:calc(.06 + var(--av)*.14)"/>
<g fill="#1C1930"><path d="M4 104C26 98.5 44 99.4 60 100S96 98 116 103V116H4Z"/><path d="M77.4 103.6C75 100.6 72.8 99 70 97.9 74.4 97.7 77.8 99 80.4 101.4 79.3 97.7 77.5 94.9 75 92.4 79.3 94 82 96.8 83.6 100.4 83.6 96 84 92.4 85.4 88.6 87 92.4 87.4 96 87.2 100.4 88.9 96.8 91.6 94 95.8 92.4 93.3 94.9 91.6 97.7 90.4 101.4 93 99 96.4 97.7 100.8 97.9 98 99 95.8 100.6 93.4 103.6Z"/><ellipse cx="32" cy="98" rx="3.9" ry="5.6"/><ellipse cx="27" cy="91.4" rx="3" ry="4.4" transform="rotate(-30 27 91.4)"/><ellipse cx="36.6" cy="90.6" rx="3.2" ry="4.7" transform="rotate(24 36.6 90.6)"/></g><g fill="#D98A6C"><circle cx="24.4" cy="87.2" r="1.1"/><circle cx="37.8" cy="85.6" r="1.1"/><circle cx="41" cy="88" r="1.1"/></g>`,
      rosa: () => `<defs><path id="${id}-q" d="M0 0C-1.5-1.3-2.6-2.8-2.2-4.4-1.8-5.8-.6-5.9 0-5.4.6-5.9 1.8-5.8 2.2-4.4 2.6-2.8 1.5-1.3 0 0Z"/><g id="${id}-f"><g fill="var(--fa)">${[0, 72, 144, 216, 288].map((g) => `<use href="#${id}-q"${g ? ` transform="rotate(${g})"` : ""}/>`).join("")}</g><circle r="1.9" fill="var(--fb)"/><circle r=".9" fill="#FBE9C6"/></g></defs>
<path fill="#322D52" d="M4 97C20 90 36 90 54 94S88 95 116 87V116H4Z"/>${filo("M4 97.6C20 90.6 36 90.6 54 94.6S88 95.6 116 87.6", 0.18)}
<path fill="#221D38" d="M99 109C86 101 71 100 58 98.4 44 96.6 29.6 91.6 17.4 73.6L16.4 74.4C27 93.6 43 99.6 57 101.8 69 103.6 80 105 90 114Z"/><path fill="none" stroke="#221D38" stroke-width="1.5" stroke-linecap="round" d="M72 100.4C81 98.4 89 93.4 94 85.6M43 95.6C46 93.4 48 91 49 88M29 88.4C26 90.4 23.4 91 20.6 90.6M84 97.2C89 98 93 97.6 97 95.4"/>
${flor(17.4, 74.4, 0.8, 10, 0.55)}${flor(29.4, 86.6, 1.05, -14, 0.25)}${flor(49.4, 88.4, 0.85, 24, 0.7)}${flor(62, 99.6, 1.1, -8, 0.1)}${flor(94.4, 84.8, 1.1, 18, 0.4)}${flor(80.6, 98.2, 0.8, -20, 0.85)}`,
      azul: () => `<path fill="#223A60" d="M4 88C11 82.6 18 83 24 85.2S33 88 37 88ZM88 88C94 85.6 102 84.6 116 82V88Z"/><path fill="#1F3558" d="M4 87.8H116V116H4Z"/><path fill="none" stroke="#2F4F7C" stroke-width="1.4" stroke-linecap="round" d="M18 93.4H26M25 99.4H33M34 105.6H40M99 99.4H92M80 104.6H88"/>
<g transform="translate(60 0)" fill="var(--fa)"><g style="opacity:calc(.1 + var(--av)*.8);transform:scaleX(calc(.3 + var(--av)*.7))"><path class="o" d="M-16 90.6Q-1 88.8 13 90.6-1 92.4-16 90.6ZM-8 96.6Q4 94.9 15 96.6 4 98.3-8 96.6ZM-10 102.8Q-1 101.2 7 102.8-1 104.4-10 102.8Z"/><path class="o o2" d="M-11 93.6Q-3 92.1 5 93.6-3 95.1-11 93.6ZM8 93.4Q11.5 92.4 15 93.4 11.5 94.4 8 93.4ZM-13 99.7Q-3 98 6 99.7-3 101.4-13 99.7ZM-4 106Q2 104.7 8 106 2 107.3-4 106ZM-5 109Q-1.5 108 2 109-1.5 110-5 109Z"/></g></g>
<g class="v"><path fill="var(--fa)" style="opacity:calc(.3 + var(--av)*.6)" d="M88 75.4C90.6 80 94.2 84.6 95.6 89.6 93 88.8 90.4 88.7 88 89.2ZM86 78.6C84.8 82.4 82.4 86.4 79.6 89.6 81.8 89 84 88.9 86 89.2Z"/><path fill="#14233B" d="M78.4 91.2C84 92.2 91 92.2 97 90.6 96 94.6 93.4 96.8 90 96.8H84.6C81.4 96.8 79.2 94.8 78.4 91.2ZM86.4 74.4H87.6V92H86.4Z"/></g>`,
    }[tono]();
    return `<clipPath id="${id}-m"><circle cx="60" cy="60" r="52"/></clipPath><g clip-path="url(#${id}-m)"><path fill="var(--fd)" d="M6 6H114V114H6Z"/>
<g fill="${halo}" transform="translate(60 51)"><circle class="h" r="49" fill-opacity=".08"/><circle class="h" r="42" fill-opacity=".12"/><circle r="35.5" style="opacity:calc(var(--av)*.17)"/></g>
<g fill="#FBF1D6"><g class="t">${estrella(49, 14, 2.8, 0.12)}${estrella(98, 37, 1.1, 0.3)}${estrella(20.5, 60, 3.2, 0.5)}${estrella(74, 14.5, 1.1, 0.72)}</g><g class="t t2">${estrella(88, 23.5, 3.4, 0.2)}${estrella(18.5, 46, 1.1, 0.4)}${estrella(36, 18.5, 1.1, 0.62)}${estrella(95.5, 71, 1.1, 0.88)}</g><g class="t t3">${estrella(101, 54, 3.4, 0.03)}${estrella(24.5, 25, 1.1, 0.8)}${estrella(25, 74, 1.1, 0.94)}</g><path class="f" d="M37.4 21.4 23.4 37.5Q24.5 37.8 25.9 38 23.1 38.4 22.6 38.9 22.1 39.4 21.7 42.2 21.3 39.4 20.8 38.9 20.3 38.4 17.5 38 20.3 37.6 20.8 37.1 21.3 36.6 21.7 33.8 21.9 35.2 22.2 36.3Z"/></g>
<g transform="translate(60 51)"><circle r="30" fill="var(--fc)"/><g fill="var(--fa)" style="opacity:clamp(0,calc(var(--av)*60),1)"><path d="${DER}"/><path d="${IZQ}" fill="var(--fb)" ${ancho("2*var(--av) - 1")}/><circle r="30" ${ancho("0 - (" + p + ")")}/><path fill="#fff" opacity=".6" d="M4-29.7A30 30 0 0 1 28.2 10.2 34 34 0 0 0 4-29.7Z"/><path d="${DER}" fill="var(--fb)" ${ancho(p)}/><circle r="30" fill="var(--fc)" ${ancho(s)}/></g>
<g fill="${mar}"><g opacity=".13">${crater(-37, 21.8, 2.6, 3.6)}${crater(-6, 24.6, 1.3, 1.9)}${crater(-140, 21.6, 2.4, 3.4)}${crater(-165, 23.6, 1.3, 2)}${crater(97, 25, 1.5, 3.4)}${crater(60, 25.6, 1.1, 1.9)}</g>
<use href="#${id}-c" fill="#fff" opacity=".05"/><g opacity=".27"><path id="${id}-c" d="M-5.2-8.6C-8.4-13.4-7.6-21-4.4-24.4-3.4-25.4-2-25.4-1.2-24.2 1.4-20 1.6-13.6-.2-9 1.6-14.6 5.6-19.6 10-21.9 11.4-22.6 12.6-21.8 12.6-20.4 12.8-15 9.4-8.6 4-5.2 11.4-2.6 17.6 3.4 18.8 10 19.8 15.4 16.6 19.4 11.4 19.4H-1.6C-5.6 19.4-6 15.8-2.4 15.3-1 15.1.1 15 1 14.4-2.2 11.6-4.2 7.6-4.6 3.6-6.6 4.8-9.6 5-11.6 3.6-13.6 2.2-13.2-.6-12.2-2.6-10.8-5.4-8.4-8.4-5.2-8.6Z"/><circle cx="20.6" cy="13" r="3"/><path d="M-2.6 5C-4 8.4-6 10.8-8.2 12.2-9.6 13-11 13.6-12.4 14-14.4 14.7-13.8 17-11.8 16.8-7 16.4-2.6 13.6.4 9Z"/></g><path opacity=".1" d="M5 19.4C1.8 13.6 5.4 7.6 11.4 7.4 15 7.3 17.8 9 18.9 11.4 19.4 16 16 19.4 11.4 19.4Z"/><circle cx="-8.4" cy="-2.2" r="1.05" opacity=".7"/>
<g transform="translate(-16.6 10.6) rotate(-7)"><path opacity=".45" d="M-.6-3.5C-2.6-5.1-5-5.3-7-4.5V2.9C-5 2.1-2.6 2.3-.6 3.9ZM.6-3.5C2.6-5.1 5-5.3 7-4.5V2.9C5 2.1 2.6 2.3.6 3.9Z"/><path class="g" d="M0-3.3C2-4.9 4.6-5.1 6.6-4.3V2.7C4.6 1.9 2 2.1 0 3.7Z"/></g><path opacity=".1" d="M-4 29.7A30 30 0 0 1-28.2-10.2 34 34 0 0 0-4 29.7Z"/></g><circle r="29.4" fill="none" stroke="#fff" stroke-width="1.2" opacity=".1"/>
</g>${paisaje}</g><circle cx="60" cy="60" r="52" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`;
  },
  mini: () => `<circle cx="12" cy="12" r="10.6" fill="var(--fd)" stroke="var(--ink)" stroke-width="1.4"/><circle cx="12" cy="12" r="8.4" fill="var(--fa)"/><path fill="var(--fc)" opacity=".5" d="M10.1 9.3C9.1 7.7 9.4 5.5 10.4 4.6 11.6 5.5 12 7.4 11.7 9 12.4 7.3 13.7 5.9 15.3 5.4 15.5 7.1 14.5 9.2 13 10.4 15.4 11.2 17.3 13 17.6 15 17.8 16.8 16.7 17.8 15.2 17.8H11.1C10 17.8 9.9 16.6 11 16.4L12 16.1C10.9 15.2 10.5 14.1 10.3 12.9 8.8 13.6 7.7 12.8 7.8 11.7 8 10.3 8.9 9.4 10.1 9.3Z"/>`,
},

gato: (() => {
// Gato: él mismo se va subiendo la cobija hasta quedarse dormido. Cada raya de la cobija es un cuarto de la meta.
const N = (v) => String(+(+v).toFixed(1)).replace(/^(-?)0\./, "$1.");
const J = (a) => a.map(N).reduce((s, v) => s + (s && v[0] !== "-" ? " " : "") + v, "");
const P = (d) => (d.match(/[a-z]|-?\d*\.?\d+/gi) || []).reduce((s, x) => s + (/[a-z]/i.test(x) ? x : (/[\d.]$/.test(s) && N(x)[0] !== "-" ? " " : "") + N(x)), "");
const limpia = (s) => s.replace(/ d="([^"]+)"/g, (_, d) => ` d="${P(d)}"`);
// Figura simétrica: recibe la mitad derecha (de arriba a abajo) y la cierra reflejada en x = c.
const sim = (c, x, y, segs) => {
  let d = "M" + J([c + x, y]), p = [x, y]; const v = [];
  for (const s of segs) { d += "C" + J(s.map((n, i) => (i % 2 ? n : c + n))); v.unshift([-s[2], s[3], -s[0], s[1], -p[0], p[1]]); p = [s[4], s[5]]; }
  return d + v.map((s) => "C" + J(s.map((n, i) => (i % 2 ? n : c + n)))).join("") + "Z";
};
const CX = 50, Y1 = 55, T = 38;
const CABEZA = sim(0, 0, -17.6, [[3, -17.6, 5.9, -17.2, 8.4, -16.4], [11, -20, 14.6, -23.4, 17.3, -25], [19.1, -26, 20.6, -25.2, 21, -23.2], [21.9, -18.4, 22.5, -12.4, 22.3, -7.3], [24.1, -4, 25, -0.2, 25, 3.6], [25, 13.4, 14.6, 19, 0, 19]]);
const CUERPO = sim(CX, 0, 43, [[12, 43, 22, 47, 27.5, 55], [33, 63, 37.5, 74, 37.5, 84], [37.5, 91, 35.5, 94.5, 30, 94.8], [20, 95.4, 10, 95.6, 0, 95.6]]);
const BULTO = (o) => sim(CX, 0, 41 - o, [[14 + o, 41 - o, 26 + o, 46 - o, 31.5 + o, 55 - o / 2], [37 + o, 64, 41.5 + o, 76, 42 + o, 86], [42.3 + o, 92, 40.5 + o, 94.3 + o / 2, 37 + o / 2, 95.2 + o], [26, 98 + o, 13, 99.2 + o, 0, 99.2 + o]]);
const TELA = "M0 1.2C4 1.2 7.5-.8 12-.8C20-.8 29 1.2 36 3.6C41 5.4 44.5 8 46 13V60H-46V13C-44.5 8-41 5.4-36 3.6C-29 1.2-20-.8-12-.8C-7.5-.8-4 1.2 0 1.2Z";
const onda = (y) => `M-48 ${y + 9}C-40 ${y + 3}-24 ${y}-12 ${y}C-6 ${y}-4 ${y + 1.4} 0 ${y + 1.4}S6 ${y} 12 ${y}C24 ${y} 40 ${y + 3} 48 ${y + 9}`;

const TONO = {
  naranja: { iris: "#CFE0A6", crema: "#FDEFDD", rosa: "#E9A398", raya: "#EDF3F6", doblez: "#6F94B5", libro: "#7FA48E" },
  negro: { iris: "#F1CF7E", crema: "#5F697D", rosa: "#C98F92", raya: "#FBF1E0", doblez: "#C27F62", libro: "#8FA9C4" },
  gris: { iris: "#E9C58A", crema: "#F6F4EF", rosa: "#E3A7A4", raya: "#F6EEF4", doblez: "#9C82B2", libro: "#D39A70" },
  calico: { iris: "#BFD8C6", crema: "#FFFDF8", rosa: "#EBA79E", raya: "#F5F4E8", doblez: "#7DA489", libro: "#9B8DBC" },
};

const svg = (id, tono) => {
  const t = TONO[tono];
  const ojo = (x, pelo = "var(--fa)") => `<g transform="translate(${x} 2.6)rotate(${x > 0 ? 8 : -8})"><g class="ojo"><g clip-path="url(#${id}-o)"><ellipse rx="5" ry="5.6" fill="${t.iris}"/><g class="pu"><ellipse rx="3.6" ry="4.6" fill="#2B3240"/><circle cx="1.3" cy="-2" r="1.5" fill="#fff"/><circle cx="-1.4" cy="1.9" r=".8" fill="#fff"/></g><ellipse class="pa" rx="13" fill="none" stroke="${pelo}" stroke-width="16"/><ellipse class="pb" rx="5" fill="none" stroke="var(--fd)" stroke-width="1.5"/></g></g><path class="pc" d="M-5 1.8C-3 5.2 3 5.2 5 1.8" fill="none" stroke="var(--fd)" stroke-width="1.7" stroke-linecap="round"/></g>`;
  const pata = (x) => `<g transform="translate(${x} 0)"><path class="l f" d="M-7 1.5C-7.4-4.5-4-6.5 0-6.5S7.4-4.5 7 1.5C6.6 3.6 3.5 4 0 4S-6.6 3.6-7 1.5Z"/><path class="h" d="M-2.3 .4V3M2.3 .4V3"/></g>`;
  return limpia(`<defs><clipPath id="${id}-e"><path d="${BULTO(0.9)}"/></clipPath><clipPath id="${id}-i"><path d="${BULTO(-0.9)}"/></clipPath><path id="${id}-k" d="${CABEZA}"/>${tono === "calico" ? `<clipPath id="${id}-q"><use href="#${id}-k"/></clipPath>` : ""}<clipPath id="${id}-o"><ellipse rx="5.8" ry="6.4"/></clipPath><clipPath id="${id}-c"><path d="M0 90.500H92V60H120V120H0Z"/></clipPath></defs>`
    + `<ellipse cx="58" cy="109" rx="50" ry="3" fill="var(--ink)" opacity=".08"/>`
    // libro
    + `<path class="l" d="M111 94.6H15C9.6 94.6 7 97.4 7 101.3S9.6 108 15 108H111" fill="${t.libro}"/><path class="h pag" d="M109 97.6H16.4C13 97.6 11.6 99.2 11.6 101.3S13 105 16.4 105H109C107.8 102.6 107.8 100 109 97.6Z"/><path class="h" d="M20 101.3H104" opacity=".25"/>`
    // cola arriba
    + `<g class="cola" fill="none" stroke-linecap="round"><path class="u" pathLength="100" d="M78 88C92 92 101 88 102 76C102.6 67 98 62 101.5 56C103 53.4 105.500 52.500 107.500 53.500" stroke="var(--ink)" stroke-width="9"/><path class="u" pathLength="100" d="M78 88C92 92 101 88 102 76C102.6 67 98 62 101.5 56C103 53.4 105.500 52.500 107.500 53.500" stroke="var(--fa)" stroke-width="5.4"/></g>`
    // cuerpo
    + `<g class="aire"><path class="l f" d="${CUERPO}"/><path d="M39 47C38 60 43 70 50 73C57 70 62 60 61 47Z" fill="${t.crema}"/><path class="h" opacity=".55" d="M44.2 95C45 87 45 80 43.6 75M55.8 95C55 87 55 80 56.4 75M31.5 94C31 86 31.500 80 33 75M68.500 94C69 86 68.500 80 67 75M27 94C27.500 84 25 76 17 74M73 94C72.500 84 75 76 83 74"/>`
    // cobija
    + `<g clip-path="url(#${id}-e)"><g class="co"><path d="${TELA}" fill="var(--ink)" stroke="var(--ink)" stroke-width="1.8"/></g></g><g clip-path="url(#${id}-i)"><g class="co"><path class="l" d="${TELA}" fill="var(--fc)"/><path d="${[13, 22.500, 32, 41.500].map(onda).join("")}" fill="none" stroke="${t.raya}" stroke-width="4"/><path d="${onda(3.2)}" fill="none" stroke="${t.doblez}" stroke-width="5"/><path class="h" d="M-15 8C-17 16-23 24-31 30M15 8C17 16 23 24 31 30M-9 8C-8 14-9 20-12 26M9 8C8 14 9 20 12 26" opacity=".3"/></g></g>`
    + `<g class="pt">${pata(-12.300)}${pata(12.300)}</g></g>`
    // cola al frente
    + `<g clip-path="url(#${id}-c)" fill="none" stroke-linecap="round"><path class="v" pathLength="100" d="M84 86C98 84 103 90 97 93.500C90 97 72 97.500 58 97C48 96.600 42 95 37 91.500" stroke="var(--ink)" stroke-width="9"/><path class="v" pathLength="100" d="M84 86C98 84 103 90 97 93.500C90 97 72 97.500 58 97C48 96.600 42 95 37 91.500" stroke="var(--fa)" stroke-width="5.4"/></g>`
    // cabeza
    + `<g class="cab"><use class="l f" href="#${id}-k"/>${tono === "calico" ? `<g clip-path="url(#${id}-q)"><path d="M-3-20C-3-10-6-4-13-3-19-2.5-24-4-27-6V-28H-3Z" fill="var(--fb)"/><path d="M9-20C8-13 11-8 16-7.5 20-7 23-9 26-11V-28H9Z" fill="#6B7285"/></g><use class="l" fill="none" href="#${id}-k"/>` : ""}<path d="M12.2-16.2C14.2-18.8 16.2-20.8 17.9-21.9C18.8-18 19.2-13.6 19-9.8C17.2-12.4 14.9-14.6 12.2-16.2ZM-12.2-16.2C-14.2-18.8-16.2-20.8-17.9-21.9C-18.8-18-19.2-13.6-19-9.8C-17.2-12.4-14.9-14.6-12.2-16.2Z" fill="${t.rosa}"/>`
    + `<ellipse cy="12" rx="9.5" ry="6" fill="${t.crema}"/>`
    + ojo(-11) + ojo(11)
    + `<path class="h" d="M-2.3 7.4C-1.5 6.8 1.5 6.8 2.3 7.4C2.7 8.4 1 10 0 10S-2.7 8.4-2.3 7.4Z" style="fill:${t.rosa}"/><path class="h" d="M0 10V11.5C0 13.4-3.6 13.8-4.6 11.8M0 11.5C0 13.4 3.6 13.8 4.6 11.8"/>`
    + `<path d="M-17 8.5C-22 7.5-27 7.3-31.5 8M-17 11.5C-22 12-26.5 13-30.5 15M17 8.5C22 7.5 27 7.3 31.5 8M17 11.5C22 12 26.5 13 30.5 15" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>`
    + `</g>`
    + `<g class="zz"><path class="l" fill="none" d="M86.500 32H92.500L86.500 39H92.500"/><path class="l" fill="none" d="M95 15H104L95 25.5H104"/></g>`);
};
return {
  k: "gato", n: "Gato", d: "Se va quedando dormido mientras lees.", uno: "siesta", varios: "siestas",
  tonos: [
    ["naranja", "Naranja", { a: "#F0B682", b: "#DB9459", c: "#93B4CF", d: "#2F3846" }],
    ["negro", "Negro", { a: "#4B5467", b: "#3A4152", c: "#E2A488", d: "#EADFC9" }],
    ["gris", "Gris", { a: "#BAC3CF", b: "#98A4B4", c: "#BFA9D0", d: "#2F3846" }],
    ["calico", "Calicó", { a: "#FBF3E7", b: "#E8A76B", c: "#A3C2AB", d: "#2F3846" }],
  ],
  listo: () => "Shh, tu gato ya se durmió.",
  svg,
  mini: (tono) => `<path d="M3 21C3 16 6 13.5 12 13.5S21 16 21 21Z" fill="var(--fc)" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 3.8C13 3.8 14 4 14.8 4.2L18 2C18.7 4 18.9 5.8 18.7 7.2C19.5 8.3 19.9 9.5 19.9 10.5C19.9 13.8 16.5 15.7 12 15.7S4.1 13.8 4.1 10.5C4.1 9.5 4.5 8.3 5.3 7.2C5.1 5.8 5.3 4 6 2L9.2 4.2C10 4 11 3.8 12 3.8Z" fill="var(--fa)" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>${tono === "calico" ? `<path d="M6.6 3.2L9 4.9C8.8 7 7.4 8.2 5.6 8.1L5.9 7.3C5.8 6 6 4.6 6.6 3.2Z" fill="var(--fb)"/>` : ""}<path d="M6.8 10Q8.3 11.4 9.8 10M14.2 10Q15.7 11.4 17.2 10" fill="none" stroke="var(--fd)" stroke-width="1.3" stroke-linecap="round"/>`,
};
})(),

luciernagas: (() => {
// Luciérnagas: un frasco con tapa de tela que guarda un pedacito de noche.
// Diez luces suben desde la hierba hasta la tapa y, al encenderse, van descubriendo el jardín.

const r1 = (n) => String(Math.round(n * 10) / 10).replace(/^(-?)0\./, "$1.");
const P = (...v) => v.map(r1).reduce((a, s) => a + (a && s[0] !== "-" ? " " : "") + s, "");

// hierba corrida: [base, puntaX, puntaY] de cada brizna; una sola silueta de pared a pared
const hierba = (y, briznas) => `M24 104V${y}H${briznas[0][0]}q` + briznas.map(([bx, tx, ty], i) => {
  const s = (briznas[i + 1]?.[0] ?? 97) - tx, h = ty - y, l = tx - bx;
  return P(l * .1, h * .55, l, h, s * .7, -h * .55, s, -h);
}).join(" ").replace(/ -/g, "-") + "V104Z";
// hoja que nace en (x, y): largo L, ángulo a (0 = arriba), medio ancho w
const hoja = ([x, y, L, a, w]) => {
  const t = a * Math.PI / 180, q = (u, v) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)];
  return `M${P(x, y)}c${P(...q(-w, -L * .25), ...q(-w, -L * .7), ...q(0, -L), ...q(w, L * .3), ...q(w, L * .75), ...q(0, L))}z`;
};
// puntos redondos (se pintan con trazo de punta redonda)
const puntos = (...ps) => ps.map(([x, y]) => `M${P(x, y)}h0`).join("");
const petalos = (x, y, r = 2.9) => [0, 1, 2, 3, 4].map((i) => [x + r * Math.sin(i * 1.2566), y - r * Math.cos(i * 1.2566)]);

const FRASCO = "M39 28C39 36 25 37 25 50C24.2 65 24.2 80 25.5 91.5C26.7 101 32 105 41 105H79C88 105 93.3 101 94.5 91.5C95.8 80 95.8 65 95 50C95 37 81 36 81 28Z";
const NOCHE = "M42 29C42 39 28.4 40 28.4 51C27.7 65 27.7 79.5 28.8 90C29.7 97 33.5 100.2 41 100.2H79C86.5 100.2 90.3 97 91.2 90C92.3 79.5 92.3 65 91.6 51C91.6 40 78 39 78 29Z";
const TAPA = "M42 27C36.5 25.5 34 21.5 34.8 17C35.7 11.8 41 9.6 47 8.9C55 8 65 8 73 8.9C79 9.6 84.3 11.8 85.2 17C86 21.5 83.5 25.5 78 27Q60 29 42 27Z"
  + "M42 26.5C38 28.5 32 31 28 36.5C30.5 40 35.5 40 38.5 37.2C41.5 41.2 47 41.2 50 38.5C53 42 57 42 60 39.2C63 42 67 42 70 38.5C73 41.2 78.5 41.2 81.5 37.2C84.5 40 89.5 40 92 36.5C88 31 82 28.5 78 26.5Q60 28.5 42 26.5Z";
const MONO = "M42.5 26.7Q60 28.7 77.5 26.7M60 28C55 24.5 45.5 26.5 45.5 31.5C45.5 36 55.5 34.5 60 28C64.5 24.5 74.5 26.5 74.5 31.5C74.5 36 64.5 34.5 60 28C59.3 34 57 38.5 52.5 42.5M60 28C61.5 33 64.5 37 69 40.5";

// [x, y, giro, tamaño, voltea], de la hierba a la tapa; sin filas y sin encimarse
const LUCES = [
  [54, 86.5, 28, 1.05], [71.5, 82, 12, .92, 1], [43.5, 75, 40, 1], [60, 71, 20, 1.12, 1], [79, 67.5, 34, 1, 1],
  [36.5, 61.5, 10, .86, 1], [52, 58, 24, 1.02], [84, 53, 36, .9, 1], [67, 52, 14, 1.08], [43.5, 48, 30, .86],
];
const FUERA = [[16.5, 23.5, 30, 1.25], [102, 17, 24, 1.3, 1], [106, 60, 38, .95, 1]];

const TONO = {
  miel: { velo: "#171F40", bruma: "#FFA274", suelo: "#3C6B5A", atras: "#437F6E", frente: "#8BC49A", hojas: "#5F9F82", cordon: "#C4694A" },
  menta: { velo: "#0D2833", bruma: "#8FF5CB", suelo: "#2B625C", atras: "#33786F", frente: "#7ECBA5", hojas: "#4C998A", cordon: "#B9794D" },
  lila: { velo: "#1D1744", bruma: "#FFA6EC", suelo: "#445C80", atras: "#4E7198", frente: "#8FBFC4", hojas: "#6791AB", cordon: "#7258A6" },
};
const RAYAS = "M44.5 27Q39.5 17 43 6M52 27Q49.5 17 51.5 6M60 28V6M68 27Q70.5 17 68.5 6M75.5 27Q80.5 17 77 6M44.5 27Q42 33 34 42M52 27Q51 34 48 44M60 28V44M68 27Q69 34 72 44M75.5 27Q78 33 86 42";
const TELA = {
  miel: `<path d="${RAYAS}" stroke-width="3.8"/><path d="M32 14.5Q60 11 88 14.5M32 22Q60 18.5 88 22M24 33.5Q60 40 96 33.5" stroke-width="3.8"/>`,
  menta: `<path d="${puntos([41, 14], [50.5, 11.5], [60, 14.5], [69.5, 11.5], [79, 14], [40, 21], [81, 21], [50, 18.5], [70, 18.5], [60, 21.5], [34, 35], [42, 32], [45, 37], [55, 38], [66, 38], [76, 33], [78, 38], [86, 35])}" stroke-width="3.6"/>`,
  lila: `<path d="${RAYAS}" stroke-width="3"/>`,
};
const FLOR = {
  miel: `<path d="${puntos(...petalos(39, 88.5), ...petalos(85, 85.5))}" stroke="#FFF8EA" stroke-width="3.4"/><path d="M39 88.5h0M85 85.5h0" stroke="#F2B744" stroke-width="3.2"/>`,
  menta: `<path d="M79.500 101C81 97 81 94 80.500 90H85C84.500 94 84.500 97 86 101Z" fill="#F6E9D8"/><path d="M75 91C75 82 90.500 82 90.500 91C86 92.600 79 92.600 75 91Z" fill="#E8A08B"/><path d="M80 87.500h0M85.500 86.500h0" stroke="#FFF3E6" stroke-width="2.2"/>`.replace(/(\.\d)00/g, "$1"),
  lila: `<path d="${puntos([38, 92], [40.2, 90], [38, 88], [40.2, 86], [39, 83.5], [84, 90], [86.2, 88], [84, 86], [86.2, 84], [84, 82], [85.2, 79.5])}" stroke="#C9ABF2" stroke-width="3"/>`,
};

const luz = (id, [x, y, g, s, v], i, dentro) => `<g transform="translate(${x} ${y})scale(${v ? `-${s} ${s}` : s})rotate(${g})"><g class="v" style="--i:${i}">${dentro ? `<use href="#${id}-b" class="o"/><use href="#${id}-l" class="z"/>` : `<use href="#${id}-k"/>`}</g></g>`;
return {
  k: "luciernagas",
  n: "Luciérnagas",
  d: "Cada rato de lectura enciende una luz.",
  uno: "frasco", varios: "frascos",
  tonos: [
    ["miel", "Miel", { a: "#FFC753", b: "#FFF5D2", c: "#FCEFD3", d: "#41538F" }],
    ["menta", "Menta", { a: "#7BE3B1", b: "#EFFFF5", c: "#DCF2E5", d: "#2A6873" }],
    ["lila", "Lila", { a: "#CE9DFA", b: "#FCF2FF", c: "#EFE6FA", d: "#564B99" }],
  ],
  listo: (t) => ({ menta: "Tu pedacito de bosque ya brilla.", lila: "Tu pedacito de noche ya brilla." })[t] || "Tu frasco ya está lleno de luz.",
  svg: (id, t) => {
    const c = TONO[t] || TONO.miel, us = (k, m) => `<use href="#${id}-${k}" ${m}/>`, caja = (m) => `<path d="M24 28h72v76H24z" ${m}/>`;
    return `<defs><clipPath id="${id}-n"><path d="${NOCHE}"/></clipPath><path id="${id}-t" d="${TAPA}"/><clipPath id="${id}-c">${us("t", "")}</clipPath><path id="${id}-j" d="${FRASCO}"/>`
      + `<radialGradient id="${id}-r"><stop stop-color="${c.bruma}" stop-opacity=".62"/><stop offset="1" stop-color="${c.bruma}" stop-opacity="0"/></radialGradient>`
      + `<g id="${id}-b"><path d="M-2.9-1.2C-4.8-3.8-4.2-6.9-2.7-6.900C-1.200-6.900-1.500-3.700-2.900-1.200C-1.800-4 1.400-6.100 2.400-5C3.400-3.800.1-1.700-2.900-1.200Z" fill="#CFE0F8" opacity=".6"/><g fill="currentColor"><circle cx="-4.6" r="1.1"/><circle cx="-3" r="1.6"/></g><path d="M-2.600-1C-1.400-2.600 2.500-2.700 2.500 0C2.500 2.700-1.400 2.600-2.600 1Z"/></g>`.replace(/(\.\d)00/g, "$1")
      + `<g id="${id}-k"><circle r="7.4" fill="var(--fa)" opacity=".28"/><circle r="4.8" fill="var(--fa)" opacity=".74"/>${us("b", `fill="var(--fb)" color="${c.velo}"`)}</g>`
      + `<g id="${id}-l"><circle r="13" fill="url(#${id}-r)"/>${us("k", "")}</g></defs>`
      + `<ellipse class="x" cx="60" cy="106.5" rx="36" ry="3.3" fill="var(--ink)" opacity=".08"/>`
      + `<g class="h" fill="none" stroke="var(--fa)" stroke-linejoin="round">${us("j", 'stroke-width="18" opacity=".22"')}${us("j", 'stroke-width="9" opacity=".36"')}</g>`
      + `<g class="s"><path d="M27 40C17 42 9.500 39 12.500 31.500M93 38C102 38.500 108 33 105.500 25.500M94 43C102 43 108.500 46 108 53" fill="none" stroke="var(--fa)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray=".1 3.5"/>${FUERA.map((f, i) => luz(id, f, i)).join("")}</g>`.replace(/(\.\d)00/g, "$1")
      + us("j", 'fill="#BFD3DF" fill-opacity=".5"')
      + `<g clip-path="url(#${id}-n)">${caja('fill="var(--fd)"')}`
      + `<path d="${hierba(95, [[27, 29, 77], [33, 40, 81], [41, 47, 84], [50, 49, 79], [57, 64, 81], [68, 77, 80], [79, 86, 74], [87, 91, 81]])}" fill="${c.atras}"/>`
      + `<path d="${[[32, 101, 20, -6, 4], [90, 101, 24, 3, 4.2], [87, 102, 18, -28, 3.6]].map(hoja).join("")}" fill="${c.hojas}"/>`
      + `<g fill="none" stroke-linecap="round">${FLOR[t] || FLOR.miel}</g>`
      + `<path d="${hierba(97, [[26, 31, 88], [35, 34, 92], [42, 49, 88], [50, 53, 91], [57, 58, 87], [63, 70, 90], [71, 75, 87], [79, 81, 91], [86, 91, 88]])}" fill="${c.frente}"/>`
      + caja(`class="n" fill="${c.velo}"`) + `<circle class="h" cx="60" cy="72" r="44" fill="url(#${id}-r)" fill-opacity=".45"/>` + LUCES.map((f, i) => luz(id, f, i, 1)).join("")
      + us("t", `transform="translate(0 2.5)" fill="${c.velo}" opacity=".35"`) + `</g>`
      + `<path d="M34 45.5C31 49 31 56 31 74M31.3 80.5V82" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".42"/>`
      + `<g fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${us("j", "")}`
      + us("t", 'class="t" stroke="none"') + `<g class="p" clip-path="url(#${id}-c)" stroke="var(--fa)" stroke-opacity=".5">${TELA[t] || TELA.miel}</g>`
      + `<path d="M43.5 29.5Q42.5 34 38.5 37.2M51.5 31Q51.5 35 50 38.5M68.5 31Q68.5 35 70 38.5M76.5 29.5Q77.5 34 81.5 37.2" stroke="${c.velo}" stroke-width="1.3" stroke-opacity=".4"/>`
      + us("t", "") + `<path class="m" d="${MONO}" stroke="${c.cordon}" stroke-width="2.2"/></g>`;
  },
  mini: (t) => `<path d="M6.8 9.5C5 10.5 4.5 11.5 4.5 13V18.2C4.5 20.6 6 21.8 8.2 21.8H15.8C18 21.8 19.5 20.6 19.5 18.2V13C19.5 11.5 19 10.5 17.2 9.5Z" fill="var(--fd)" stroke="var(--ink)" stroke-width="1.3"/><path d="M8.8 14h0M15.2 15h0M11 18.3h0" stroke="var(--fa)" stroke-width="3.2" stroke-linecap="round"/><path d="M8 6.6C6.3 6 6.3 3 8.6 2.5C10.8 2 13.2 2 15.4 2.5C17.700 3 17.700 6 16 6.600L18.800 9.600Q17.300 11.200 15.700 10Q14 11.500 12 10.200Q10 11.500 8.300 10Q6.700 11.200 5.200 9.600Z" fill="var(--fc)" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/><path d="M8.2 6.7H15.8" stroke="${(TONO[t] || TONO.miel).cordon}" stroke-width="1.5"/>`.replace(/(\.\d)00/g, "$1"),
};
})(),

globo: (() => {
// Globo aerostático: despega del campo y sube hasta quedar sobre un mar de nubes.
// El globo es una superficie de revolución: cada meridiano es el mismo perfil, angostado por f, y así los gajos curvan bien.
const r = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
const une = (...n) => n.map(r).join(" ");
const gajo = (f) => `M${une(-5 * f, 24)}C${une(-11.5 * f, 15.5, -20 * f, 10, -20 * f, -0.6)}S${une(-11 * f, -20, 0, -20, 20 * f, -11.2, 20 * f, -0.6, 11.5 * f, 15.5, 5 * f, 24)}`;
const bez = (a, b, c, d, t) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3;
const ancho = (y) => { const [X, Y] = y < -0.6 ? [[0, 11, 20, 20], [-20, -20, -11.2, -0.6]] : [[20, 20, 11.5, 5], [-0.6, 10, 15.5, 24]]; let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; bez(...Y, m) < y ? (a = m) : (b = m); } return bez(...X, a); };
const pt = (f, y) => [ancho(y) * f, y + 3 * Math.sqrt(1 - f * f)]; // punto sobre un paralelo, que cuelga 3 hacia abajo
const p = (f, y) => une(...pt(f, y));
const paralelo = (y) => `M${p(-1, y)}A${r(ancho(y))} 3 0 0 0 ${p(1, y)}`;
const G = [1, 0.809, 0.309, -0.309, -0.809, -1];
const nube = (x, y, arcos, giro = 1) => `M${x} ${y}` + arcos.map(([a, b, c]) => `a${c} ${c} 0 0 ${giro} ${a} ${b}`).join(""); // arcos encadenados [dx, dy, radio]
const estrella = (x, y, k, e = 1) => "M" + [...Array(10)].map((_, i) => { const R = (i % 2 ? 1.5 : 3.3) * k, t = (i * Math.PI) / 5; return une(x + Math.sin(t) * R * e, y - Math.cos(t) * R); }).join("L") + "Z";
const pino = (x, y, h) => `M${x} ${r(y - h)}L${r(x + h * 0.34)} ${y}H${r(x - h * 0.34)}Z`;
const LOMA = "M0 93C18 84 38 87 56 92S96 82 120 87V140H0Z";
const cipres = (x, y, h) => `M${x} ${y}C${une(x - h * 0.23, y - h * 0.27, x - h * 0.15, y - h * 0.7, x, y - h, x + h * 0.15, y - h * 0.7, x + h * 0.23, y - h * 0.27, x, y)}Z`;

// Cada tono sale de otro lugar, con otro adorno y otra persona leyendo
const T = {
  coral: {
    f: "ab", campo: "#96BE92", piel: "#F3CFB2", pelo: "#5B3B30",
    adorno: () => `<path d="${paralelo(-7)}L${p(1, -1)}${G.slice(1).map((f, i) => { const [a, b] = pt(G[i], -1), [c, d] = pt(f, -1); return `Q${une((a + c) / 2, (b + d) / 2 + (a - c) * 0.62, c, d)}`; }).join("")}Z" fill="var(--fc)" class="de"/>`,
    lugar: `<path d="${LOMA}" fill="#BAD6B0"/><path d="M79.5 92V85.5H88.5V92Z" fill="#FFF6EA"/><path d="M77.5 86.2L84 80.5 90.5 86.2Z" fill="#E08B76"/><path d="M82.8 92V88.300H85.2V92Z" fill="#A9795E"/><path d="${cipres(95, 91, 13)}${cipres(100, 90, 9.5)}${cipres(19, 90, 13)}" fill="#7BA883"/>`,
    peinado: "M-3.500 35.500C-4.300 30.800-2 29.900 0 29.900S4.300 30.800 3.500 35.500C2.900 35 2.900 33.300 2.300 32.400 .8 32.700-1 32.400-1.900 31.500-2.500 32.900-2.900 34.900-3.500 35.500ZM-1.500 28.900a1.500 1.500 0 1 1 3 0a1.500 1.500 0 1 1-3 0Z",
  },
  cielo: {
    f: "ab", campo: "#A9CBA0", piel: "#DBA880", pelo: "#33303A",
    adorno: () => `<path d="${paralelo(-6.5)}L${p(1, 4)}A${r(ancho(4))} 3 0 0 1 ${p(-1, 4)}Z" fill="var(--fd)"/><path d="${estrella(0, 2, 1.15)}${estrella(-12.2, 1, 1, 0.8)}${estrella(12.2, 1, 1, 0.8)}" fill="var(--fc)"/>`,
    lugar: `<path d="M0 88H120V140H0Z" fill="#A5CFE2"/><path d="M66 92H72M95 94.500H101M75 97H80M14 91H20" stroke="#fff" stroke-width="1.300"/><path d="M78 88.500H93L90.500 92.500H80.500Z" fill="#C9785F"/><path d="M86.500 87V75.500C90 79 92 83 92.500 87ZM85 87V78.500C82.500 81 80.500 84 79.500 87Z" fill="#FFFAF0"/>`,
    peinado: "M-3.200 33.700C-4 30.400-2 29.400 .5 29.400 3 29.400 3.900 31.100 3.200 33.700 2.800 33 2.700 32.200 2 31.800 .2 32.400-1.500 32.200-2.300 31.900-2.800 32.500-2.900 33.200-3.200 33.700Z",
  },
  salvia: {
    f: "ba", campo: "#9BC29B", piel: "#F0C9AB", pelo: "#E9CB8C",
    adorno: () => `<path d="M0 17C-1.200 8 1.200-4 0-14" fill="none" class="de"/><path d="M0 14C-4 13.500-4.800 10-4.600 8-2 8.500-.3 10.500 0 14ZM0 10C4 9.500 5 6 4.700 4 2 4.500 .2 6.500 0 10ZM0 4C-4.300 3.500-5.400 0-5-2-2.200-1.500-.2 .5 0 4ZM0-1C4.300-1.500 5.200-5 4.800-7 2.200-6.500 .2-4.500 0-1ZM0-7C-3.500-7.500-4.500-10-4.200-12-1.800-11.500-.2-10 0-7Z" fill="var(--fa)" class="de"/>`,
    lugar: `<path d="${LOMA}" fill="#BFD8BC"/><g stroke-width="1.500"><path d="${pino(72, 92, 9)}${pino(84, 90, 9.5)}${pino(97, 90, 10)}${pino(17, 90, 10)}" fill="#8FB59B" stroke="#8FB59B"/><path d="${pino(78, 93, 13)}${pino(91, 92, 14)}${pino(23, 91, 13)}" fill="#6E9C82" stroke="#6E9C82"/></g>`,
    peinado: "M-5.200 32.700C-3.600 33.300 3.600 33.300 5.200 32.700 5.200 31.400 3.600 31.300 2.900 31.300 2.700 29.100 1.500 28.600 0 28.600S-2.700 29.100-2.900 31.300C-3.600 31.300-5.200 31.400-5.200 32.700Z",
    extra: `<path d="M-2.400 31H2.400" class="de"/>`,
  },
  lavanda: {
    f: "ab", campo: "#B7A5D6", piel: "#BF8A69", pelo: "#3B2A2E",
    adorno: () => { const z = (y) => [4, 3, 2, 1, 0, -1, -2, -3, -4].map((k) => p(Math.sin((k * Math.PI) / 8), y - (k % 2 ? 5 : k % 4 || !k ? 0 : 3))); return `<path d="M${z(-3).join("L")}L${z(3).reverse().join("L")}Z" fill="var(--fc)" class="de"/>`; },
    lugar: `<path d="${LOMA}" fill="#BAD6B0"/><path d="M64 95C78 87 98 84 120 89V98C100 93 82 93 64 95Z" fill="#C9BBE0"/><path d="${cipres(93, 89, 13)}${cipres(98.5, 89, 9)}${cipres(19, 90, 13)}" fill="#7BA883"/>`,
    peinado: "M-2.600 36.200C-5.500 35.700-5 29 0 29S5.500 35.700 2.600 36.200C2.900 34.700 2.900 33.200 2.200 32.200 .8 32.600-.8 32.600-2.200 32.200-2.900 33.200-2.900 34.700-2.600 36.200Z",
    surcos: `<path d="M52.500 97.500Q45 105 37 113M61.500 99.500Q58 106 54.500 113M70.500 101.500Q71.500 107 71.500 113M79 103Q83 107 87 111M22.500 98.500Q21.500 102 21 105" fill="none" stroke="#9C88C4" stroke-width="1.600"/>`,
  },
};

const dibujo = (id, tono) => { const t = T[tono], uso = (x, m) => `<use href="#${id}-${x}" ${m}/>`, [f1, f2] = t.f; return `<defs><clipPath id="${id}-m"><circle cx="60" cy="60" r="52"/></clipPath><path id="${id}-e" d="${gajo(1)}"/><path id="${id}-g" d="${gajo(0.309)}"/><path id="${id}-n" d="M15 34a4 4 0 0 1 1-7.900a6.500 6.500 0 0 1 12-1.800a4.900 4.900 0 0 1 5 9.700Z"/>
<linearGradient id="${id}-d" x2="0" y2="1"><stop stop-color="#98C8EA"/><stop offset=".5" stop-color="#C8E4F4"/><stop offset=".8" stop-color="#F6F6EC"/></linearGradient>
<linearGradient id="${id}-a" x2="0" y2="1"><stop stop-color="#B9C6EA"/><stop offset=".4" stop-color="#F3C8D3"/><stop offset=".68" stop-color="#FEDDB4"/></linearGradient></defs>
<g class="es" clip-path="url(#${id}-m)">
<path d="M8 8H112V112H8Z" fill="url(#${id}-d)"/>
<path d="M8 8H112V112H8Z" fill="url(#${id}-a)" style="opacity:calc(1 - var(--av))"/>
<g style="transform:translate(calc(95px - var(--av)*3px),calc(76px - var(--av)*38px))"><path class="ra" d="M0-9v-1.300M0 9v1.300M9 0h1.300M-9 0h-1.300M6.400 6.400l.9 .9M-6.400 6.400l-.9 .9M6.400-6.400l.9-.9M-6.400-6.400l-.9-.9"/><circle r="8.300" fill="#fff" opacity=".42"/><circle r="5.800" fill="#FBD67E"/><circle r="5.800" fill="#F6A97F" style="opacity:calc(1 - var(--av)*1.4)"/></g>
<g fill="#fff" opacity=".78">${uso("n", 'class="b" style="--y:34px"')}${uso("n", 'x="71" y="16" class="b" style="--y:46px"')}</g>
<g class="b" style="--y:3px"><path d="M0 91L17 76.500Q21.500 73 26 76.500L36.500 84.500 41 80.500Q44.500 78 48 80.500L56 86 75.500 72.500Q80 69 84.500 72.500L95 82 101 78.700Q104 77 107 78.700L120 88V140H0Z" fill="#BCC4E0"/><path d="M13.700 79.300L17 76.500Q21.500 73 26 76.500L29.500 79.200 26 78.500 22.800 81.200 19.500 78.500ZM71.200 75.500L75.500 72.500Q80 69 84.500 72.500L88 75.700 84 75.300 81 78 77.500 75Z" fill="#FAF8FC"/></g>
<path d="${nube(0, 92, [[15, -4, 9], [17, -1, 10], [15, 2, 9], [16, 0, 9.5], [18, -2, 11], [19, -2, 11], [20, 4, 11]])}V130H0Z" fill="#E3E8F5" class="u" style="--y:44px"/>
<g class="b" style="--y:20px">${t.lugar}</g>
<g class="b" style="--y:36px"><path d="M0 101C18 93 40 91 62 97S100 106 120 99V150H0Z" fill="${t.campo}"/>${t.surcos || ""}<g fill="none" stroke="#86634A" style="opacity:calc(1 - var(--av)*7)"><ellipse cx="41" cy="98.600" rx="7.500" ry="1.600" fill="var(--ink)" fill-opacity=".18" stroke="none"/><path d="M30.800 97.800h0M51.400 98.200h0" stroke-width="2.200"/></g></g>
<g fill="none" stroke="#fff" style="opacity:calc(1.200 - var(--av))"><path d="M41.300 56.800C41.700 54 43 51.500 45.300 49.300" stroke-width="1.700" stroke-dasharray="0 3.800" style="opacity:calc(1 - var(--av)*6)"/><g transform="translate(60 32)scale(.95)" stroke-width="1.500" stroke-dasharray="2.600 3" fill="#ffffff33">${uso("e", "")}${uso("g", 'stroke="none"')}</g></g>
<g class="av" fill="none" stroke="var(--ink)" stroke-width="1.400"><path d="M18 42Q20.500 39 23 42 25.500 39 28 42M28 51Q30 48.600 32 51 34 48.600 36 51"/></g>
<g class="u" style="--x:-70px;--y:-20px"><path d="${nube(-4, 92, [[14, -9, 9], [19, -3, 10.2], [14, 6, 8], [12, 7, 7.5], [9, 9, 6.8], [4, 12, 7]])}L-4 134Z" fill="#CFDEEF"/><path d="${nube(-4, 102, [[16, -9, 9.8], [19, 0, 10.5], [14, 6, 8.2], [11, 8, 7.4], [4, 11, 6.4]])}L-4 140Z" fill="#F3F8FD" class="nb"/></g>
<g class="u" style="--x:64px;--y:-24px"><path d="${nube(124, 95, [[-14, -9, 9], [-18, 0, 9.8], [-15, 5, 8.6], [-12, 6, 7.2], [-9, 8, 6.8], [-4, 13, 7.2]], 0)}L124 134Z" fill="#FBEEE3"/><path d="${nube(124, 104, [[-16, -10, 10], [-19, 2, 10.4], [-15, 6, 8.6], [-11, 8, 7.4], [-5, 12, 7]], 0)}L124 140Z" fill="#fff" class="nb"/></g>
<path d="${nube(38, 122, [[9, -13, 8.6], [15, -4, 8.6], [14, 4, 8], [8, 14, 9]])}Z" fill="#fff" class="u nb" style="--y:34px"/>
<path class="no" d="M8 8H112V112H8Z"/>
<g style="--s:calc(.56 + .39*var(--av));transform:translate(calc(41px + var(--av)*var(--av)*(3 - 2*var(--av))*19px),calc(70.400px - var(--av)*(1.2 - .2*var(--av))*38.400px)) scale(var(--s))"><g class="me">
<path d="M-4.300 26.500L-7.800 41M4.300 26.500L7.800 41" fill="none" class="li"/>
<g fill="none" class="cu"><path d="M-8.800 42.500C-10.800 46-7.500 48.500-9.500 53" style="--g:50deg;transform-origin:-8.800px 42.500px"/><path d="M8.800 42.500C9.800 45 8.500 47 9 50" style="--g:-54deg;transform-origin:8.800px 42.500px"/></g>
${uso("e", `fill="var(--f${f1})"`)}<path d="${gajo(0.809)}" fill="var(--f${f2})"/>${uso("g", `fill="var(--f${f1})"`)}${t.adorno()}
<path d="M-16.100-12C-18.600-8.800-20-4.800-20-.6-20 9-11.500 15.500-5 24H.5C-5 16.500-16.500 8-16.100-12Z" fill="var(--ink)" opacity=".11"/>
<path d="M9.500-14.700Q15.500-9.700 16.400-2.200" fill="none" stroke="#fff" stroke-width="2.200" opacity=".65"/>
${uso("e", 'fill="none" class="ti"')}
<path d="M-5 23.600Q0 25 5 23.600L4.300 27.200Q0 28.500-4.300 27.200Z" fill="var(--fc)" class="li"/>
<path d="M-5.500 42C-5.500 38-3.500 36.900 0 36.900S5.500 38 5.500 42Z" fill="var(--fd)"/><circle cy="33.500" r="3" fill="${t.piel}"/><path d="${t.peinado}" fill="${t.pelo}"/>${t.extra || ""}<path d="M-1.300 34.400h0M1.300 34.400h0" stroke="var(--ink)" stroke-width="1.100"/>
<path d="M-8 42L-6.900 48.500Q-6.600 50.200-5 50.200H5Q6.600 50.200 6.900 48.500L8 42Z" fill="#E3B981" class="li"/><path d="M-5.800 44.700L-4.600 46M-2.600 44.700L-1.400 46M.6 44.700L1.800 46M3.800 44.700L5 46M-3.800 48.400L-2.600 47.200M-.6 48.400L.6 47.200M2.600 48.400L3.800 47.200" class="mi"/>
<rect x="-9" y="40.700" width="18" height="2.800" rx="1.400" fill="#CB935B" class="li"/>
<path d="M-6 36.200Q-2.800 34.900 0 36.500 2.800 34.900 6 36.200V40.900Q2.800 39.600 0 41.200-2.800 39.600-6 40.900Z" fill="#FFFDF7" class="li"/><path d="M0 36.500V41.200" class="li"/>
</g></g>
<path class="br" d="M33 22q.6 3.200 3.800 3.800-3.200.6-3.800 3.800-.6-3.200-3.800-3.800 3.200-.6 3.800-3.800ZM84 57q.6 3.200 3.800 3.800-3.200.6-3.800 3.800-.6-3.200-3.800-3.800 3.200-.6 3.800-3.800Z" fill="#fff"/>
</g><circle cx="60" cy="60" r="52" fill="none" stroke="var(--ink)" stroke-width="1.800"/>`; };
return {
  k: "globo", n: "Globo", d: "Despega y sube mientras lees.", uno: "vuelo", varios: "vuelos",
  tonos: [
    ["coral", "Coral", { a: "#E98F7B", b: "#FBE9DA", c: "#F8CF95", d: "#B4584A" }],
    ["cielo", "Cielo", { a: "#7CA8CF", b: "#F6F3EA", c: "#F6DA96", d: "#44688E" }],
    ["salvia", "Salvia", { a: "#8DB699", b: "#F8F2DF", c: "#EBBE95", d: "#4F7A62" }],
    ["lavanda", "Lavanda", { a: "#AE9BD0", b: "#F7F0F8", c: "#F2BECB", d: "#6D5899" }],
  ],
  listo: () => "Tu globo ya vuela sobre las nubes.",
  // Quita ceros y espacios sobrantes de los trazos
  svg: (id, tono) => dibujo(id, tono).replace(/(\.\d*?)0+(?=[^\d.%])/g, (m, a) => (a === "." ? "" : a)).replace(/ d="([^"]+)"/g, (m, d) => ` d="${d.replace(/\s+(?=[-A-Za-z])/g, "").replace(/([A-Za-z])\s+/g, "$1")}"`).replace(/\n/g, ""),
  mini: () => `<g stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"><path d="M12 1.800C16.300 1.800 19.300 4.900 19.300 8.800 19.300 12.500 15.900 14.300 14 17H10C8.100 14.300 4.700 12.500 4.700 8.800 4.700 4.900 7.700 1.800 12 1.800Z" fill="var(--fa)"/><path d="M12 1.800C14.200 5 14.600 12 13 17H11C9.400 12 9.800 5 12 1.800Z" fill="var(--fb)"/><path d="M9.600 19.200H14.400L13.800 22.300H10.200Z" fill="#DDAE74"/></g>`,
};
})(),

constelacion: (() => {
// Constelación: las estrellas se encienden por turno, una línea las va uniendo y al final aparece la figura, como en los atlas antiguos.
const r1 = (x) => +x.toFixed(1), r3 = (x) => +x.toFixed(3);
const espejo = (cx, pts) => pts.map(([x, y, r]) => [2 * cx - x, y, r]);

// Estrella centrada en 0,0. Con r menor a 3 es un punto; si no, cuatro puntas (un poco más alta que ancha).
function estrella(r) {
  if (r < 3) return `M-${r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0Z`;
  const w = r1(r * .82), k = r1(r * .15);
  return `M0-${r}Q${k}-${k} ${w} 0 ${k} ${k} 0 ${r}-${k} ${k}-${w} 0-${k}-${k} 0-${r}Z`;
}

/* Cada figura: e = estrellas [x, y, tamaño], ruta = en qué orden las une la línea, f = la estrella dorada, d = el dibujo del atlas, p = polvo de estrellas */
const LIBRO_PAG = (s) => { const x = (n) => 60 + s * (60 - n); return `M60 45C${x(50)} 32 ${x(30)} 34.5 ${x(23)} 40V78C${x(30)} 72.5 ${x(50)} 70 60 83Z`; };
const FIGURAS = {
  libro: {
    e: [[60, 83, 4.4], [60, 45, 2.1], [40.5, 35.5, 2.1], [23, 40, 5], [23, 78, 2.1], [40.5, 73.5, 2.1], [79.5, 73.5, 2.1], [97, 78, 4.4], [97, 40, 6.6], [79.5, 35.5, 2.1]],
    ruta: [[0, 1, 2, 3, 4, 5, 0, 6, 7, 8, 9, 1]], f: 8,
    d: `<path d="M19 44V84C32 78 51 78 57 88H63C69 78 88 78 101 84V44" class="b"/><path d="${LIBRO_PAG(-1)}" class="b"/><path d="${LIBRO_PAG(1)}" class="b"/>` +
      `<path class="t" d="M30 47C37 43.5 47 44.5 54 51M30 55C37 51.5 47 52.5 54 59M30 63C37 59.500 47 60.500 54 67M90 47C83 43.5 73 44.5 66 51M90 55C83 51.500 73 52.500 66 59M90 63C85 60.500 80 60 76 61"/>`,
    p: "M36 20h.01M70 17h.01M88 24h.01M30 95h.01M52 101h.01M84 94h.01M50 26h.01M72 98h.01",
  },
  gato: {
    e: [[90, 57, 4.2], [97, 73, 2.1], [90, 88, 2.1], [75, 91, 3.6], [75, 66, 2.1], [65, 44, 2.1], [62.5, 23, 5.2], [55, 31.500, 1.8], [45, 31.500, 1.8], [37.5, 23, 6.2], [35, 44, 2.1], [44, 58, 2.1], [42, 92, 4.2]],
    ruta: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 3]], f: 9,
    d: `<path class="c" d="M74 89C88 94 99 86 97.500 73C96.500 65 89 64 90 57"/><path class="cc" d="M74 89C88 94 99 86 97.500 73C96.500 65 89 64 90 57"/>` +
      `<path class="b" d="M43.5 54C40.500 62 43 71 42 84C41.800 88 38.500 89 38.500 91.500C38.500 93.500 40 94 42 94H72C77 94 79.500 88 78.500 80C77 69 71 59 62.500 52.500Z"/>` +
      `<path class="b" d="M35 43C35 36 36 29 37.500 22.500C41 24.500 43.500 27.500 45.500 31C48.500 30 52 30 54.500 31C56.500 27.500 59 24.500 62.500 22.500C64 29 65 36 65 43C65 50 58.500 55.500 50 55.500S35 50 35 43Z"/>` +
      `<path class="t" d="M53 94C52 86 52.500 79 54 73M62 94C57 87 58 76 68 75M48.500 47.500C49 48.500 51 48.500 51.500 47.500M31 45L38.500 46M31.500 50L39 48.500M69 45L61.500 46M68.500 50L61 48.500"/>` +
      `<path class="o" d="M41 42C42.500 39.500 45.500 39.500 47 42C45.500 44 42.500 44 41 42ZM53 42C54.500 39.500 57.500 39.500 59 42C57.500 44 54.500 44 53 42Z"/>`,
    p: "M22 40h.01M27 66h.01M20 78h.01M80 30h.01M96 44h.01M74 20h.01M30 90h.01M60 104h.01",
  },
  ballena: {
    e: [[34, 28, 3.6], [43, 45.5, 2.1], [28, 50.5, 2.1], [18.500, 65, 5.6], [27, 79, 2.1], [52, 83.5, 4.2], [76, 72, 2.1], [82, 47.500, 2.1], [97, 37, 4.2], [83, 36, 1.8], [70, 30.5, 5.2], [63, 52, 2.1], [51, 27, 3.6]],
    ruta: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 7, 11, 1, 12]], f: 3,
    d: `<path class="b" d="M18.500 65C18 53 29 45.500 43 45.500C56 45.500 63 54 71 55C77 55.500 79.500 51 79 46.500C73 43 70 38 69.500 30.500C75 30 81 31.500 83 36C86.500 33 92 33.500 97 37C95 43 90 45 86.500 47.500C88 62 78 74 63 80C52 84.500 36 84 27.500 79C21.500 75.500 18.800 71 18.500 65Z"/>` +
      `<path class="t" d="M19 68C30 72 44 73 56 68M29 80C36 79 42 77 47 74M40 83C48 81 55 78 60 73M52 83.500C60 80 66 76 70 70M43 45.500C43 37 40 31 34 28M43 45.500C43 37 46 30 51 27"/><path class="o" d="M31 62.500A2 2 0 1 0 35 62.500A2 2 0 1 0 31 62.500Z"/>`,
    p: "M22 38h.01M60 18h.01M62 40h.01M94 58h.01M90 82h.01M40 98h.01M70 98h.01M100 66h.01",
  },
  mariposa: {
    e: [[60, 80, 4.2], [60, 57, 2.1], [60, 43, 3.6], [28, 30, 6.2], [25, 53, 2.1], [31, 71, 2.1], [45, 88, 3.6], [75, 88, 3.6], [89, 71, 2.1], [95, 53, 2.1], [92, 30, 5.6], [48, 26, 2.1], [72, 26, 2.1]],
    ruta: [[0, 1, 2, 3, 4, 1, 5, 6, 0, 7, 8, 1, 9, 10, 2, 11], [2, 12]], f: 3,
    d: [-1, 1].map((s) => { const x = (n) => r1(60 + s * (n - 60)); return `<path class="b" d="M61 50C${x(66)} 38 ${x(82)} 26 ${x(93)} 29C${x(99)} 31.500 ${x(98)} 46 ${x(92)} 54C${x(84)} 60 ${x(70)} 59 60 56Z"/><path class="b" d="M60 57C${x(72)} 58 ${x(88)} 62 ${x(89)} 71C${x(89.5)} 80 ${x(82)} 90 ${x(75)} 89C${x(68)} 87 ${x(63)} 76 60 66Z"/><path class="t" d="M${x(66)} 50C${x(71)} 42 ${x(80)} 35 ${x(88)} 35.500C${x(90.5)} 42 ${x(87)} 49 ${x(82)} 52C${x(77)} 54 ${x(71)} 53.500 ${x(66)} 50ZM${x(67)} 62C${x(74)} 62 ${x(82)} 66 ${x(83)} 71C${x(83)} 78 ${x(79)} 83 ${x(75.5)} 82.500C${x(71)} 79 ${x(68)} 70 ${x(67)} 62ZM${x(61)} 41C${x(63)} 34 ${x(67)} 29 ${x(72)} 26"/>`; }).join("") +
      `<path class="b" d="M60 42C63 42 63.500 47 62.800 51C63.500 58 62.500 72 60 80C57.500 72 56.500 58 57.200 51C56.500 47 57 42 60 42Z"/>`,
    p: "M60 14h.01M40 16h.01M82 16h.01M14 62h.01M106 62h.01M60 98h.01M28 92h.01M92 92h.01",
  },
};

// Reparte el avance: la línea corre siempre a la misma velocidad y cada estrella se enciende cuando la línea la alcanza.
function turnos({ e, ruta }) {
  const COSTO = 8, t = [], orden = [], tramos = []; let s = 0;
  for (const camino of ruta) camino.forEach((i, n) => {
    if (n) { const j = camino[n - 1], L = Math.hypot(e[i][0] - e[j][0], e[i][1] - e[j][1]); tramos.push({ j, i, s, L }); s += L; }
    if (t[i] == null) { t[i] = s; orden.push(i); s += COSTO; }
  });
  const k = .97 / s;
  return { t: t.map((x) => r3(x * k)), orden, tramos: tramos.map((x) => ({ ...x, s: r3(x.s * k), d: r3(x.L * k) })) };
}

function svg(id, tono) {
  const F = FIGURAS[tono] || FIGURAS.libro, { e, f, d, p } = F, { t, orden, tramos } = turnos(F);
  const aire = (r) => r < 3 ? r + 1.6 : r * .62 + 1; // la línea no toca la estrella, como en los mapas del cielo
  const lineas = tramos.map(({ j, i, s, L, d }) => {
    const [x1, y1, a] = e[j], [x2, y2, b] = e[i], ux = (x2 - x1) / L, uy = (y2 - y1) / L, g = aire(a), h = aire(b);
    return `<path class="l" d="M${r1(x1 + ux * g)} ${r1(y1 + uy * g)}L${r1(x2 - ux * h)} ${r1(y2 - uy * h)}" style="--l:${r1(L - g - h)};--t:${s};--d:${d}"/>`;
  }).join("");
  const puntos = e.map(([x, y]) => `M${x} ${y}h.01`).join("");
  const estrellas = orden.map((i, n) => `<g transform="translate(${e[i][0]} ${e[i][1]})" style="--p:${n ? t[orden[n - 1]] : -1};--t:${t[i]}"><circle class="n" r="5"/><path class="e${e[i][2] > 3 ? " m" : ""}${i === f ? " w" : ""}" d="${estrella(e[i][2])}"/></g>`).join("");
  return `<defs><clipPath id="${id}-c"><circle cx="60" cy="60" r="52"/></clipPath></defs><circle class="s" cx="60" cy="60" r="52"/>` +
    `<g clip-path="url(#${id}-c)"><path class="v" d="M2 88C26 72 46 78 64 58S96 26 122 22V50C102 50 92 64 76 80S30 96 2 116Z"/><path class="p" d="${p}"/></g>` +
    `<circle class="r" cx="60" cy="60" r="47.500"/><g class="z">${d}</g><path class="u" d="${puntos}"/>${lineas}${estrellas}<circle cx="60" cy="60" r="52" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`;
}

const MINI = {
  libro: ["M12 17V9.500Q8.500 6.500 5 8.500V15.500Q8.500 14 12 17Q15.500 14 19 15.500V8.500Q15.500 6.500 12 9.500", "M12 17h.01M5 8.500h.01M5 15.500h.01M19 15.500h.01M19 8.500h.01"],
  gato: ["M18.500 11.500L19.500 15L16.500 18H8.500L9 12L7 9L7.500 5L9.500 7H11.500L13.500 5L14 9L16 13.500V18", "M7.500 5h.01M13.500 5h.01M18.500 11.500h.01M8.500 18h.01M16 18h.01"],
  ballena: ["M4 13Q6 8.500 10 9T17 10L15 6L17.500 7.500L20.500 7L17 10Q17 15 11 17Q5 17.500 4 13", "M4 13h.01M10 9h.01M15 6h.01M20.500 7h.01M11 17h.01"],
  mariposa: ["M12 9L5.500 6L5 11L12 12L6.500 14.500L9 18L12 16L15 18L17.500 14.500L12 12L19 11L18.500 6L12 9V16", "M5.500 6h.01M18.500 6h.01M9 18h.01M15 18h.01M12 9h.01"],
};
const mini = (tono) => { const [l, p] = MINI[tono] || MINI.libro; return `<circle cx="12" cy="12" r="10.800" fill="var(--fa)" stroke="var(--ink)" stroke-width="1.2"/><path d="${l}" fill="none" stroke="var(--fc)" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/><path d="${p}" stroke="var(--fd)" stroke-width="2.600" stroke-linecap="round"/>`; };
return {
  k: "constelacion", n: "Constelación", d: "Une las estrellas mientras lees.", uno: "constelación", varios: "constelaciones",
  tonos: [
    ["libro", "Libro", { a: "#2E3A57", b: "#4F6090", c: "#C9D6F0", d: "#FFF3D6" }],
    ["gato", "Gato", { a: "#3A3457", b: "#64598F", c: "#DCD2F2", d: "#FFF0D2" }],
    ["ballena", "Ballena", { a: "#234258", b: "#417089", c: "#C4E0EC", d: "#FFF6DC" }],
    ["mariposa", "Mariposa", { a: "#43324F", b: "#7D5579", c: "#EFD5E4", d: "#FFF1D0" }],
  ],
  listo: (tono) => ({ gato: "La constelación del gato está completa.", ballena: "Tu ballena ya nada entre estrellas.", mariposa: "Tu mariposa ya vuela entre estrellas." })[tono] || "Tu libro ya brilla en el cielo.",
  svg, mini,
};
})(),

anillo: {
  k: "anillo", n: "Anillo", d: "El anillo de siempre.", uno: "anillo", varios: "anillos",
  tonos: [["azul", "Azul", { a: "var(--accent)", b: "var(--good)" }], ["cobre", "Cobre", { a: "var(--warm)", b: "var(--warm)" }], ["lila", "Lila", { a: "#8E7BB5", b: "#8E7BB5" }]],
  listo: () => "Cerraste tu anillo.",
  svg: () => `<circle cx="60" cy="60" r="51" fill="none" stroke="var(--line2)" stroke-opacity=".55" stroke-width="7"/><circle class="arco" cx="60" cy="60" r="51" fill="none" stroke-width="7" stroke-linecap="round" stroke-dasharray="320.44" transform="rotate(-90 60 60)" style="stroke-dashoffset:calc(320.44px * (1 - var(--av)));opacity:clamp(0, calc(var(--av) * 100), 1)"/>`,
  mini: () => `<circle cx="12" cy="12" r="10.5" fill="var(--fb)"/><path d="m7.4 12.5 3.1 3.1 6.1-6.8" fill="none" stroke="var(--surface)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
},
};
