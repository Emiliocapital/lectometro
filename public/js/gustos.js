// Lectómetro · gustos de cada persona según lo que registra (lo usan la app y el servidor)
const DIA = 864e5;
/* libros: [{ autor, genero, pags, min, terminado, estrellas, ultimo }] → géneros y autores ordenados por cuánto los lee */
export function calcularGustos(libros, ahora = Date.now()) {
  const peso = (b) => {
    const base = 1 + Math.log2(1 + (b.pags || 0) / 40) + Math.log2(1 + (b.min || 0) / 60) + (b.terminado ? 1.5 : 0), est = b.estrellas >= 4 ? 1.5 : b.estrellas && b.estrellas <= 2 ? -4 : 0;
    const dias = b.ultimo ? Math.max(0, (ahora - b.ultimo) / DIA) : 180;
    return (base + est) * (0.4 + 0.6 * Math.pow(0.5, dias / 120)); // lo reciente cuenta más
  };
  const junta = (claves) => {
    const m = new Map();
    libros.forEach((b) => claves(b).forEach((n) => { const x = m.get(n) || { n, libros: 0, pags: 0, min: 0, peso: 0 }; x.libros++; x.pags += b.pags || 0; x.min += b.min || 0; x.peso += peso(b); m.set(n, x); }));
    const l = [...m.values()].filter((x) => x.peso > 0).sort((a, b) => b.peso - a.peso), t = l.reduce((a, x) => a + x.peso, 0);
    return l.map((x) => ({ ...x, pct: t ? x.peso / t : 0 }));
  };
  return { generos: junta((b) => (b.genero && b.genero !== "Otro" ? [b.genero] : [])), autores: junta((b) => String(b.autor || "").split(/,| y | & /).map((a) => a.trim()).filter((a) => a && !/^an[oó]nimo$|^varios/i.test(a)).slice(0, 2)) };
}
