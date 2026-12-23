// Vista previa al compartir el enlace de un perfil: /u/usuario
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export async function onRequestGet({ params, env, request }) {
  const r = await env.ASSETS.fetch(new URL("/", request.url));
  let html = await r.text();
  const u = await env.DB.prepare("SELECT nombre, usuario, titular FROM usuarios WHERE usuario=?").bind(String(params.usuario || "").toLowerCase()).first();
  if (u) {
    const t = `${u.nombre} (@${u.usuario}) en Lectómetro`, d = u.titular || `Mira lo que está leyendo ${u.nombre.split(" ")[0]} en Lectómetro.`;
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(t)}</title>`).replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(t)}">`).replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(d)}">`);
  }
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
}
