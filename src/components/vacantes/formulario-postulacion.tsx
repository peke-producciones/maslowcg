"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CircleCheck, FileText } from "lucide-react";
import { postular } from "@/app/(sitio)/vacantes/[slug]/postular/acciones";
import { SelectorCv, type EstadoCv } from "@/components/candidato/formulario-cv";
import { Aviso } from "@/components/ui/aviso";
import { Boton, BotonEnlace } from "@/components/ui/boton";
import { AreaTexto, Campo, Casilla } from "@/components/ui/campo";
import { registrarEvento } from "@/lib/analitica-cliente";
import type { EstadoFormulario } from "@/lib/formularios";

type Props = {
  vacante: { id: string; titulo: string };
  cv: { nombre: string | null; fecha: string | null } | null;
  pideTelefono: boolean;
};

export function FormularioPostulacion({ vacante, cv, pideTelefono }: Props) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(postular, {});
  const [cambiarCv, setCambiarCv] = useState(!cv);
  const [estadoCv, setEstadoCv] = useState<EstadoCv>({ subiendo: false, error: null, listo: false });
  const errCv = estadoCv.error;
  const enviado = useRef(false);
  // React limpia el formulario después de cada envío: se reinicia el selector para no mostrar un archivo que ya no está.
  const [intento, setIntento] = useState(0);
  const [estadoPrevio, setEstadoPrevio] = useState(estado);
  if (estadoPrevio !== estado) {
    setEstadoPrevio(estado);
    setIntento((n) => n + 1);
    setEstadoCv({ subiendo: false, error: null, listo: false });
  }
  const e = estado.errores ?? {};
  const v = estado.valores ?? {};

  useEffect(() => { registrarEvento("postulacion_iniciada", vacante.id, vacante.titulo); }, [vacante.id, vacante.titulo]);
  useEffect(() => {
    if (estado.ok && !enviado.current) {
      enviado.current = true;
      registrarEvento("postulacion_enviada", vacante.id, vacante.titulo);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [estado.ok, vacante.id, vacante.titulo]);

  if (estado.ok) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-gris-200" role="status">
        <CircleCheck aria-hidden className="mx-auto size-14 text-exito" />
        <h2 className="mt-4 text-2xl">{estado.mensaje}</h2>
        <p className="mt-2 text-gris-600">Le enviamos una confirmación por correo. Puede seguir el avance desde su cuenta.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <BotonEnlace href="/candidato/postulaciones">Ver mis postulaciones</BotonEnlace>
          <BotonEnlace href="/vacantes" variante="contorno">Seguir buscando</BotonEnlace>
        </div>
      </div>
    );
  }

  return (
    <form action={accion} className="space-y-6 rounded-2xl bg-white p-5 ring-1 ring-gris-200 sm:p-6" noValidate>
      <input type="hidden" name="vacante_id" value={vacante.id} />
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}

      <div className="space-y-3">
        <h2 className="text-lg">Currículum</h2>
        {cv && !cambiarCv ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gris-50 p-4">
            <p className="flex items-center gap-2 text-sm"><FileText aria-hidden className="size-5 text-azul" /><span className="font-semibold text-navy">{cv.nombre ?? "CV.pdf"}</span>{cv.fecha && <span className="text-gris-500">· {cv.fecha}</span>}</p>
            <button type="button" onClick={() => setCambiarCv(true)} className="text-sm font-semibold text-azul-700 underline underline-offset-2">Usar otro archivo</button>
          </div>
        ) : (
          <SelectorCv key={intento} requerido={!cv} onCambio={setEstadoCv} />
        )}
        {(errCv ?? e.cv) && <Aviso tipo="error">{errCv ?? e.cv}</Aviso>}
      </div>

      {pideTelefono && (
        <Campo etiqueta="Teléfono celular" name="telefono" type="tel" inputMode="tel" autoComplete="tel" required defaultValue={v.telefono} error={e.telefono} ayuda="Para que el reclutador pueda contactarle." />
      )}

      <AreaTexto etiqueta="Mensaje para el reclutador" name="mensaje" opcional maxLength={1000} rows={3} defaultValue={v.mensaje} error={e.mensaje}
        placeholder="Ej. disponibilidad de horario o por qué le interesa la vacante" />

      <Casilla name="consentimiento" required defaultChecked={v.consentimiento === "on"} error={e.consentimiento}
        etiqueta={<>Autorizo a Maslow a compartir mi perfil y CV con la empresa que ofrece esta vacante para evaluar mi candidatura, conforme al <Link href="/aviso-de-privacidad" target="_blank">aviso de privacidad</Link>.</>} />

      <Boton type="submit" tamano="lg" className="w-full sm:w-auto" disabled={enviando || estadoCv.subiendo || Boolean(errCv)}>{enviando ? "Enviando…" : estadoCv.subiendo ? "Subiendo su CV…" : "Enviar postulación"}</Boton>
    </form>
  );
}
