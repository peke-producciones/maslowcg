import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, CalendarDays, Clock, Laptop, MapPin, Users, Wallet } from "lucide-react";
import { BotonEnlace } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { Compartir } from "@/components/vacantes/compartir";
import { TarjetaVacante } from "@/components/vacantes/tarjeta-vacante";
import { VistaVacante } from "@/components/vacantes/vista-vacante";
import { BotonFavorito } from "@/components/vacantes/boton-favorito";
import { IconoWhatsapp } from "@/components/sitio/iconos-redes";
import { contactoReclutamiento } from "@/config/equipo";
import { empresa } from "@/content/sitio";
import { env } from "@/lib/env";
import { obtenerVacante, resolverVacante, vacantesSimilares } from "@/lib/datos/vacantes";
import { enlaceWhatsApp, etiquetaModalidad, etiquetaTipo, formatearApoyo, formatearFecha, haceCuanto, lineas } from "@/lib/formato";

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = await obtenerVacante(slug);
  if (!v) return { title: "Vacante no disponible", robots: { index: false } };
  const desc = `${etiquetaTipo[v.tipo!]} en ${v.ciudad} · ${etiquetaModalidad[v.modalidad!]} · ${formatearApoyo({ apoyo_min: v.apoyo_min, apoyo_max: v.apoyo_max, apoyo_a_convenir: !!v.apoyo_a_convenir, tipo: v.tipo! })}. ${v.resumen ?? ""}`.slice(0, 300);
  return {
    title: `${v.titulo} en ${v.ciudad}`,
    description: desc,
    alternates: { canonical: `/vacantes/${v.slug}` },
    openGraph: { title: `${v.titulo} · ${v.ciudad}`, description: desc, url: `/vacantes/${v.slug}`, type: "website" },
    robots: v.es_demo ? { index: false } : undefined,
  };
}

function Lista({ titulo, texto }: { titulo: string; texto: string | null }) {
  const items = lineas(texto);
  if (!items.length) return null;
  return (
    <section>
      <h2 className="text-xl">{titulo}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((i) => (
          <li key={i} className="flex gap-3 text-gris-700"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-azul" />{i}</li>
        ))}
      </ul>
    </section>
  );
}

export default async function DetalleVacante({ params }: Props) {
  const { slug } = await params;
  const v = await obtenerVacante(slug);

  if (!v) {
    const anterior = await resolverVacante({ slug });
    if (!anterior) notFound();
    const similares = await vacantesSimilares({ id: "00000000-0000-0000-0000-000000000000", area_id: anterior.area_id, ciudad: anterior.ciudad });
    return (
      <div className="contenedor py-16">
        <div className="mx-auto max-w-2xl text-center">
          <Insignia tono="gris">Vacante cerrada</Insignia>
          <h1 className="mt-4 text-3xl">Esta vacante ya no está disponible</h1>
          <p className="mt-3 text-lg text-gris-600">“{anterior.titulo}” ya concluyó su proceso. Le invitamos a revisar oportunidades similares.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <BotonEnlace href="/vacantes">Ver vacantes abiertas</BotonEnlace>
            <BotonEnlace href="/cuenta/registro" variante="contorno">Recibir alertas</BotonEnlace>
          </div>
        </div>
        {similares.length > 0 && (
          <ul className="mt-12 grid gap-5 md:grid-cols-3">{similares.map((s) => <li key={s.id}><TarjetaVacante v={s} encabezado="h2" /></li>)}</ul>
        )}
      </div>
    );
  }

  const similares = await vacantesSimilares({ id: v.id!, area_id: v.area_id, ciudad: v.ciudad });
  const url = `${env.siteUrl}/vacantes/${v.slug}`;
  const apoyo = formatearApoyo({ apoyo_min: v.apoyo_min, apoyo_max: v.apoyo_max, apoyo_a_convenir: !!v.apoyo_a_convenir, tipo: v.tipo! });
  const reclutador = {
    nombre: v.reclutador_nombre ?? contactoReclutamiento.nombre,
    whatsapp: v.reclutador_whatsapp ?? contactoReclutamiento.whatsapp,
    correo: v.reclutador_correo ?? contactoReclutamiento.correo,
  };
  const msjWhatsapp = `Hola, me interesa la vacante "${v.titulo}" (${url}).`;

  const publicada = new Date(v.publicada_at ?? v.updated_at!);
  const vence = v.vence_at ? new Date(`${v.vence_at}T23:59:59-06:00`) : new Date(publicada.getTime() + 60 * 86400000);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: v.titulo,
    description: [v.resumen, v.actividades && `Actividades:\n${v.actividades}`, v.requisitos && `Perfil:\n${v.requisitos}`, v.prestaciones && `Prestaciones:\n${v.prestaciones}`]
      .filter(Boolean).join("\n\n").replace(/\n/g, "<br>"),
    datePosted: publicada.toISOString(),
    validThrough: vence.toISOString(),
    employmentType: v.tipo === "empleo" ? "FULL_TIME" : "INTERN",
    directApply: true,
    identifier: { "@type": "PropertyValue", name: "Maslow Consulting Group", value: v.id },
    hiringOrganization: { "@type": "Organization", name: empresa.nombre, sameAs: env.siteUrl, logo: `${env.siteUrl}/marca/logo-vertical-navy.png` },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: v.ciudad, addressRegion: v.estado, addressCountry: "MX" } },
    ...(v.modalidad === "remoto" ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "México" } } : {}),
    ...(!v.apoyo_a_convenir && (v.apoyo_min || v.apoyo_max) ? {
      baseSalary: {
        "@type": "MonetaryAmount", currency: "MXN",
        value: { "@type": "QuantitativeValue", minValue: v.apoyo_min ?? v.apoyo_max, maxValue: v.apoyo_max ?? v.apoyo_min, unitText: "MONTH" },
      },
    } : {}),
  };

  return (
    <>
      {!v.es_demo && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      <VistaVacante id={v.id!} titulo={v.titulo!} />
      <div className="border-b border-gris-200 bg-gris-50">
        <div className="contenedor py-8 sm:py-12">
          <Link href="/vacantes" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600"><ArrowLeft aria-hidden className="size-4" /> Vacantes</Link>
          <div className="mt-4 flex flex-wrap gap-2">
            <Insignia tono={v.tipo === "empleo" ? "navy" : "cian"}>{etiquetaTipo[v.tipo!]}</Insignia>
            {v.area_nombre && <Insignia tono="gris">{v.area_nombre}</Insignia>}
            {v.es_demo && <Insignia tono="contorno">DEMO · vacante de ejemplo</Insignia>}
          </div>
          <h1 className="mt-3 max-w-3xl text-3xl sm:text-4xl">{v.titulo}</h1>
          <p className="mt-2 flex items-center gap-2 text-gris-600"><Building2 aria-hidden className="size-5 text-azul" />{v.descripcion_empresa}</p>
        </div>
      </div>

      <div className="contenedor grid gap-10 py-10 pb-32 lg:grid-cols-[1fr_22rem] lg:pb-16">
        <div className="space-y-8">
          <dl className="grid gap-4 rounded-2xl bg-white p-5 ring-1 ring-gris-200 sm:grid-cols-2">
            {[
              { I: MapPin, t: "Ubicación", d: `${v.ciudad}, ${v.estado}` },
              { I: Laptop, t: "Modalidad", d: etiquetaModalidad[v.modalidad!] },
              { I: Clock, t: "Horario", d: v.horario ?? "Por definir" },
              { I: Wallet, t: v.tipo === "empleo" ? "Sueldo" : "Apoyo económico", d: apoyo },
              { I: Users, t: "Plazas", d: String(v.vacantes_disponibles ?? 1) },
              { I: CalendarDays, t: "Publicada", d: `${formatearFecha(publicada)} (${haceCuanto(publicada)})` },
            ].map(({ I, t, d }) => (
              <div key={t} className="relative pl-8">
                <dt className="text-xs font-semibold uppercase tracking-wide text-gris-500"><I aria-hidden className="absolute left-0 top-0.5 size-5 text-azul" />{t}</dt>
                <dd className="font-semibold text-navy">{d}</dd>
              </div>
            ))}
          </dl>
          {v.resumen && <p className="text-lg leading-relaxed text-gris-700">{v.resumen}</p>}
          <Lista titulo="Actividades" texto={v.actividades} />
          <Lista titulo="Perfil que buscamos" texto={v.requisitos} />
          {v.carreras && v.carreras.length > 0 && (
            <section>
              <h2 className="text-xl">Carreras afines</h2>
              <ul className="mt-3 flex flex-wrap gap-2">{v.carreras.map((c) => <li key={c}><Insignia tono="plata">{c}</Insignia></li>)}</ul>
            </section>
          )}
          <Lista titulo="Prestaciones" texto={v.prestaciones} />
          <div className="flex flex-wrap items-center gap-4">
            <BotonFavorito vacanteId={v.id!} />
            <Compartir url={url} titulo={v.titulo!} />
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="hidden rounded-2xl bg-white p-6 shadow-tarjeta ring-1 ring-gris-200 lg:block">
            <p className="text-2xl font-bold text-navy">{apoyo}</p>
            <BotonEnlace href={`/vacantes/${v.slug}/postular`} tamano="lg" className="mt-4 w-full">Postularme</BotonEnlace>
            <a href={enlaceWhatsApp(reclutador.whatsapp, msjWhatsapp)} target="_blank" rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl font-semibold text-navy ring-2 ring-navy no-underline hover:bg-gris-50">
              <IconoWhatsapp className="size-5" /> Preguntar por WhatsApp
            </a>
          </div>
          <div className="rounded-2xl bg-gris-50 p-6 ring-1 ring-gris-200">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gris-500">Reclutamiento</h2>
            <p className="mt-2 font-semibold text-navy">{reclutador.nombre}</p>
            <p className="text-sm text-gris-600">Maslow Consulting Group</p>
            <p className="mt-3 text-sm"><a href={`mailto:${reclutador.correo}?subject=${encodeURIComponent(v.titulo!)}`}>{reclutador.correo}</a></p>
          </div>
        </aside>
      </div>

      {similares.length > 0 && (
        <section aria-labelledby="similares" className="border-t border-gris-200 bg-gris-50 py-12">
          <div className="contenedor">
            <h2 id="similares" className="text-2xl">Vacantes similares</h2>
            <ul className="mt-6 grid gap-5 md:grid-cols-3">{similares.map((s) => <li key={s.id}><TarjetaVacante v={s} /></li>)}</ul>
          </div>
        </section>
      )}

      {/* Barra fija en celular */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gris-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl gap-2">
          <BotonEnlace href={`/vacantes/${v.slug}/postular`} tamano="lg" className="flex-1">Postularme</BotonEnlace>
          <a href={enlaceWhatsApp(reclutador.whatsapp, msjWhatsapp)} target="_blank" rel="noopener noreferrer"
            className="inline-flex size-13 items-center justify-center rounded-xl text-navy ring-2 ring-navy">
            <IconoWhatsapp className="size-6" /><span className="sr-only">Preguntar por WhatsApp</span>
          </a>
        </div>
      </div>
    </>
  );
}
