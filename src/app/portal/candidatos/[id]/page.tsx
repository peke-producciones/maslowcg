import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Mail } from "lucide-react";
import { InsigniaEtapaPortal } from "@/components/portal/insignia-estatus";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { IconoWhatsapp } from "@/components/sitio/iconos-redes";
import { Insignia } from "@/components/ui/insignia";
import { leerIdiomas } from "@/lib/datos/candidato";
import { enlaceWhatsApp, etiquetaModalidad, etiquetaTipo, formatearFecha, formatearFechaCorta } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Candidato" };

export default async function FichaCandidato({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requerirStaff(`/portal/candidatos/${id}`);
  const { data: c } = await s.sb.from("candidatos")
    .select("*, perfiles(nombre, apellidos, correo, telefono, whatsapp, created_at), postulaciones(id, etapa, created_at, vacantes(titulo, ciudad))").eq("id", id).maybeSingle();
  if (!c || !c.perfiles) notFound();
  const p = c.perfiles;
  const wa = p.whatsapp ?? p.telefono;
  return (
    <>
      <TituloPortal titulo={`${p.nombre} ${p.apellidos}`} descripcion={`Registrado el ${formatearFecha(p.created_at)} · última actividad ${formatearFechaCorta(c.ultima_actividad_at)}`}
        volver={<Link href="/portal/candidatos" className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft aria-hidden className="size-4" />Candidatos</Link>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel titulo="Contacto">
          <div className="flex flex-wrap gap-2">
            {c.cv_path && <a href={`/portal/candidatos/${id}/cv`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-4 font-semibold text-white no-underline"><FileText aria-hidden className="size-5" />Ver CV</a>}
            {wa && <a href={enlaceWhatsApp(wa)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-navy no-underline ring-1 ring-gris-300"><IconoWhatsapp className="size-5" />WhatsApp</a>}
            <a href={`mailto:${p.correo}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-navy no-underline ring-1 ring-gris-300"><Mail aria-hidden className="size-5" />{p.correo}</a>
          </div>
        </Panel>
        <Panel titulo="Perfil">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[["Carrera", c.carrera], ["Universidad", c.universidad], ["Semestre", c.semestre ? `${c.semestre}.º` : null], ["Ciudad", [c.ciudad, c.estado].filter(Boolean).join(", ")],
              ["Busca", c.busca.map((b) => etiquetaTipo[b]).join(", ")], ["Modalidad", c.modalidades.map((m) => etiquetaModalidad[m]).join(", ")],
              ["Idiomas", leerIdiomas(c.idiomas).map((i) => `${i.idioma} (${i.nivel})`).join(", ")]].map(([t, d]) => (
              <div key={t as string}><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">{t}</dt><dd>{d || "—"}</dd></div>
            ))}
          </dl>
          {c.habilidades.length > 0 && <p className="mt-3 flex flex-wrap gap-1.5">{c.habilidades.map((h) => <Insignia key={h} tono="plata">{h}</Insignia>)}</p>}
          {c.presentacion && <p className="mt-3 whitespace-pre-line text-sm text-gris-700">{c.presentacion}</p>}
        </Panel>
      </div>
      <Panel titulo="Postulaciones" className="mt-6">
        {c.postulaciones.length ? (
          <ul className="divide-y divide-gris-200">
            {c.postulaciones.map((x) => (
              <li key={x.id}><Link href={`/portal/postulaciones/${x.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 no-underline hover:bg-gris-50">
                <span><span className="block font-semibold text-navy">{x.vacantes?.titulo}</span><span className="text-sm text-gris-600">{x.vacantes?.ciudad} · {formatearFechaCorta(x.created_at)}</span></span>
                <InsigniaEtapaPortal etapa={x.etapa} />
              </Link></li>
            ))}
          </ul>
        ) : <p className="text-sm text-gris-600">Sin postulaciones visibles para usted (las reclutadoras ven las de sus vacantes).</p>}
      </Panel>
    </>
  );
}
