"use client";

import { useActionState, useState } from "react";
import { Lock, Send } from "lucide-react";
import { guardarVacante } from "@/app/portal/vacantes/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Casilla, Selector } from "@/components/ui/campo";
import { ciudadesNl, estadosMx } from "@/content/catalogos";
import type { EstadoFormulario } from "@/lib/formularios";

export type ValoresVacante = Record<string, string>;

function Seccion({ titulo, descripcion, children, privada }: { titulo: string; descripcion?: string; children: React.ReactNode; privada?: boolean }) {
  return (
    <section className={`rounded-2xl p-5 ring-1 sm:p-6 ${privada ? "bg-plata-100 ring-gris-300" : "bg-white ring-gris-200"}`}>
      <h2 className="flex items-center gap-2 text-base font-bold">{privada && <Lock aria-hidden className="size-4 text-gris-600" />}{titulo}</h2>
      {descripcion && <p className="mt-1 text-sm text-gris-600">{descripcion}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export function FormularioVacante({ inicial, areas, reclutadores, esAdmin, publicada, requiereAprobacion }: {
  inicial: ValoresVacante; areas: { id: number; nombre: string }[]; reclutadores: { id: string; nombre: string }[];
  esAdmin: boolean; publicada: boolean; requiereAprobacion: boolean;
}) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarVacante, {});
  const v = estado.valores ?? inicial;
  const e = estado.errores ?? {};
  const [aConvenir, setAConvenir] = useState(v.apoyo_a_convenir === "on" || v.apoyo_a_convenir === "true");

  return (
    <form action={accion} className="space-y-6" noValidate>
      {inicial.id && <input type="hidden" name="id" value={inicial.id} />}
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}

      <Seccion titulo="Información pública" descripcion="Esto es lo que verán los candidatos en el sitio.">
        <Campo etiqueta="Título del puesto" name="titulo" required maxLength={120} defaultValue={v.titulo} error={e.titulo} placeholder="Ej. Practicante de Contabilidad" />
        <div className="grid gap-5 sm:grid-cols-3">
          <Selector etiqueta="Tipo" name="tipo" defaultValue={v.tipo || "practicas"} error={e.tipo}>
            <option value="practicas">Prácticas profesionales</option>
            <option value="servicio_social">Servicio social</option>
            <option value="empleo">Empleo</option>
          </Selector>
          <Selector etiqueta="Área" name="area_id" defaultValue={v.area_id} error={e.area_id}>
            <option value="">Sin área</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </Selector>
          <Selector etiqueta="Modalidad" name="modalidad" defaultValue={v.modalidad || "presencial"} error={e.modalidad}>
            <option value="presencial">Presencial</option>
            <option value="hibrido">Híbrido</option>
            <option value="remoto">Remoto</option>
          </Selector>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Campo etiqueta="Ciudad" name="ciudad" list="ciudades" required defaultValue={v.ciudad} error={e.ciudad} />
          <Selector etiqueta="Estado" name="estado" defaultValue={v.estado || "Nuevo León"}>{estadosMx.map((x) => <option key={x}>{x}</option>)}</Selector>
          <Campo etiqueta="Plazas" name="vacantes_disponibles" type="number" min={1} max={99} defaultValue={v.vacantes_disponibles || "1"} />
        </div>
        <datalist id="ciudades">{ciudadesNl.map((c) => <option key={c} value={c} />)}</datalist>
        <Campo etiqueta="Descripción de la empresa (sin su nombre)" name="descripcion_empresa" required defaultValue={v.descripcion_empresa || "Empresa líder en su sector"} error={e.descripcion_empresa}
          ayuda="Ej. “Empresa automotriz de clase mundial”. Nunca escriba el nombre del cliente." />
        <Campo etiqueta="Horario" name="horario" opcional defaultValue={v.horario} placeholder="Ej. Lunes a viernes, 9:00 a 15:00 h" />
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-gris-800">{v.tipo === "empleo" ? "Sueldo mensual" : "Apoyo económico mensual"} (MXN)</legend>
          <Casilla etiqueta="A convenir (no mostrar monto)" name="apoyo_a_convenir" checked={aConvenir} onChange={(ev) => setAConvenir(ev.target.checked)} />
          {!aConvenir && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo etiqueta="Mínimo" name="apoyo_min" inputMode="numeric" defaultValue={v.apoyo_min} error={e.apoyo_min} />
              <Campo etiqueta="Máximo" name="apoyo_max" inputMode="numeric" opcional defaultValue={v.apoyo_max} error={e.apoyo_max} ayuda="Déjelo vacío si es un monto fijo." />
            </div>
          )}
        </fieldset>
        <AreaTexto etiqueta="Resumen" name="resumen" rows={2} maxLength={600} defaultValue={v.resumen} error={e.resumen} ayuda="Una o dos frases sobre el puesto." />
        <AreaTexto etiqueta="Actividades" name="actividades" rows={5} defaultValue={v.actividades} ayuda="Una por renglón." />
        <AreaTexto etiqueta="Perfil / requisitos" name="requisitos" rows={5} defaultValue={v.requisitos} ayuda="Uno por renglón." />
        <AreaTexto etiqueta="Prestaciones" name="prestaciones" rows={3} defaultValue={v.prestaciones} ayuda="Una por renglón." />
        <Campo etiqueta="Carreras afines" name="carreras" defaultValue={v.carreras} ayuda="Separadas por comas." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Vigencia (fecha de vencimiento)" name="vence_at" type="date" opcional defaultValue={v.vence_at} ayuda="Para Google for Jobs; si no se indica, 60 días." />
          {esAdmin ? (
            <Selector etiqueta="Reclutadora responsable" name="reclutador_id" defaultValue={v.reclutador_id}>
              {reclutadores.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </Selector>
          ) : <input type="hidden" name="reclutador_id" value={v.reclutador_id} />}
        </div>
      </Seccion>

      <Seccion privada titulo="Datos internos (nunca se publican)" descripcion="Solo los ve el equipo de Maslow en el portal.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Empresa cliente" name="empresa_cliente" opcional defaultValue={v.empresa_cliente} />
          <Campo etiqueta="Fecha objetivo para cubrir" name="fecha_objetivo" type="date" opcional defaultValue={v.fecha_objetivo} />
          <Campo etiqueta="Contacto en el cliente" name="contacto_nombre" opcional defaultValue={v.contacto_nombre} />
          <Campo etiqueta="Correo del contacto" name="contacto_correo" type="email" opcional defaultValue={v.contacto_correo} error={e.contacto_correo} />
          <Campo etiqueta="Teléfono del contacto" name="contacto_telefono" type="tel" opcional defaultValue={v.contacto_telefono} />
        </div>
        <AreaTexto etiqueta="Notas internas" name="notas" opcional rows={3} defaultValue={v.notas} />
      </Seccion>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap gap-3 border-t border-gris-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <Boton type="submit" name="accion" value="guardar" variante="contorno" disabled={enviando}>{publicada ? "Guardar cambios" : "Guardar borrador"}</Boton>
        {!publicada && (
          <Boton type="submit" name="accion" value="publicar" disabled={enviando}>
            <Send aria-hidden className="size-4" />{requiereAprobacion && !esAdmin ? "Enviar a aprobación" : "Publicar"}
          </Boton>
        )}
        {enviando && <span className="self-center text-sm text-gris-600" role="status">Guardando…</span>}
      </div>
    </form>
  );
}
