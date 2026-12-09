"use client";

import { useActionState } from "react";
import { guardarPerfil } from "@/app/(sitio)/candidato/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, GrupoOpciones, Selector } from "@/components/ui/campo";
import { ciudadesNl, estadosMx, nivelesEstudio, nivelesIdioma, universidades } from "@/content/catalogos";
import type { EstadoFormulario } from "@/lib/formularios";
import type { Idioma } from "@/lib/datos/candidato";

export type DatosPerfil = {
  nombre: string; apellidos: string; telefono: string; whatsapp: string; fecha_nacimiento: string;
  nivel_estudios: string; carrera: string; universidad: string; semestre: string; ciudad: string; estado: string;
  linkedin_url: string; presentacion: string; habilidades: string; idiomas: Idioma[]; busca: string[]; modalidades: string[];
};

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 border-t border-gris-200 pt-6 first:border-0 first:pt-0">
      <legend className="float-left mb-1 w-full text-base font-bold text-navy">{titulo}</legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  );
}

export function FormularioPerfil({ d }: { d: DatosPerfil }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarPerfil, {});
  const e = estado.errores ?? {};
  return (
    <form action={accion} className="space-y-6" noValidate>
      <Bloque titulo="Datos personales">
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Nombre(s)" name="nombre" autoComplete="given-name" required defaultValue={d.nombre} error={e.nombre} />
          <Campo etiqueta="Apellidos" name="apellidos" autoComplete="family-name" required defaultValue={d.apellidos} error={e.apellidos} />
          <Campo etiqueta="Teléfono celular" name="telefono" type="tel" inputMode="tel" autoComplete="tel" defaultValue={d.telefono} error={e.telefono} ayuda="10 dígitos" />
          <Campo etiqueta="WhatsApp" name="whatsapp" type="tel" inputMode="tel" opcional defaultValue={d.whatsapp} error={e.whatsapp} ayuda="Si es distinto de su celular" />
          <Campo etiqueta="Fecha de nacimiento" name="fecha_nacimiento" type="date" opcional defaultValue={d.fecha_nacimiento} error={e.fecha_nacimiento} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Ciudad" name="ciudad" list="ciudades-nl" autoComplete="address-level2" defaultValue={d.ciudad} error={e.ciudad} />
          <Selector etiqueta="Estado" name="estado" defaultValue={d.estado || "Nuevo León"} error={e.estado}>
            {estadosMx.map((x) => <option key={x}>{x}</option>)}
          </Selector>
        </div>
        <datalist id="ciudades-nl">{ciudadesNl.map((c) => <option key={c} value={c} />)}</datalist>
      </Bloque>

      <Bloque titulo="Estudios">
        <div className="grid gap-5 sm:grid-cols-2">
          <Selector etiqueta="Nivel de estudios" name="nivel_estudios" defaultValue={d.nivel_estudios} error={e.nivel_estudios}>
            <option value="">Seleccione</option>
            {nivelesEstudio.map((n) => <option key={n.valor} value={n.valor}>{n.etiqueta}</option>)}
          </Selector>
          <Campo etiqueta="Carrera" name="carrera" defaultValue={d.carrera} error={e.carrera} placeholder="Ej. Licenciatura en Contaduría" />
          <Campo etiqueta="Universidad o escuela" name="universidad" list="universidades" defaultValue={d.universidad} error={e.universidad} />
          <Selector etiqueta="Semestre actual" name="semestre" opcional defaultValue={d.semestre} error={e.semestre}>
            <option value="">Egresado(a) / no aplica</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}.º semestre</option>)}
          </Selector>
        </div>
        <datalist id="universidades">{universidades.map((u) => <option key={u} value={u} />)}</datalist>
      </Bloque>

      <Bloque titulo="¿Qué busca?">
        <GrupoOpciones leyenda="Tipo de oportunidad" nombre="busca" seleccion={d.busca}
          opciones={[{ valor: "practicas", etiqueta: "Prácticas profesionales" }, { valor: "servicio_social", etiqueta: "Servicio social" }, { valor: "empleo", etiqueta: "Empleo" }]} />
        <GrupoOpciones leyenda="Modalidad" nombre="modalidades" seleccion={d.modalidades}
          opciones={[{ valor: "presencial", etiqueta: "Presencial" }, { valor: "hibrido", etiqueta: "Híbrido" }, { valor: "remoto", etiqueta: "Remoto" }]} />
      </Bloque>

      <Bloque titulo="Habilidades e idiomas">
        <Campo etiqueta="Habilidades" name="habilidades" opcional defaultValue={d.habilidades} error={e.habilidades}
          ayuda="Sepárelas con comas. Ej. Excel, atención a clientes, AutoCAD" />
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gris-800">Idiomas <span className="font-normal text-gris-500">(opcional)</span></p>
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid grid-cols-[1fr_9rem] gap-3">
              <Campo etiqueta={`Idioma ${i + 1}`} name={`idioma_${i}`} defaultValue={d.idiomas[i]?.idioma} placeholder={i === 0 ? "Inglés" : ""} className="[&_label]:sr-only" />
              <Selector etiqueta={`Nivel del idioma ${i + 1}`} name={`nivel_${i}`} defaultValue={d.idiomas[i]?.nivel ?? ""} className="[&_label]:sr-only">
                <option value="">Nivel</option>
                {nivelesIdioma.map((n) => <option key={n}>{n}</option>)}
              </Selector>
            </div>
          ))}
        </div>
        <Campo etiqueta="Perfil de LinkedIn" name="linkedin_url" type="url" opcional defaultValue={d.linkedin_url} error={e.linkedin_url} placeholder="https://www.linkedin.com/in/…" />
        <AreaTexto etiqueta="Preséntese en pocas líneas" name="presentacion" opcional maxLength={1200} rows={4} defaultValue={d.presentacion} error={e.presentacion}
          ayuda="Qué le interesa, en qué es bueno(a) y su disponibilidad de horario." />
      </Bloque>

      <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-4 border-t border-gris-200 bg-white/95 px-5 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <Boton type="submit" tamano="lg" disabled={enviando}>{enviando ? "Guardando…" : "Guardar perfil"}</Boton>
        {estado.mensaje && <Aviso tipo={estado.ok ? "exito" : "error"} className="flex-1 py-2.5">{estado.mensaje}</Aviso>}
      </div>
    </form>
  );
}
