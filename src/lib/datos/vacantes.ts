import "server-only";
import { unstable_cache } from "next/cache";
import { crearClientePublico } from "@/lib/supabase/publico";
import type { Database } from "@/lib/database.types";

export type VacantePublica = Database["public"]["Views"]["vacantes_publicas"]["Row"];
export type Tipo = Database["public"]["Enums"]["tipo_vacante"];
export type Modalidad = Database["public"]["Enums"]["modalidad"];

export type Filtros = {
  q?: string;
  area?: string;
  ciudad?: string;
  modalidad?: Modalidad;
  tipo?: Tipo;
  apoyo?: number;
  orden?: "recientes" | "apoyo";
  pagina?: number;
};

export const POR_PAGINA = 12;

const TIPOS: Tipo[] = ["practicas", "servicio_social", "empleo"];
const MODALIDADES: Modalidad[] = ["presencial", "hibrido", "remoto"];

/** Lee y valida los filtros desde los parámetros de la URL. */
export function leerFiltros(sp: Record<string, string | string[] | undefined>): Filtros {
  const uno = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v)?.trim() || undefined; };
  const apoyo = Number(uno("apoyo"));
  const pagina = Number(uno("pagina"));
  const tipo = uno("tipo") as Tipo | undefined;
  const modalidad = uno("modalidad") as Modalidad | undefined;
  return {
    q: uno("q")?.slice(0, 80),
    area: uno("area"),
    ciudad: uno("ciudad")?.slice(0, 60),
    tipo: tipo && TIPOS.includes(tipo) ? tipo : undefined,
    modalidad: modalidad && MODALIDADES.includes(modalidad) ? modalidad : undefined,
    apoyo: Number.isFinite(apoyo) && apoyo > 0 ? apoyo : undefined,
    orden: uno("orden") === "apoyo" ? "apoyo" : "recientes",
    pagina: Number.isFinite(pagina) && pagina > 1 ? Math.floor(pagina) : 1,
  };
}

const sinAcentos = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");

const COLUMNAS_LISTA =
  "id, slug, titulo, tipo, modalidad, ciudad, estado, apoyo_min, apoyo_max, apoyo_a_convenir, descripcion_empresa, resumen, publicada_at, area_nombre, area_slug, es_demo";

export async function buscarVacantes(f: Filtros) {
  const sb = crearClientePublico();
  let q = sb.from("vacantes_publicas").select(COLUMNAS_LISTA, { count: "exact" });
  if (f.q) q = q.textSearch("busqueda", sinAcentos(f.q), { config: "spanish", type: "websearch" });
  if (f.area) q = q.eq("area_slug", f.area);
  if (f.ciudad) q = q.eq("ciudad", f.ciudad);
  if (f.tipo) q = q.eq("tipo", f.tipo);
  if (f.modalidad) q = q.eq("modalidad", f.modalidad);
  if (f.apoyo) q = q.or(`apoyo_max.gte.${f.apoyo},apoyo_min.gte.${f.apoyo}`);
  q = f.orden === "apoyo"
    ? q.order("apoyo_max", { ascending: false, nullsFirst: false }).order("publicada_at", { ascending: false })
    : q.order("publicada_at", { ascending: false });
  const desde = ((f.pagina ?? 1) - 1) * POR_PAGINA;
  const { data, count, error } = await q.range(desde, desde + POR_PAGINA - 1);
  if (error) throw error;
  return { vacantes: data ?? [], total: count ?? 0 };
}

export const obtenerVacante = (slug: string) =>
  unstable_cache(
    async () => {
      const { data } = await crearClientePublico().from("vacantes_publicas").select("*").eq("slug", slug).maybeSingle();
      return data;
    },
    ["vacante", slug],
    { tags: ["vacantes", `vacante:${slug}`], revalidate: 300 },
  )();

/** Lectura sin caché (para postularse: siempre el estado actual). */
export async function obtenerVacanteFresca(slug: string) {
  const { data } = await crearClientePublico().from("vacantes_publicas").select("*").eq("slug", slug).maybeSingle();
  return data;
}

/** Para vacantes que ya no están publicadas (QR y enlaces viejos). */
export async function resolverVacante(params: { slug?: string; legacy?: number }) {
  const { data } = await crearClientePublico().rpc("resolver_vacante", { p_slug: params.slug, p_legacy: params.legacy });
  return data?.[0] ?? null;
}

export const vacantesRecientes = unstable_cache(
  async (limite: number = 6) => {
    const { data } = await crearClientePublico().from("vacantes_publicas").select(COLUMNAS_LISTA)
      .order("publicada_at", { ascending: false }).limit(limite);
    return data ?? [];
  },
  ["vacantes-recientes"],
  { tags: ["vacantes"], revalidate: 300 },
);

export const vacantesSimilares = async (v: { id: string; area_id: number | null; ciudad: string | null }) => {
  const sb = crearClientePublico();
  let q = sb.from("vacantes_publicas").select(COLUMNAS_LISTA).neq("id", v.id).limit(3).order("publicada_at", { ascending: false });
  if (v.area_id) q = q.eq("area_id", v.area_id);
  const { data } = await q;
  if (data && data.length > 0) return data;
  const { data: otras } = await sb.from("vacantes_publicas").select(COLUMNAS_LISTA).neq("id", v.id).limit(3).order("publicada_at", { ascending: false });
  return otras ?? [];
};

export const opcionesFiltros = unstable_cache(
  async () => {
    const sb = crearClientePublico();
    const [{ data: areas }, { data: ciudades }] = await Promise.all([
      sb.from("areas").select("id, nombre, slug").order("orden"),
      sb.from("vacantes_publicas").select("ciudad"),
    ]);
    const unicas = [...new Set((ciudades ?? []).map((c) => c.ciudad).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "es"));
    return { areas: areas ?? [], ciudades: unicas };
  },
  ["opciones-filtros"],
  { tags: ["vacantes"], revalidate: 600 },
);

export type VacanteLista = Awaited<ReturnType<typeof buscarVacantes>>["vacantes"][number];
