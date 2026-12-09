"use client";

import { useActionState } from "react";
import { guardarPlantilla } from "@/app/portal/plantillas/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Casilla, Selector } from "@/components/ui/campo";
import { etiquetaEtapa, ordenEtapas } from "@/lib/formato";
import type { EstadoFormulario } from "@/lib/formularios";

export function FormularioPlantilla({ p }: { p?: { id: string; nombre: string; asunto: string; cuerpo: string; etapa: string | null; activa: boolean } }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarPlantilla, {});
  const e = estado.errores ?? {};
  return (
    <form action={accion} className="space-y-4">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre" name="nombre" defaultValue={p?.nombre} error={e.nombre} />
        <Selector etiqueta="Sugerir en la etapa" name="etapa" defaultValue={p?.etapa ?? ""}>
          <option value="">Ninguna</option>
          {ordenEtapas.map((x) => <option key={x} value={x}>{etiquetaEtapa[x]}</option>)}
        </Selector>
      </div>
      <Campo etiqueta="Asunto" name="asunto" defaultValue={p?.asunto} error={e.asunto} />
      <AreaTexto etiqueta="Mensaje" name="cuerpo" rows={8} defaultValue={p?.cuerpo} error={e.cuerpo} ayuda="Variables: {{nombre}}, {{vacante}}, {{reclutador}}, {{whatsapp}}." />
      <Casilla etiqueta="Activa" name="activa" defaultChecked={p?.activa ?? true} />
      {estado.mensaje && <Aviso tipo={estado.ok ? "exito" : "error"}>{estado.mensaje}</Aviso>}
      <Boton type="submit" tamano="sm" disabled={enviando}>{enviando ? "Guardando…" : p ? "Guardar cambios" : "Crear plantilla"}</Boton>
    </form>
  );
}
