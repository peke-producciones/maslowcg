import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Mail, Phone, X } from "lucide-react";
import { etiqueta } from "../acciones";
import { FormularioCorreo, FormularioNota } from "@/components/portal/ficha-formularios";
import { InsigniaEtapaPortal } from "@/components/portal/insignia-estatus";
import { MoverEtapa } from "@/components/portal/mover-etapa";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { IconoLinkedin, IconoWhatsapp } from "@/components/sitio/iconos-redes";
import { Insignia } from "@/components/ui/insignia";
import { leerIdiomas } from "@/lib/datos/candidato";
import { enlaceWhatsApp, etiquetaEtapa, etiquetaModalidad, etiquetaTipo, formatearFecha, formatearFechaHora, formatearTelefono } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";
import { nivelesEstudio } from "@/content/catalogos";

export const metadata: Metadata = { title: "Postulación" };

export default async function FichaPostulacion({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requerirStaff(`/portal/postulaciones/${id}`);
  const { data: p } = await s.sb.from("postulaciones")
    .select("*, vacantes(id, titulo, ciudad, reclutador_id), candidatos(*, perfiles(nombre, apellidos, correo, telefono, whatsapp)), etiquetas_postulacion(etiqueta)")
    .eq("id", id).maybeSingle();
  if (!p) notFound();
  const [{ data: historial }, { data: notas }, { data: correos }, { data: plantillas }, { data: otras }] = await Promise.all([
    s.sb.from("historial_etapas").select("id, de, a, created_at, perfiles(nombre)").eq("postulacion_id", id).order("created_at"),
    s.sb.from("notas_postulacion").select("id, texto, created_at, perfiles(nombre, apellidos)").eq("postulacion_id", id).order("created_at", { ascending: false }),
    s.sb.from("correos").select("id, asunto, estado, created_at, tipo").eq("postulacion_id", id).order("created_at", { ascending: false }),
    s.sb.from("plantillas_correo").select("id, nombre, asunto, cuerpo, etapa").eq("activa", true).order("nombre"),
    s.sb.from("postulaciones").select("id, etapa, vacantes(titulo)").eq("candidato_id", p.candidato_id).neq("id", id),
  ]);
  const c = p.candidatos;
  const per = c?.perfiles;
  const nombre = `${per?.nombre ?? ""} ${per?.apellidos ?? ""}`.trim();
  const wa = per?.whatsapp ?? per?.telefono;
  const puede = s.perfil.rol === "admin" || p.vacantes?.reclutador_id === s.id;

  return (
    <>
      <TituloPortal titulo={nombre || "Candidato"}
        volver={<Link href={`/portal/vacantes/${p.vacantes?.id}`} className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft aria-hidden className="size-4" />{p.vacantes?.titulo}</Link>}
        descripcion={<span className="flex flex-wrap items-center gap-2"><InsigniaEtapaPortal etapa={p.etapa} /><span>Se postuló el {formatearFechaHora(p.created_at)} · Origen: {p.fuente ?? "directo"}{p.utm_campaign && ` (${p.utm_campaign})`}</span></span>} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-6">
          <Panel titulo="Contacto y CV">
            <div className="flex flex-wrap gap-2">
              {p.cv_path && <a href={`/portal/cv/${p.id}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-4 font-semibold text-white no-underline hover:bg-navy-700"><FileText aria-hidden className="size-5" />Ver CV</a>}
              {wa && <a href={enlaceWhatsApp(wa, `Hola ${per?.nombre}, le escribe ${s.perfil.nombre} de Maslow Consulting Group sobre la vacante "${p.vacantes?.titulo}".`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-navy no-underline ring-1 ring-gris-300 hover:bg-gris-50"><IconoWhatsapp className="size-5" />WhatsApp</a>}
              {per?.telefono && <a href={`tel:+52${per.telefono}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-navy no-underline ring-1 ring-gris-300 hover:bg-gris-50"><Phone aria-hidden className="size-5" />{formatearTelefono(per.telefono)}</a>}
              {per?.correo && <a href={`mailto:${per.correo}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-navy no-underline ring-1 ring-gris-300 hover:bg-gris-50"><Mail aria-hidden className="size-5" />{per.correo}</a>}
              {c?.linkedin_url && <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-navy no-underline ring-1 ring-gris-300 hover:bg-gris-50"><IconoLinkedin className="size-5" />LinkedIn</a>}
            </div>
            {p.mensaje && <blockquote className="mt-4 rounded-xl border-l-4 border-cian bg-gris-50 p-4 text-gris-700"><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gris-500">Mensaje del candidato</p>{p.mensaje}</blockquote>}
          </Panel>

          <Panel titulo="Perfil">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {[
                ["Estudios", [nivelesEstudio.find((n) => n.valor === c?.nivel_estudios)?.etiqueta, c?.carrera].filter(Boolean).join(" · ")],
                ["Universidad", c?.universidad], ["Semestre", c?.semestre ? `${c.semestre}.º` : "Egresado(a) / no indicado"],
                ["Ubicación", [c?.ciudad, c?.estado].filter(Boolean).join(", ")],
                ["Busca", c?.busca.map((b) => etiquetaTipo[b]).join(", ")], ["Modalidad", c?.modalidades.map((m) => etiquetaModalidad[m]).join(", ")],
                ["Idiomas", leerIdiomas(c?.idiomas).map((i) => `${i.idioma} (${i.nivel})`).join(", ")],
                ["Fecha de nacimiento", c?.fecha_nacimiento ? formatearFecha(`${c.fecha_nacimiento}T12:00:00`) : null],
              ].map(([t, d]) => <div key={t as string}><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">{t}</dt><dd className="text-gris-800">{d || "—"}</dd></div>)}
            </dl>
            {c?.habilidades && c.habilidades.length > 0 && <p className="mt-4 flex flex-wrap gap-1.5">{c.habilidades.map((h) => <Insignia key={h} tono="plata">{h}</Insignia>)}</p>}
            {c?.presentacion && <p className="mt-4 whitespace-pre-line text-sm text-gris-700">{c.presentacion}</p>}
          </Panel>

          <Panel titulo="Enviar correo">
            <FormularioCorreo id={p.id} plantillas={plantillas ?? []} etapa={p.etapa} />
            {correos && correos.length > 0 && (
              <ul className="mt-5 divide-y divide-gris-200 border-t border-gris-200 text-sm">
                {correos.map((m) => <li key={m.id} className="flex flex-wrap justify-between gap-2 py-2"><span className="text-gris-800">{m.asunto}</span><span className="text-gris-500">{formatearFechaHora(m.created_at)} · {m.estado}</span></li>)}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel titulo="Etapa">
            {puede ? <MoverEtapa id={p.id} etapa={p.etapa} /> : <p className="text-sm text-gris-600">Solo la reclutadora responsable o un administrador pueden mover la etapa.</p>}
            <ol className="mt-4 space-y-2 border-l-2 border-gris-200 pl-4 text-sm">
              {historial?.map((h) => (
                <li key={h.id}><span className="font-semibold text-navy">{etiquetaEtapa[h.a]}</span> <span className="text-gris-500">· {formatearFechaHora(h.created_at)}{h.perfiles?.nombre && ` · ${h.perfiles.nombre}`}</span></li>
              ))}
            </ol>
          </Panel>
          <Panel titulo="Etiquetas">
            <ul className="mb-3 flex flex-wrap gap-2">
              {p.etiquetas_postulacion.map((e) => (
                <li key={e.etiqueta}>
                  <form action={etiqueta} className="inline-flex items-center gap-1 rounded-full bg-plata-100 py-1 pl-3 pr-1 text-sm text-navy">
                    <input type="hidden" name="id" value={p.id} /><input type="hidden" name="etiqueta" value={e.etiqueta} />
                    {e.etiqueta}
                    <button name="accion" value="quitar" className="inline-flex size-6 items-center justify-center rounded-full hover:bg-white" aria-label={`Quitar etiqueta ${e.etiqueta}`}><X aria-hidden className="size-3.5" /></button>
                  </form>
                </li>
              ))}
              {!p.etiquetas_postulacion.length && <li className="text-sm text-gris-500">Sin etiquetas</li>}
            </ul>
            <form action={etiqueta} className="flex gap-2">
              <input type="hidden" name="id" value={p.id} />
              <label className="sr-only" htmlFor="nueva-etiqueta">Nueva etiqueta</label>
              <input id="nueva-etiqueta" name="etiqueta" maxLength={40} placeholder="Ej. inglés avanzado" list="etiquetas-sugeridas" className="h-10 min-w-0 flex-1 rounded-xl border border-gris-300 px-3 text-sm" />
              <datalist id="etiquetas-sugeridas">{["inglés avanzado", "disponible inmediato", "recomendado", "segunda opción", "no contesta"].map((t) => <option key={t} value={t} />)}</datalist>
              <button className="h-10 rounded-xl bg-navy px-4 text-sm font-semibold text-white">Agregar</button>
            </form>
          </Panel>
          <Panel titulo="Notas internas">
            <FormularioNota id={p.id} />
            <ul className="mt-5 space-y-3">
              {notas?.map((n) => (
                <li key={n.id} className="rounded-xl bg-gris-50 p-3 text-sm">
                  <p className="whitespace-pre-line text-gris-800">{n.texto}</p>
                  <p className="mt-1 text-xs text-gris-500">{n.perfiles ? `${n.perfiles.nombre} ${n.perfiles.apellidos}` : "—"} · {formatearFechaHora(n.created_at)}</p>
                </li>
              ))}
            </ul>
          </Panel>
          {otras && otras.length > 0 && (
            <Panel titulo="Otras postulaciones">
              <ul className="space-y-2 text-sm">{otras.map((o) => <li key={o.id}><Link href={`/portal/postulaciones/${o.id}`}>{o.vacantes?.titulo ?? "Vacante"}</Link> <span className="text-gris-500">· {etiquetaEtapa[o.etapa]}</span></li>)}</ul>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
