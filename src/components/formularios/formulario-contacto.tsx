"use client";

import { useActionState } from "react";
import { CircleCheck } from "lucide-react";
import { enviarContacto } from "@/app/(sitio)/contacto/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Casilla, Selector } from "@/components/ui/campo";
import { Turnstile } from "./turnstile";
import type { EstadoFormulario } from "@/lib/formularios";
import Link from "next/link";

export function FormularioContacto({ servicios, servicioInicial }: { servicios: { slug: string; nombre: string }[]; servicioInicial?: string }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(enviarContacto, {});
  const e = estado.errores ?? {};
  const v = estado.valores ?? {};

  if (estado.ok) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-gris-200" role="status">
        <CircleCheck aria-hidden className="mx-auto size-12 text-exito" />
        <h2 className="mt-4 text-2xl">Mensaje enviado</h2>
        <p className="mt-2 text-gris-600">{estado.mensaje}</p>
      </div>
    );
  }

  return (
    <form action={accion} noValidate className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-gris-200 sm:p-8">
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Nombre completo" name="nombre" autoComplete="name" required defaultValue={v.nombre} error={e.nombre} />
        <Campo etiqueta="Empresa" name="empresa" autoComplete="organization" opcional defaultValue={v.empresa} error={e.empresa} />
        <Campo etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" inputMode="email" required defaultValue={v.correo} error={e.correo} />
        <Campo etiqueta="Teléfono" name="telefono" type="tel" autoComplete="tel" inputMode="tel" opcional defaultValue={v.telefono} error={e.telefono} ayuda="10 dígitos" />
        <Campo etiqueta="Ciudad" name="ciudad" autoComplete="address-level2" opcional defaultValue={v.ciudad} error={e.ciudad} />
        <Selector etiqueta="Servicio de interés" name="servicio" defaultValue={v.servicio || servicioInicial || ""} error={e.servicio}>
          <option value="">Seleccione una opción</option>
          {servicios.map((s) => <option key={s.slug} value={s.slug}>{s.nombre}</option>)}
          <option value="otro">Otro</option>
        </Selector>
      </div>
      <AreaTexto etiqueta="¿En qué podemos ayudarle?" name="mensaje" required rows={5} defaultValue={v.mensaje} error={e.mensaje}
        ayuda="Por ejemplo: número de practicantes, perfiles, fechas o temas de capacitación." />
      <div aria-hidden className="absolute -left-[9999px]">
        <label>No llenar <input name="sitio_web" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <Casilla name="consentimiento" required defaultChecked={v.consentimiento === "on"} error={e.consentimiento}
        etiqueta={<>He leído el <Link href="/aviso-de-privacidad" target="_blank">aviso de privacidad</Link> y autorizo a Maslow a usar mis datos para responder esta solicitud.</>} />
      <Turnstile />
      <Boton type="submit" tamano="lg" disabled={enviando} className="w-full sm:w-auto">{enviando ? "Enviando…" : "Enviar mensaje"}</Boton>
    </form>
  );
}
