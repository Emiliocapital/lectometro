// Vista previa al compartir el enlace de un perfil: /u/usuario
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export async function onRequestGet({ params, env, request }) {
  const r = await env.ASSETS.fetch(new URL("/", request.url));
  let html = await r.text();
  const u = await env.DB.prepare("SELECT nombre, usuario, titular FROM usuarios WHERE usuario=? AND baja IS NULL").bind(String(params.usuario || "").toLowerCase()).first();
  if (u) {
    const t = `${u.nombre} (@${u.usuario}) en Lectómetro`, d = u.titular || `Mira lo que está leyendo ${u.nombre.split(" ")[0]} en Lectómetro.`;
    // con función: en un texto, «$&» o «$`» de un nombre meterían pedazos de la página
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(t)}</title>`).replace(/<meta property="og:title"[^>]*>/, () => `<meta property="og:title" content="${esc(t)}">`).replace(/<meta property="og:description"[^>]*>/, () => `<meta property="og:description" content="${esc(d)}">`);
  }
  const h = new Headers(r.headers); ["etag", "content-length", "content-encoding", "access-control-allow-origin"].forEach((k) => h.delete(k)); h.set("content-type", "text/html; charset=utf-8"); h.set("cache-control", "no-cache"); // conserva las cabeceras de seguridad de _headers
  return new Response(html, { headers: h });
}
