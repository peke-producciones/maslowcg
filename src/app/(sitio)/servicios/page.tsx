import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { IconoServicio } from "@/components/sitio/icono-servicio";
import { BotonEnlace } from "@/components/ui/boton";
import { servicios } from "@/content/sitio";

export const metadata: Metadata = {
  title: "Servicios de Recursos Humanos",
  description: "Reclutamiento y selección, administración de practicantes y servicio social, capacitación, coaching y consultoría para empresas en Monterrey y todo México.",
  alternates: { canonical: "/servicios" },
};

export default function Servicios() {
  return (
    <>
      <EncabezadoPagina eyebrow="Servicios" titulo="Soluciones de capital humano a la medida de su organización">
        Evaluamos junto con usted las necesidades de talento, capacitación y desarrollo para definir una estrategia efectiva.
      </EncabezadoPagina>
      <div className="contenedor space-y-16 py-16 sm:py-20">
        {servicios.map((s, i) => (
          <article key={s.slug} className="grid items-center gap-8 lg:grid-cols-2">
            <div className={i % 2 ? "lg:order-2" : undefined}>
              <div className="relative aspect-[3/2] overflow-hidden rounded-3xl ring-1 ring-gris-200">
                <Image src={s.foto} alt={s.fotoAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </div>
            </div>
            <div>
              <IconoServicio icono={s.icono} className="size-12" />
              <h2 className="mt-4 text-3xl">{s.nombre}</h2>
              <p className="mt-3 text-lg text-gris-600">{s.resumen}</p>
              <ul className="mt-5 space-y-2">
                {s.beneficios.slice(0, 3).map((b) => (
                  <li key={b} className="flex gap-3 text-gris-700"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-azul" />{b}</li>
                ))}
              </ul>
              <Link href={`/servicios/${s.slug}`} className="mt-6 inline-flex items-center gap-2 font-semibold text-navy-600">
                Conocer el servicio<span className="sr-only">: {s.nombre}</span> <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <section className="bg-gris-50 py-16">
        <div className="contenedor text-center">
          <h2 className="text-3xl">¿Desea una propuesta para su empresa?</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-gris-600">Cuéntenos lo que necesita y un consultor le contactará en un máximo de un día hábil.</p>
          <BotonEnlace href="/contacto" tamano="lg" className="mt-6">Solicitar cotización</BotonEnlace>
        </div>
      </section>
    </>
  );
}
