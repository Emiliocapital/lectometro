// Lectómetro · funciona sin conexión para la estructura y las portadas ya vistas
const V = "lm-v14", IMG = "lm-img";
const BASE = ["/", "/styles.css", "/js/app.js", "/js/base.js", "/js/ui.js", "/js/social.js", "/js/portada.js", "/js/widgets.js", "/js/meta.js", "/js/figuras.js", "/js/avisos.js", "/js/gustos.js", "/js/pantalla.js", "/js/panel.js", "/js/legal.js", "/js/club.js", "/js/chat.js", "/js/niveles.js", "/js/motor.js", "/js/motor3d.js", "/js/papel.js", "/js/pliegue.js", "/js/diario.js", "/js/guia.js", "/manifest.webmanifest", "/icons/icono.svg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== IMG).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.origin === location.origin && u.pathname.startsWith("/api/") && !u.pathname.startsWith("/api/img") && !u.pathname.startsWith("/api/portadas/")) return;
  const imagen = e.request.destination === "image";
  if (imagen) { e.respondWith(caches.open(IMG).then(async (c) => { const hit = await c.match(e.request); if (hit) return hit; try { const r = await fetch(e.request); if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; } catch { return hit || Response.error(); } })); return; }
  if (u.origin !== location.origin) return;
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request).catch(() => caches.match("/"))); return; }
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copia = r.clone(); caches.open(V).then((c) => c.put(e.request, copia)); } return r; }).catch(() => caches.match(e.request)));
});

/* Recordatorios: el aviso llega vacío y aquí se pide el texto personalizado de quien tiene la sesión */
self.addEventListener("push", (e) => e.waitUntil((async () => {
  let a = null; try { const r = await fetch("/api/recordatorios/ultimo", { credentials: "same-origin" }); if (r.ok) a = (await r.json()).aviso; } catch {}
  a = a || { titulo: "Lectómetro", cuerpo: "Tienes algo nuevo. Ábrelo para verlo.", url: "/" };
  await self.registration.showNotification(a.titulo, { body: a.cuerpo, icon: "/icons/icono-192.png", badge: "/icons/icono-192.png", tag: a.tag || "lectura", renotify: true, data: { url: a.url } });
})()));
self.addEventListener("notificationclick", (e) => { e.notification.close(); const url = e.notification.data?.url || "/leer";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => { const c = cs.find((x) => new URL(x.url).origin === location.origin); if (c) { c.postMessage({ ir: url }); return c.focus(); } return self.clients.openWindow(url); }));
});
