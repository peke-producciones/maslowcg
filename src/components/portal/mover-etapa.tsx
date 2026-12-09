import { cambiarEtapa } from "@/app/portal/postulaciones/acciones";
import { etiquetaEtapa, ordenEtapas } from "@/lib/formato";
import type { Database } from "@/lib/database.types";

/** Cambio de etapa accesible (sin arrastrar): un selector y un botón. */
export function MoverEtapa({ id, etapa, compacto }: { id: string; etapa: Database["public"]["Enums"]["etapa_postulacion"]; compacto?: boolean }) {
  return (
    <form action={cambiarEtapa} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`etapa-${id}`}>Mover a etapa</label>
      <select id={`etapa-${id}`} name="etapa" defaultValue={etapa}
        className={`rounded-lg border border-gris-300 bg-white text-sm text-gris-800 ${compacto ? "h-9 px-2" : "h-11 px-3"}`}>
        {ordenEtapas.map((e) => <option key={e} value={e}>{etiquetaEtapa[e]}</option>)}
      </select>
      <button className={`rounded-lg bg-navy font-semibold text-white hover:bg-navy-700 ${compacto ? "h-9 px-3 text-xs" : "h-11 px-4 text-sm"}`}>Mover</button>
    </form>
  );
}
