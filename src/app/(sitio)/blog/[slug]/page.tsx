import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft } from "lucide-react";
import { BotonEnlace } from "@/components/ui/boton";
import { empresa } from "@/content/sitio";
import { env } from "@/lib/env";
import { listarArticulos, obtenerArticulo } from "@/lib/datos/articulos";
import { formatearFecha } from "@/lib/formato";

export const revalidate = 600;
export async function generateStaticParams() {
  try {
    return (await listarArticulos()).map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await obtenerArticulo((await params).slug);
  if (!a) return {};
  return {
    title: a.titulo,
    description: a.resumen ?? undefined,
    alternates: { canonical: `/blog/${a.slug}` },
    openGraph: { type: "article", title: a.titulo, description: a.resumen ?? undefined, publishedTime: a.publicado_at ?? undefined, images: a.imagen_url ? [a.imagen_url] : undefined },
  };
}

export default async function Articulo({ params }: Props) {
  const a = await obtenerArticulo((await params).slug);
  if (!a) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.titulo,
    description: a.resumen,
    datePublished: a.publicado_at,
    dateModified: a.updated_at,
    author: a.autor ? { "@type": "Person", name: a.autor, jobTitle: a.autor_cargo } : undefined,
    publisher: { "@type": "Organization", name: empresa.nombre, logo: { "@type": "ImageObject", url: `${env.siteUrl}/marca/logo-vertical-navy.png` } },
    mainEntityOfPage: `${env.siteUrl}/blog/${a.slug}`,
  };
  return (
    <article className="contenedor max-w-3xl py-12 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600"><ArrowLeft aria-hidden className="size-4" /> Blog</Link>
      {a.categoria && <p className="eyebrow mt-6">{a.categoria}</p>}
      <h1 className="mt-2 text-3xl sm:text-4xl">{a.titulo}</h1>
      <p className="mt-3 text-gris-600">
        {a.autor && <>{a.autor}{a.autor_cargo && `, ${a.autor_cargo}`}</>}
        {a.publicado_at && <> · <time dateTime={a.publicado_at}>{formatearFecha(a.publicado_at)}</time></>}
      </p>
      {a.imagen_url && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl">
          <Image src={a.imagen_url} alt={a.imagen_alt ?? ""} fill priority sizes="(min-width: 768px) 48rem, 100vw" className="object-cover" />
        </div>
      )}
      <div className="prosa mt-8 space-y-5 [&_a]:text-azul-700 [&_blockquote]:border-l-4 [&_blockquote]:border-cian [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-10 [&_h2]:text-2xl [&_h3]:mt-8 [&_h3]:text-xl [&_li]:ml-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ul]:list-disc [&_ul]:space-y-2">
        <Markdown remarkPlugins={[remarkGfm]} skipHtml>{a.contenido}</Markdown>
      </div>
      <div className="mt-12 rounded-2xl bg-gris-50 p-6 ring-1 ring-gris-200">
        <h2 className="text-xl">¿Le interesa llevar esto a su organización?</h2>
        <p className="mt-2 text-gris-600">Nuestros consultores pueden ayudarle a diseñar un plan a la medida.</p>
        <BotonEnlace href="/contacto" className="mt-4">Hablar con un consultor</BotonEnlace>
      </div>
    </article>
  );
}
