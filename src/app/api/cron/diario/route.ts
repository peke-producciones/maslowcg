import { timingSafeEqual } from "node:crypto";
import { aplicarRetencion, cerrarVencidas, enviarAlertas, limpiar } from "@/lib/tareas";
import { crearClienteAdmin } from "@/lib/supabase/admin";

export const maxDuration = 60;

function autorizado(req: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto) return false;
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const b = Buffer.from(`Bearer ${secreto}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Tarea programada: vencimientos, alertas, retención y limpieza.
 * La llama cada hora la función programada de Netlify (netlify/functions/tarea-programada.mts)
 * y, como respaldo, GitHub Actions (.github/workflows/tarea-programada.yml).
 * Cada corrida trabaja por lotes con límite de tiempo; lo pendiente se hace en la siguiente.
 */
export async function GET(req: Request) {
  if (!autorizado(req)) return new Response("No autorizado", { status: 401 });
  const sb = crearClienteAdmin();
  const hasta = Date.now() + 7_000;
  const resultado: Record<string, unknown> = {};
  const paso = async (nombre: string, fn: () => Promise<unknown>) => {
    try { resultado[nombre] = await fn(); } catch (e) { console.error(`[cron] ${nombre}`, e); resultado[nombre] = "error"; }
  };
  await paso("vencidas", () => cerrarVencidas(sb));
  await paso("alertas", () => enviarAlertas(sb, hasta));
  await paso("retencion", () => aplicarRetencion(sb, hasta));
  await paso("limpieza", () => limpiar(sb));
  console.log("[cron]", resultado);
  return Response.json(resultado);
}
