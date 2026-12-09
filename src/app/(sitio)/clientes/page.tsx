import type { Metadata } from "next";
import { Quote } from "lucide-react";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { Seccion } from "@/components/sitio/seccion";
import { Pendiente } from "@/components/ui/aviso";
import { BotonEnlace } from "@/components/ui/boton";
import { testimonios } from "@/content/sitio";

export const metadata: Metadata = {
  title: "Clientes y aliados",
  description: "Empresas e instituciones educativas que confían en Maslow Consulting Group para reclutamiento, programas de practicantes, capacitación y coaching.",
  alternates: { canonical: "/clientes" },
};

export default function Clientes() {
  return (
    <>
      <EncabezadoPagina eyebrow="Clientes y aliados" titulo="Organizaciones que confían en nosotros">
        Acompañamos a empresas de distintos giros y a instituciones educativas en sus programas de talento y desarrollo.
      </EncabezadoPagina>
      <Seccion eyebrow="Testimonios" titulo="Lo que dicen nuestros clientes">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonios.map((t) => (
            <li key={t.empresa}>
              <figure className="flex h-full flex-col rounded-2xl bg-white p-6 ring-1 ring-gris-200">
                <Quote aria-hidden className="size-7 text-cian" />
                <blockquote className="mt-3 flex-1 text-gris-700">“{t.cita}”</blockquote>
                <figcaption className="mt-5 border-t border-gris-200 pt-4">
                  <p className="font-semibold text-navy">{t.empresa}</p>
                  <p className="text-sm text-gris-600">{t.servicio}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Seccion>
      <Seccion fondo="gris" eyebrow="Aliados" titulo="Universidades y empresas aliadas">
        <Pendiente>Logotipos de clientes y universidades aliadas: falta la lista autorizada y los archivos de cada logo (solo se publicarán con permiso de cada organización).</Pendiente>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6" aria-label="Espacios para logotipos pendientes">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="flex aspect-[3/2] items-center justify-center rounded-xl border border-dashed border-gris-300 bg-white text-xs font-semibold uppercase tracking-wide text-gris-500">Logo pendiente</li>
          ))}
        </ul>
        <div className="mt-10"><BotonEnlace href="/contacto">Quiero ser cliente</BotonEnlace></div>
      </Seccion>
    </>
  );
}
