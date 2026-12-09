import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Aviso } from "@/components/ui/aviso";
import { Insignia } from "@/components/ui/insignia";
import { empresa } from "@/content/sitio";
import { etiquetaModalidad, etiquetaTipo, formatearApoyo, lineas } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Vista previa" };

/** Muestra la vacante como la verán los candidatos, sin importar su estatus. */
export default async function VistaPrevia({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requerirStaff(`/portal/vacantes/${id}/vista-previa`);
  const { data: v } = await s.sb.from("vacantes").select("*, areas(nombre)").eq("id", id).maybeSingle();
  if (!v) notFound();
  const seccion = (t: string, x: string | null) => lineas(x).length > 0 && (
    <section><h2 className="text-lg">{t}</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-gris-700">{lineas(x).map((l) => <li key={l}>{l}</li>)}</ul></section>
  );
  return (
    <>
      <Link href={`/portal/vacantes/${id}`} className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft aria-hidden className="size-4" />Volver</Link>
      <Aviso tipo="info" className="my-5">Vista previa: así se verá la vacante en el sitio. Los datos internos no aparecen.</Aviso>
      <article className="max-w-3xl space-y-6 rounded-2xl bg-white p-6 ring-1 ring-gris-200 sm:p-8">
        <div className="flex flex-wrap gap-2"><Insignia tono="cian">{etiquetaTipo[v.tipo]}</Insignia>{v.areas?.nombre && <Insignia tono="gris">{v.areas.nombre}</Insignia>}</div>
        <h1 className="text-3xl">{v.titulo}</h1>
        <p className="text-gris-600">{v.descripcion_empresa} · {v.ciudad}, {v.estado} · {etiquetaModalidad[v.modalidad]} · <strong className="text-navy">{formatearApoyo({ apoyo_min: v.apoyo_min, apoyo_max: v.apoyo_max, apoyo_a_convenir: v.apoyo_a_convenir, tipo: v.tipo })}</strong></p>
        {v.horario && <p className="text-gris-700">Horario: {v.horario}</p>}
        {v.resumen && <p className="text-lg text-gris-700">{v.resumen}</p>}
        {seccion("Actividades", v.actividades)}
        {seccion("Perfil que buscamos", v.requisitos)}
        {v.carreras.length > 0 && <p className="text-sm text-gris-700"><strong>Carreras afines:</strong> {v.carreras.join(", ")}</p>}
        {seccion("Prestaciones", v.prestaciones)}
        <p className="text-sm text-gris-500">Publicada por {empresa.nombre}</p>
      </article>
    </>
  );
}
