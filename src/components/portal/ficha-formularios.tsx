"use client";

import { useActionState, useRef, useState } from "react";
import { agregarNota, enviarCorreoCandidato } from "@/app/portal/postulaciones/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Selector } from "@/components/ui/campo";
import type { EstadoFormulario } from "@/lib/formularios";

export function FormularioNota({ id }: { id: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(async (p, fd) => {
    const r = await agregarNota(p, fd);
    if (r.ok) ref.current?.reset();
    return r;
  }, {});
  return (
    <form ref={ref} action={accion} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <AreaTexto etiqueta="Nueva nota interna" name="texto" rows={3} error={estado.errores?.texto} placeholder="Ej. Entrevista telefónica: buena comunicación, disponible por las tardes." />
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <Boton type="submit" tamano="sm" disabled={enviando}>{enviando ? "Guardando…" : "Agregar nota"}</Boton>
    </form>
  );
}

type Plantilla = { id: string; nombre: string; asunto: string; cuerpo: string; etapa: string | null };

export function FormularioCorreo({ id, plantillas, etapa }: { id: string; plantillas: Plantilla[]; etapa: string }) {
  const sugerida = plantillas.find((p) => p.etapa === etapa);
  const [sel, setSel] = useState(sugerida?.id ?? "");
  const actual = plantillas.find((p) => p.id === sel);
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(enviarCorreoCandidato, {});
  // Tras un envío exitoso el formulario se limpia: volver a la plantilla sugerida para que todo coincida.
  const [visto, setVisto] = useState(estado);
  if (estado !== visto) {
    setVisto(estado);
    if (estado.ok) setSel(sugerida?.id ?? "");
  }
  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="plantilla_id" value={sel} />
      <Selector etiqueta="Plantilla" value={sel} onChange={(e) => setSel(e.target.value)}>
        <option value="">Mensaje libre</option>
        {plantillas.map((p) => <option key={p.id} value={p.id}>{p.nombre}{p.id === sugerida?.id ? " (sugerida)" : ""}</option>)}
      </Selector>
      <Campo key={`a-${sel}`} etiqueta="Asunto" name="asunto" defaultValue={actual?.asunto ?? ""} error={estado.errores?.asunto} />
      <AreaTexto key={`c-${sel}`} etiqueta="Mensaje" name="cuerpo" rows={8} defaultValue={actual?.cuerpo ?? ""} error={estado.errores?.cuerpo}
        ayuda="Variables: {{nombre}}, {{vacante}}, {{reclutador}}, {{whatsapp}}. Se reemplazan al enviar." />
      {estado.mensaje && <Aviso tipo={estado.ok ? "exito" : "error"}>{estado.mensaje}</Aviso>}
      <Boton type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Enviar correo al candidato"}</Boton>
    </form>
  );
}
