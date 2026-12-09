"use client";

import { useRef } from "react";
import { clasesBoton } from "@/components/ui/boton";

type Props = {
  periodo: string; desde: string; hasta: string; area: number | null; reclutador: string | null; hoy: string;
  periodos: { clave: string; etiqueta: string }[];
  areas: { id: number; nombre: string }[];
  reclutadores: { id: string; nombre: string }[];
};

const control = "h-10 rounded-lg border border-gris-300 bg-white px-3 text-sm text-gris-800";

/** Una sola fila de filtros que aplica a todo el tablero (se envía por GET: la URL se puede compartir). */
export function FiltrosEstadisticas(p: Props) {
  const periodo = useRef<HTMLSelectElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const personalizado = () => { if (periodo.current) periodo.current.value = "personalizado"; };
  return (
    <form ref={form} method="get" className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 ring-1 ring-gris-200">
      <label className="grid gap-1 text-xs font-semibold text-gris-600">Periodo
        <select ref={periodo} name="periodo" defaultValue={p.periodo} className={control} onChange={(e) => { if (e.target.value !== "personalizado") form.current?.requestSubmit(); }}>
          {p.periodos.map((o) => <option key={o.clave} value={o.clave}>{o.etiqueta}</option>)}
          <option value="personalizado">Personalizado</option>
        </select>
      </label>
      <label className="grid gap-1 text-xs font-semibold text-gris-600">Desde
        <input type="date" name="desde" defaultValue={p.desde} max={p.hoy} className={control} onChange={personalizado} />
      </label>
      <label className="grid gap-1 text-xs font-semibold text-gris-600">Hasta
        <input type="date" name="hasta" defaultValue={p.hasta} max={p.hoy} className={control} onChange={personalizado} />
      </label>
      <label className="grid gap-1 text-xs font-semibold text-gris-600">Área
        <select name="area" defaultValue={p.area ?? ""} className={`${control} max-w-52`}>
          <option value="">Todas</option>
          {p.areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-semibold text-gris-600">Reclutadora
        <select name="reclutador" defaultValue={p.reclutador ?? ""} className={`${control} max-w-52`}>
          <option value="">Todo el equipo</option>
          {p.reclutadores.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
        </select>
      </label>
      <button className={clasesBoton("primario", "sm", "h-10")}>Aplicar</button>
    </form>
  );
}
