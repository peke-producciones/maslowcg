import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import { normalizarFuente } from "@/lib/fuente";
import { limitar } from "@/lib/seguridad";

const corto = z.string().trim().max(100).optional();
const esquema = z.object({
  tipo: z.enum(["vista_vacante", "postulacion_iniciada", "postulacion_enviada"]),
  vacante_id: z.uuid(),
  visitante: z.string().max(64).optional(),
  utm_source: corto, utm_medium: corto, utm_campaign: corto,
  referente: z.string().max(200).optional(),
});

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse/i;

/** Recibe eventos de analítica propios (enviados con navigator.sendBeacon). */
export async function POST(req: NextRequest) {
  if (BOTS.test(req.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });
  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(await req.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const r = esquema.safeParse(cuerpo);
  if (!r.success) return new NextResponse(null, { status: 400 });
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
  if (!(await limitar(`eventos:${ip}`, 120, 600))) return new NextResponse(null, { status: 429 });

  const e = r.data;
  const sb = crearClienteAdmin();
  // Una vista por visitante y vacante cada 30 minutos.
  if (e.tipo === "vista_vacante" && e.visitante) {
    const desde = new Date(Date.now() - 30 * 60_000).toISOString();
    const { count } = await sb.from("eventos").select("id", { count: "exact", head: true })
      .eq("tipo", "vista_vacante").eq("vacante_id", e.vacante_id).eq("visitante", e.visitante).gte("created_at", desde);
    if (count) return new NextResponse(null, { status: 204 });
  }
  const { error } = await sb.from("eventos").insert({
    tipo: e.tipo, vacante_id: e.vacante_id, visitante: e.visitante ?? null,
    fuente: normalizarFuente(e.utm_source, e.referente),
    utm_source: e.utm_source ?? null, utm_medium: e.utm_medium ?? null, utm_campaign: e.utm_campaign ?? null,
    referente: e.referente ?? null,
  });
  if (error && error.code !== "23503") console.error("[eventos]", error.message);
  return new NextResponse(null, { status: 204 });
}
