import "server-only";
import { z } from "zod";
import { env } from "@/lib/env";
import type { crearClienteServidor } from "@/lib/supabase/server";

type Sb = Awaited<ReturnType<typeof crearClienteServidor>>;

export type Kpis = {
  vistas: number; visitantes: number; iniciadas: number; postulaciones: number; contratados: number;
  dias_para_cubrir: number | null;
};
export type Desglose = { clave: string; vistas?: number; postulaciones: number; contratados: number; vacantes?: number; dias_para_cubrir?: number | null };
export type FilaVacante = {
  id: string; titulo: string; slug: string; ciudad: string; estatus: string; area: string | null; reclutador: string | null;
  publicada_at: string | null; vistas: number; postulaciones: number; contratados: number; dias_para_cubrir: number | null;
};
export type Estadisticas = {
  agrupacion: "dia" | "semana";
  serie: { f: string; vistas: number; postulaciones: number }[];
  por_area: Desglose[]; por_ciudad: Desglose[]; por_reclutador: Desglose[]; por_fuente: Desglose[]; por_universidad: Desglose[];
  embudo: Record<string, number>;
  vacantes: FilaVacante[];
  kpis: Kpis; kpis_anterior: Kpis;
  publicadas_ahora: number;
};

export const periodos = [
  { clave: "7", etiqueta: "Últimos 7 días", dias: 7 },
  { clave: "30", etiqueta: "Últimos 30 días", dias: 30 },
  { clave: "90", etiqueta: "Últimos 90 días", dias: 90 },
  { clave: "365", etiqueta: "Últimos 12 meses", dias: 365 },
] as const;

export const etiquetaFuente: Record<string, string> = {
  directo: "Directo o desconocido", linkedin: "LinkedIn", instagram: "Instagram", facebook: "Facebook",
  whatsapp: "WhatsApp", tiktok: "TikTok", google: "Google", correo: "Correo (alertas)", otro: "Otros sitios",
};

/** Fecha de hoy en Monterrey como YYYY-MM-DD. */
export function hoyMty() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Monterrey" }).format(new Date());
}
function sumarDias(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export type FiltrosEstadisticas = { periodo: string; desde: string; hasta: string; area: number | null; reclutador: string | null };

/** Interpreta los parámetros de la URL (compartidos por la página y la exportación). */
export function leerFiltros(sp: Record<string, string | string[] | undefined>): FiltrosEstadisticas {
  const uno = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const hoy = hoyMty();
  let periodo = uno("periodo") || "30";
  let desde: string, hasta: string;
  const d = fecha.safeParse(uno("desde")), h = fecha.safeParse(uno("hasta"));
  if (periodo === "personalizado" && d.success && h.success && d.data <= h.data) {
    desde = d.data; hasta = h.data > hoy ? hoy : h.data;
    if (sumarDias(desde, 1095) < hasta) desde = sumarDias(hasta, -1095);
  } else {
    const p = periodos.find((x) => x.clave === periodo) ?? periodos[1];
    periodo = p.clave; hasta = hoy; desde = sumarDias(hoy, -(p.dias - 1));
  }
  const area = Number(uno("area"));
  const rec = z.uuid().safeParse(uno("reclutador"));
  return { periodo, desde, hasta, area: Number.isInteger(area) && area > 0 ? area : null, reclutador: rec.success ? rec.data : null };
}

export function filtrosAQuery(f: FiltrosEstadisticas, extra: Record<string, string> = {}) {
  const q = new URLSearchParams({ periodo: f.periodo, ...extra });
  if (f.periodo === "personalizado") { q.set("desde", f.desde); q.set("hasta", f.hasta); }
  if (f.area) q.set("area", String(f.area));
  if (f.reclutador) q.set("reclutador", f.reclutador);
  return q.toString();
}

export async function obtenerEstadisticas(sb: Sb, f: FiltrosEstadisticas) {
  const { data, error } = await sb.rpc("estadisticas", {
    p_desde: f.desde, p_hasta: f.hasta,
    p_area: f.area ?? undefined, p_reclutador: f.reclutador ?? undefined,
    // Las vacantes de ejemplo solo cuentan fuera de producción.
    p_demo: !env.esProduccion,
  });
  if (error) throw new Error(`[estadisticas] ${error.message}`);
  return data as unknown as Estadisticas;
}

export const conversion = (postulaciones: number, vistas: number) => (vistas > 0 ? postulaciones / vistas : null);
