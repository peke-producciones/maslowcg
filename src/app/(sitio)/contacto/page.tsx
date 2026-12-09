import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { FormularioContacto } from "@/components/formularios/formulario-contacto";
import { IconoWhatsapp } from "@/components/sitio/iconos-redes";
import { Pendiente } from "@/components/ui/aviso";
import { contactoReclutamiento } from "@/config/equipo";
import { empresa, servicios } from "@/content/sitio";
import { enlaceWhatsApp, formatearTelefono } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Contacto y cotizaciones",
  description: "Solicite una cotización de reclutamiento, administración de practicantes, capacitación o coaching. Oficinas en Col. Obispado, Monterrey, N.L.",
  alternates: { canonical: "/contacto" },
};

export default async function Contacto({ searchParams }: { searchParams: Promise<{ servicio?: string }> }) {
  const { servicio } = await searchParams;
  const d = empresa.direccion;
  return (
    <>
      <EncabezadoPagina eyebrow="Contacto" titulo="Hablemos de su organización">
        Cuéntenos lo que necesita: un consultor le responderá en un máximo de un día hábil.
      </EncabezadoPagina>
      <div className="contenedor grid gap-10 py-14 lg:grid-cols-[1fr_22rem]">
        <FormularioContacto servicios={servicios.map(({ slug, nombre }) => ({ slug, nombre }))} servicioInicial={servicios.some((s) => s.slug === servicio) ? servicio : undefined} />
        <aside className="space-y-5">
          <div className="space-y-4 rounded-2xl bg-gris-50 p-6 ring-1 ring-gris-200">
            <h2 className="text-lg">Empresas</h2>
            <p className="flex gap-3"><MapPin aria-hidden className="size-5 shrink-0 text-azul" />
              <a href={empresa.mapa} target="_blank" rel="noopener noreferrer">{d.calle}, {d.colonia}, C.P. {d.cp}, {d.ciudad}, {d.estado}</a></p>
            <p className="flex gap-3"><Phone aria-hidden className="size-5 shrink-0 text-azul" />
              <span><a href={`tel:+52${empresa.telefono}`}>{formatearTelefono(empresa.telefono)}</a><br /><Pendiente>confirmar teléfono</Pendiente></span></p>
            <p className="flex gap-3"><Mail aria-hidden className="size-5 shrink-0 text-azul" /><a href={`mailto:${empresa.correo}`}>{empresa.correo}</a></p>
            <p className="flex gap-3"><Clock aria-hidden className="size-5 shrink-0 text-azul" /><span>Lunes a viernes, 9:00 a 18:00 h <Pendiente>confirmar horario</Pendiente></span></p>
          </div>
          <div className="sobre-oscuro rounded-2xl bg-navy p-6 text-plata">
            <h2 className="text-lg text-white">¿Busca prácticas o empleo?</h2>
            <p className="mt-2 text-sm">Escriba a nuestro equipo de reclutamiento o revise las vacantes abiertas.</p>
            <a href={enlaceWhatsApp(contactoReclutamiento.whatsapp, "Hola, me interesa conocer las vacantes de Maslow.")} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-cian">
              <IconoWhatsapp className="size-5" /> WhatsApp {formatearTelefono(contactoReclutamiento.whatsapp)}
            </a>
            <p className="mt-1 text-sm"><a className="text-plata" href={`mailto:${contactoReclutamiento.correo}`}>{contactoReclutamiento.correo}</a></p>
          </div>
        </aside>
      </div>
    </>
  );
}
