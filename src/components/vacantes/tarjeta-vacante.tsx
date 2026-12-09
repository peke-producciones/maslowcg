import Link from "next/link";
import { Building2, Clock, MapPin, Wallet } from "lucide-react";
import { Insignia } from "@/components/ui/insignia";
import { etiquetaModalidad, etiquetaTipo, formatearApoyo, haceCuanto } from "@/lib/formato";
import type { VacanteLista } from "@/lib/datos/vacantes";

export function TarjetaVacante({ v, encabezado = "h3" }: { v: VacanteLista; encabezado?: "h2" | "h3" }) {
  const H = encabezado;
  return (
    <article className="group relative flex h-full flex-col rounded-2xl bg-white p-5 shadow-tarjeta ring-1 ring-gris-200 transition hover:-translate-y-0.5 hover:shadow-elevada hover:ring-azul/40">
      <div className="flex flex-wrap items-center gap-2">
        <Insignia tono={v.tipo === "empleo" ? "navy" : "cian"}>{etiquetaTipo[v.tipo!]}</Insignia>
        {v.area_nombre && <Insignia tono="gris">{v.area_nombre}</Insignia>}
        {v.es_demo && <Insignia tono="contorno">DEMO</Insignia>}
      </div>
      <H className="mt-3 text-lg leading-snug">
        <Link href={`/vacantes/${v.slug}`} className="text-navy no-underline after:absolute after:inset-0 after:rounded-2xl group-hover:underline">
          {v.titulo}
        </Link>
      </H>
      <p className="mt-1 flex items-start gap-1.5 text-sm text-gris-500">
        <Building2 aria-hidden className="mt-0.5 size-4 shrink-0" />
        {v.descripcion_empresa}
      </p>
      <ul className="mt-4 space-y-1.5 text-sm text-gris-700">
        <li className="flex items-center gap-1.5"><MapPin aria-hidden className="size-4 text-azul" />{v.ciudad} · {etiquetaModalidad[v.modalidad!]}</li>
        <li className="flex items-center gap-1.5 font-semibold text-navy"><Wallet aria-hidden className="size-4 text-azul" />{formatearApoyo({ apoyo_min: v.apoyo_min, apoyo_max: v.apoyo_max, apoyo_a_convenir: !!v.apoyo_a_convenir, tipo: v.tipo! })}</li>
      </ul>
      <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-gris-500">
        <Clock aria-hidden className="size-3.5" />
        Publicada {v.publicada_at ? haceCuanto(v.publicada_at) : ""}
      </p>
    </article>
  );
}
