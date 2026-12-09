// Función programada de Netlify (plan gratuito): cada hora llama a la tarea del sitio.
// Solo corre en el despliegue de producción. Necesita la variable CRON_SECRET en Netlify.
import type { Config } from "@netlify/functions";

export default async () => {
  const url = `${process.env.URL}/api/cron/diario`;
  const r = await fetch(url, { headers: { authorization: `Bearer ${process.env.CRON_SECRET ?? ""}` } });
  console.log("[tarea-programada]", r.status, await r.text());
  return new Response(null, { status: 204 });
};

export const config: Config = { schedule: "@hourly" };
