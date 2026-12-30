// Lectómetro · señales para reconocer a quien fue dado de baja. Nunca se guarda la IP ni el correo tal cual: solo una huella que no se puede revertir sin la clave del servidor
import { claveCron } from "./avisos.js";
const DIA = 864e5, hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function huella(env, tipo, v) { const k = await crypto.subtle.importKey("raw", new TextEncoder().encode((await claveCron(env)) + "veto"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(tipo + ":" + v))).slice(0, 40); }
/* ana.perez+2@gmail.com y anaperez@gmail.com son el mismo buzón */
export function mismoBuzon(e) { let [u, d] = String(e).toLowerCase().split("@"); u = u.split("+")[0]; if (d === "googlemail.com") d = "gmail.com"; if (d === "gmail.com") u = u.replace(/\./g, ""); return `${u}@${d}`; }
const red = (ip) => { if (!ip.includes(":")) return ip; const [a, b = ""] = ip.split("::"), i = a.split(":").filter(Boolean), f = b.split(":").filter(Boolean); return [...i, ...(ip.includes("::") ? Array(Math.max(0, 8 - i.length - f.length)).fill("0") : []), ...f].slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":"); }; // en IPv6, la casa son los primeros cuatro grupos
const aparato = (req) => (req.headers.get("cookie") || "").match(/(?:^|;\s*)lm_d=([a-f0-9]{32})(?:;|$)/)?.[1] || "";
export function galletaAparato(req) { const v = aparato(req) || hex(crypto.getRandomValues(new Uint8Array(16))); return { id: v, galleta: `lm_d=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${400 * 86400}` }; }
export async function senalesDe(env, req, email, id = aparato(req)) {
  const ip = req.headers.get("cf-connecting-ip") || "", l = [["correo", mismoBuzon(email)], ...(id ? [["aparato", id]] : []), ...(ip ? [["red", red(ip)]] : [])];
  return Promise.all(l.map(async ([t, v]) => [t, await huella(env, t, v)]));
}
export async function anotarSenales(env, uid, l) { const t = Date.now(); await env.DB.batch([...l.map(([k, h]) => env.DB.prepare("INSERT INTO senales VALUES (?,?,?,?) ON CONFLICT(user_id,tipo,hash) DO UPDATE SET visto=excluded.visto").bind(uid, k, h, t)), env.DB.prepare("DELETE FROM senales WHERE tipo<>'correo' AND visto<?").bind(t - 90 * DIA)]); }
/* Correo o aparato iguales: no entra. Solo la misma red: entra y se avisa, porque una casa, escuela o compañía comparte red con gente inocente */
export async function vetado(env, l) {
  const r = (await env.DB.prepare(`SELECT tipo FROM vetos WHERE (${l.map(() => "(tipo=? AND hash=?)").join(" OR ")}) AND (tipo<>'red' OR creado>?)`).bind(...l.flat(), Date.now() - 90 * DIA).all()).results.map((x) => x.tipo);
  return r.some((t) => t !== "red") ? "no" : r.length ? "red" : "";
}
export const vetar = (env, uid) => env.DB.prepare("INSERT OR REPLACE INTO vetos SELECT tipo, hash, user_id, ? FROM senales WHERE user_id=?").bind(Date.now(), uid);
