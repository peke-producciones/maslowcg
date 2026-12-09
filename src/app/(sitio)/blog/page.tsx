import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { listarArticulos } from "@/lib/datos/articulos";
import { formatearFecha } from "@/lib/formato";

export const revalidate = 600;
export const metadata: Metadata = {
  title: "Blog",
  description: "Artículos de Maslow Consulting Group sobre desarrollo organizacional, gestión del cambio, procesos y talento.",
  alternates: { canonical: "/blog" },
};

export default async function Blog() {
  const articulos = await listarArticulos();
  return (
    <>
      <EncabezadoPagina eyebrow="Blog" titulo="Ideas para organizaciones que crecen">
        Desarrollo humano, procesos y talento: reflexiones de nuestro equipo de consultores.
      </EncabezadoPagina>
      <div className="contenedor py-14">
        {articulos.length === 0 ? (
          <p className="text-gris-600">Pronto publicaremos nuevos artículos.</p>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articulos.map((a) => (
              <li key={a.slug}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-gris-200 transition hover:shadow-tarjeta">
                  {a.imagen_url && (
                    <div className="relative aspect-[16/9]">
                      <Image src={a.imagen_url} alt={a.imagen_alt ?? ""} fill sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw" className="object-cover" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    {a.categoria && <p className="eyebrow">{a.categoria}</p>}
                    <h2 className="mt-2 text-xl">
                      <Link href={`/blog/${a.slug}`} className="text-navy no-underline after:absolute after:inset-0">{a.titulo}</Link>
                    </h2>
                    {a.resumen && <p className="mt-2 flex-1 text-gris-600">{a.resumen}</p>}
                    <p className="mt-4 text-sm text-gris-500">
                      {a.autor}{a.publicado_at && <> · <time dateTime={a.publicado_at}>{formatearFecha(a.publicado_at)}</time></>}
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
