import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { IconoServicio } from "@/components/sitio/icono-servicio";
import { BotonEnlace } from "@/components/ui/boton";
import { Pendiente } from "@/components/ui/aviso";
import { servicios } from "@/content/sitio";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return servicios.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = servicios.find((x) => x.slug === slug);
  if (!s) return {};
  return { title: s.nombre, description: s.resumen, alternates: { canonical: `/servicios/${s.slug}` }, openGraph: { images: [s.foto] } };
}

export default async function Servicio({ params }: Props) {
  const { slug } = await params;
  const s = servicios.find((x) => x.slug === slug);
  if (!s) notFound();
  const otros = servicios.filter((x) => x.slug !== s.slug);
  return (
    <>
      <EncabezadoPagina eyebrow="Servicios" titulo={s.nombre}>{s.resumen}</EncabezadoPagina>
      <div className="contenedor grid gap-12 py-14 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <Link href="/servicios" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600"><ArrowLeft aria-hidden className="size-4" /> Todos los servicios</Link>
          {s.pendiente && <Pendiente>{s.pendiente}</Pendiente>}
          <div className="rounded-2xl border-l-4 border-cian bg-gris-50 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gris-500">Objetivo</h2>
            <p className="mt-2 text-lg font-medium text-navy">{s.objetivo}</p>
          </div>
          <div className="space-y-4 text-lg leading-relaxed text-gris-700">{s.descripcion.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl ring-1 ring-gris-200">
            <Image src={s.foto} alt={s.fotoAlt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
          </div>
          <section>
            <h2 className="text-2xl">Beneficios para su organización</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {s.beneficios.map((b) => (
                <li key={b} className="flex gap-3 rounded-xl bg-white p-4 ring-1 ring-gris-200"><Check aria-hidden className="size-5 shrink-0 text-azul" />{b}</li>
              ))}
            </ul>
          </section>
          {s.catalogo && (
            <section>
              <h2 className="text-2xl">Catálogo</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                {s.catalogo.map((c) => (
                  <div key={c.categoria} className="rounded-2xl bg-white p-5 ring-1 ring-gris-200">
                    <h3 className="text-lg">{c.categoria}</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {c.temas.map((t) => <li key={t} className="rounded-full bg-gris-100 px-3 py-1 text-sm text-gris-700">{t}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="sobre-oscuro rounded-2xl bg-navy p-6 text-plata">
            <IconoServicio icono={s.icono} className="size-10 text-cian" />
            <h2 className="mt-3 text-xl text-white">Solicite una propuesta</h2>
            <p className="mt-2 text-sm">Le contactamos en un máximo de un día hábil.</p>
            <BotonEnlace href={`/contacto?servicio=${s.slug}`} variante="acento" className="mt-4 w-full">Cotizar {s.nombre.toLowerCase()}</BotonEnlace>
          </div>
          <nav aria-label="Otros servicios" className="rounded-2xl bg-gris-50 p-6 ring-1 ring-gris-200">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gris-500">Otros servicios</h2>
            <ul className="mt-3 space-y-2">{otros.map((o) => <li key={o.slug}><Link href={`/servicios/${o.slug}`}>{o.nombre}</Link></li>)}</ul>
          </nav>
        </aside>
      </div>
    </>
  );
}
