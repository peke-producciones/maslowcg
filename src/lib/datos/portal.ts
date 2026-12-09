import "server-only";
import type { crearClienteServidor } from "@/lib/supabase/server";

type Sb = Awaited<ReturnType<typeof crearClienteServidor>>;

export async function opcionesVacante(sb: Sb) {
  const [{ data: areas }, { data: equipo }, { data: aj }] = await Promise.all([
    sb.from("areas").select("id, nombre").order("orden"),
    sb.from("perfiles").select("id, nombre, apellidos").in("rol", ["admin", "reclutador"]).eq("activo", true).order("nombre"),
    sb.from("ajustes").select("valor").eq("clave", "requiere_aprobacion").maybeSingle(),
  ]);
  return {
    areas: areas ?? [],
    reclutadores: (equipo ?? []).map((p) => ({ id: p.id, nombre: `${p.nombre} ${p.apellidos}`.trim() })),
    requiereAprobacion: aj?.valor === true,
  };
}
