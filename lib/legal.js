// Lectómetro · quién responde por los datos. Vive en la base (ajustes → legal) y no en el código, que es público
const VACIO = { responsable: "Quien administra Lectómetro", domicilio: "el que se indica al escribirnos", contacto: "Perfil → Buzón" };
export async function datosLegales(env) { try { const r = await env.DB.prepare("SELECT valor FROM ajustes WHERE clave='legal'").first(); return { ...VACIO, ...JSON.parse(r?.valor || "{}") }; } catch { return VACIO; } }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export async function paginaLegal({ request, env }) {
  const [r, d] = await Promise.all([env.ASSETS.fetch(request), datosLegales(env)]); if (r.status !== 200) return r;
  const t = (await r.text()).replace(/\{\{(responsable|domicilio|contacto)\}\}/g, (_, k) => esc(d[k])), h = new Headers(r.headers); ["etag", "content-length", "content-encoding"].forEach((k) => h.delete(k)); h.set("cache-control", "no-cache"); return new Response(t, { headers: h });
}
