// Pages no tiene reloj propio: este Worker solo da la señal; la lógica vive en lib/avisos.js
import { claveCron } from "../lib/avisos.js";
export default {
  async scheduled(_, env) {
    const r = await fetch("https://lectometro.pages.dev/api/tareas/recordatorios", { method: "POST", headers: { "x-lm": "1", "x-cron": await claveCron(env) } });
    console.log("recordatorios", r.status, await r.text());
  },
};
