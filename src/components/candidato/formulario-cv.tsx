"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FileUp } from "lucide-react";
import { subirCv } from "@/app/(sitio)/candidato/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import type { EstadoFormulario } from "@/lib/formularios";

const MAX = 5 * 1024 * 1024;

/** Selector de PDF con validación en el navegador (la validación definitiva es en el servidor). */
export function SelectorCv({ name = "cv", requerido, onError }: { name?: string; requerido?: boolean; onError?: (e: string | null) => void }) {
  const [archivo, setArchivo] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-gris-300 bg-gris-50 p-6 text-center transition-colors hover:border-azul focus-within:border-azul focus-within:outline-3 focus-within:outline-azul/40">
      <FileUp aria-hidden className="size-8 text-azul" />
      <span className="font-semibold text-navy">{archivo ?? "Elegir CV en PDF"}</span>
      <span className="text-xs text-gris-500">Solo PDF, máximo 5 MB</span>
      <input ref={ref} type="file" name={name} accept="application/pdf,.pdf" required={requerido} className="sr-only"
        onChange={(ev) => {
          const f = ev.target.files?.[0];
          let err: string | null = null;
          if (f && f.size > MAX) err = "El archivo pesa más de 5 MB.";
          else if (f && !/\.pdf$/i.test(f.name) && f.type !== "application/pdf") err = "Solo se aceptan archivos PDF.";
          if (err && ref.current) ref.current.value = "";
          setArchivo(err ? null : f?.name ?? null);
          onError?.(err);
        }} />
    </label>
  );
}

export function FormularioCv({ tieneCv }: { tieneCv: boolean }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(subirCv, {});
  const [errLocal, setErrLocal] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [estadoPrevio, setEstadoPrevio] = useState(estado);
  if (estadoPrevio !== estado) {
    setEstadoPrevio(estado);
    setIntento((n) => n + 1);
    setErrLocal(null);
  }
  const error = errLocal ?? estado.errores?.cv;
  return (
    <form action={accion} className="space-y-4">
      <SelectorCv key={intento} requerido onError={setErrLocal} />
      {error && <Aviso tipo="error">{error}</Aviso>}
      {estado.ok && !errLocal && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <Boton type="submit" disabled={enviando || Boolean(errLocal)} variante={tieneCv ? "contorno" : "primario"}>
        {enviando ? "Subiendo…" : tieneCv ? "Reemplazar CV" : "Subir CV"}
      </Boton>
    </form>
  );
}
