"use client";

import { useActionState } from "react";
import { guardarAlerta } from "@/app/(sitio)/candidato/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { Campo, GrupoOpciones, Selector } from "@/components/ui/campo";
import type { EstadoFormulario } from "@/lib/formularios";

export function FormularioAlerta({ areas, ciudades }: { areas: { id: number; nombre: string }[]; ciudades: string[] }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarAlerta, {});
  return (
    <form action={accion} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Palabra clave" name="texto" opcional placeholder="Ej. contabilidad, diseño" error={estado.errores?.texto} />
        <Selector etiqueta="Frecuencia" name="frecuencia" defaultValue="semanal">
          <option value="diaria">Diaria</option>
          <option value="semanal">Semanal</option>
        </Selector>
      </div>
      <GrupoOpciones leyenda="Tipo" nombre="tipos" opciones={[{ valor: "practicas", etiqueta: "Prácticas" }, { valor: "servicio_social", etiqueta: "Servicio social" }, { valor: "empleo", etiqueta: "Empleo" }]} />
      <GrupoOpciones leyenda="Modalidad" nombre="modalidades" opciones={[{ valor: "presencial", etiqueta: "Presencial" }, { valor: "hibrido", etiqueta: "Híbrido" }, { valor: "remoto", etiqueta: "Remoto" }]} />
      <GrupoOpciones leyenda="Áreas" ayuda="Si no elige ninguna, recibirá todas." nombre="areas" opciones={areas.map((a) => ({ valor: String(a.id), etiqueta: a.nombre }))} />
      {ciudades.length > 0 && <GrupoOpciones leyenda="Ciudades" nombre="ciudades" opciones={ciudades.map((c) => ({ valor: c, etiqueta: c }))} />}
      {estado.mensaje && <Aviso tipo={estado.ok ? "exito" : "error"}>{estado.mensaje}</Aviso>}
      <Boton type="submit" disabled={enviando}>{enviando ? "Guardando…" : "Crear alerta"}</Boton>
    </form>
  );
}
