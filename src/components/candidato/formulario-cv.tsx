"use client";

import { useActionState, useState } from "react";
import { CircleCheck, FileUp, LoaderCircle } from "lucide-react";
import { subirCv } from "@/app/(sitio)/candidato/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import type { EstadoFormulario } from "@/lib/formularios";
import { crearClienteNavegador } from "@/lib/supabase/navegador";

const MAX = 5 * 1024 * 1024;
export type EstadoCv = { subiendo: boolean; error: string | null; listo: boolean };

/**
 * Selector de PDF. El archivo se sube directo del navegador a Supabase Storage (así no pasa
 * por el servidor del sitio, que limita el tamaño de cada envío) y el formulario solo envía
 * la ruta en `cv_subido`. La validación definitiva la hace el servidor al registrar.
 */
export function SelectorCv({ requerido, onCambio }: { requerido?: boolean; onCambio?: (e: EstadoCv) => void }) {
  const [archivo, setArchivo] = useState<string | null>(null);
  const [ruta, setRuta] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const avisar = (e: EstadoCv) => onCambio?.(e);

  async function elegir(f: File | undefined, input: HTMLInputElement) {
    setRuta(""); setArchivo(null);
    if (!f) return avisar({ subiendo: false, error: null, listo: false });
    let err: string | null = null;
    if (f.size > MAX) err = "El archivo pesa más de 5 MB. Reduzca su tamaño (por ejemplo, exportando de nuevo a PDF).";
    else if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") err = "Solo se aceptan archivos PDF.";
    else if ((await f.slice(0, 5).text()) !== "%PDF-") err = "El archivo no es un PDF válido. Guarde su CV como PDF e intente de nuevo.";
    if (err) { input.value = ""; return avisar({ subiendo: false, error: err, listo: false }); }

    setSubiendo(true); setArchivo(f.name);
    avisar({ subiendo: true, error: null, listo: false });
    const sb = crearClienteNavegador();
    const { data } = await sb.auth.getSession();
    const uid = data.session?.user.id;
    const destino = `${uid}/cv-${Date.now()}.pdf`;
    const r = uid ? await sb.storage.from("cvs").upload(destino, f, { contentType: "application/pdf", upsert: false }) : { error: new Error("sin sesión") };
    setSubiendo(false);
    if (r.error) {
      input.value = ""; setArchivo(null);
      return avisar({ subiendo: false, error: uid ? "No pudimos subir su CV. Revise su conexión e intente de nuevo." : "Su sesión expiró. Vuelva a iniciar sesión.", listo: false });
    }
    setRuta(destino);
    avisar({ subiendo: false, error: null, listo: true });
  }

  return (
    <div>
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-gris-300 bg-gris-50 p-6 text-center transition-colors hover:border-azul focus-within:border-azul focus-within:outline-3 focus-within:outline-azul/40">
        {subiendo ? <LoaderCircle aria-hidden className="size-8 animate-spin text-azul" /> : ruta ? <CircleCheck aria-hidden className="size-8 text-exito" /> : <FileUp aria-hidden className="size-8 text-azul" />}
        <span className="font-semibold text-navy">{archivo ?? "Elegir CV en PDF"}</span>
        <span className="text-xs text-gris-600" aria-live="polite">{subiendo ? "Subiendo su CV…" : ruta ? "Listo para enviar" : "Solo PDF, máximo 5 MB"}</span>
        <input type="file" accept="application/pdf,.pdf" required={requerido && !ruta} className="sr-only" disabled={subiendo}
          onChange={(ev) => void elegir(ev.target.files?.[0], ev.currentTarget)} />
      </label>
      <input type="hidden" name="cv_subido" value={ruta} />
      <input type="hidden" name="cv_nombre" value={ruta ? archivo ?? "" : ""} />
    </div>
  );
}

export function FormularioCv({ tieneCv }: { tieneCv: boolean }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(subirCv, {});
  const [cv, setCv] = useState<EstadoCv>({ subiendo: false, error: null, listo: false });
  const [intento, setIntento] = useState(0);
  const [estadoPrevio, setEstadoPrevio] = useState(estado);
  if (estadoPrevio !== estado) {
    setEstadoPrevio(estado);
    setIntento((n) => n + 1);
    setCv({ subiendo: false, error: null, listo: false });
  }
  const error = cv.error ?? estado.errores?.cv;
  return (
    <form action={accion} className="space-y-4">
      <SelectorCv key={intento} requerido onCambio={setCv} />
      {error && <Aviso tipo="error">{error}</Aviso>}
      {estado.ok && !cv.error && <Aviso tipo="exito">{estado.mensaje}</Aviso>}
      <Boton type="submit" disabled={enviando || cv.subiendo || !cv.listo} variante={tieneCv ? "contorno" : "primario"}>
        {enviando ? "Guardando…" : tieneCv ? "Reemplazar CV" : "Guardar CV"}
      </Boton>
    </form>
  );
}
