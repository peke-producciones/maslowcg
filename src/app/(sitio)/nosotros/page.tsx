import type { Metadata } from "next";
import Image from "next/image";
import { HeartHandshake, Scale, ShieldCheck } from "lucide-react";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { Seccion } from "@/components/sitio/seccion";
import { Hexagono } from "@/components/sitio/panal";
import { BotonEnlace } from "@/components/ui/boton";
import { pilares, valores } from "@/content/sitio";
import { obtenerTextos } from "@/lib/datos/textos";

export const revalidate = 600;
export const metadata: Metadata = {
  title: "Nosotros",
  description: "Maslow Consulting Group: consultora de Recursos Humanos en Monterrey. Vinculamos universidades, estudiantes y empresas. Nuestra filosofía: inmejorable servicio.",
  alternates: { canonical: "/nosotros" },
};

const iconosValores = [HeartHandshake, Scale, ShieldCheck];

export default async function Nosotros() {
  const t = await obtenerTextos();
  return (
    <>
      <EncabezadoPagina eyebrow="Nosotros" titulo="Desarrolle su negocio desarrollando a su gente">{t["nosotros.intro"]}</EncabezadoPagina>
      <Seccion>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-4 text-lg leading-relaxed text-gris-700">
            <p>{t["nosotros.p1"]}</p>
            <p>{t["nosotros.p2"]}</p>
            <p>{t["nosotros.p3"]}</p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl ring-1 ring-gris-200">
            <Image src="/fotos/nosotros-estudiantes.jpg" alt="Estudiantes universitarios trabajando juntos en una mesa con sus computadoras" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
        </div>
      </Seccion>

      <Seccion id="filosofia" fondo="navy" eyebrow="Nuestra filosofía" titulo={t["filosofia.lema"]} descripcion={t["filosofia.texto"]}>
        <ul className="grid gap-5 md:grid-cols-3">
          {valores.map((v, i) => {
            const I = iconosValores[i];
            return (
              <li key={v.nombre} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                <Hexagono className="size-12 text-cian"><I aria-hidden className="size-5" /></Hexagono>
                <h3 className="mt-4 text-xl text-white">{v.nombre}</h3>
                <p className="mt-2 text-plata">{v.texto}</p>
              </li>
            );
          })}
        </ul>
      </Seccion>

      <Seccion id="pilares" eyebrow="Por qué Maslow" titulo="Lo que nos distingue">
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pilares.map((p, i) => (
            <li key={p.titulo} className="rounded-2xl bg-white p-6 ring-1 ring-gris-200">
              <span className="text-sm font-bold text-azul-700">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 text-lg">{p.titulo}</h3>
              <p className="mt-2 text-gris-600">{p.texto}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      <Seccion fondo="gris">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl">Trabajemos juntos</h2>
            <p className="mt-2 text-lg text-gris-600">Conozca nuestros servicios o escríbanos para una propuesta.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <BotonEnlace href="/servicios" variante="contorno">Ver servicios</BotonEnlace>
            <BotonEnlace href="/contacto">Contactar</BotonEnlace>
          </div>
        </div>
      </Seccion>
    </>
  );
}
