import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Copy, ExternalLink, Eye, Lock, Pencil } from "lucide-react";
import { accionVacante } from "../acciones";
import { InsigniaEstatus } from "@/components/portal/insignia-estatus";
import { MoverEtapa } from "@/components/portal/mover-etapa";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnlace, clasesBoton } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { etiquetaEtapa, etiquetaTipo, formatearApoyo, formatearFecha, formatearFechaCorta, haceCuanto, ordenEtapas } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Vacante" };

const avisos: Record<string, [string, "exito" | "error" | "info"]> = {
  guardada: ["Cambios guardados.", "exito"], publicada: ["Vacante publicada en el sitio.", "exito"],
  aprobacion: ["Vacante enviada a aprobación. Un administrador la revisará.", "info"],
  pausar: ["Vacante pausada: ya no aparece en el sitio.", "exito"], cerrar: ["Vacante cerrada.", "exito"],
  archivar: ["Vacante archivada.", "exito"], reactivar: ["Vacante publicada de nuevo.", "exito"], aprobar: ["Vacante aprobada y publicada.", "exito"],
  borrador: ["La vacante volvió a borrador.", "exito"], "solo-admin": ["Esta acción es solo para administradores.", "error"],
};

export default async function FichaVacante({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requerirStaff(`/portal/vacantes/${id}`);
  const [{ data: v }, { data: posts }, { count: vistas }] = await Promise.all([
    s.sb.from("vacantes").select("*, vacantes_privado(*), areas(nombre), perfiles!vacantes_reclutador_id_fkey(nombre, apellidos)").eq("id", id).maybeSingle(),
    s.sb.from("postulaciones").select("id, etapa, created_at, fuente, candidatos(carrera, universidad, perfiles(nombre, apellidos)), etiquetas_postulacion(etiqueta)").eq("vacante_id", id).order("created_at", { ascending: false }),
    s.sb.from("eventos").select("id", { count: "exact", head: true }).eq("vacante_id", id).eq("tipo", "vista_vacante"),
  ]);
  if (!v) notFound();
  const esAdmin = s.perfil.rol === "admin";
  const puede = esAdmin || v.reclutador_id === s.id;
  const priv = v.vacantes_privado;
  const total = posts?.length ?? 0;
  const conversion = vistas ? ((total / vistas) * 100).toFixed(1) : "—";
  const aviso = sp.aviso ? avisos[sp.aviso] : null;

  const boton = (accion: string, texto: string, variante: "contorno" | "fantasma" | "peligro" = "contorno") => (
    <form action={accionVacante}><input type="hidden" name="id" value={v.id} /><button name="accion" value={accion} className={clasesBoton(variante, "sm")}>{texto}</button></form>
  );

  return (
    <>
      <TituloPortal titulo={v.titulo}
        volver={<Link href="/portal/vacantes" className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft aria-hidden className="size-4" />Vacantes</Link>}
        descripcion={<span className="flex flex-wrap items-center gap-2"><InsigniaEstatus estatus={v.estatus} />{v.es_demo && <Insignia tono="contorno">DEMO</Insignia>}<span>{etiquetaTipo[v.tipo]} · {v.ciudad} · {v.areas?.nombre ?? "Sin área"} · Responsable: {v.perfiles ? `${v.perfiles.nombre} ${v.perfiles.apellidos}` : "—"}</span></span>}
        acciones={puede ? <BotonEnlace href={`/portal/vacantes/${v.id}/editar`} variante="primario"><Pencil aria-hidden className="size-4" />Editar</BotonEnlace> : undefined} />

      {aviso && <Aviso tipo={aviso[1]} className="mb-5">{aviso[0]}</Aviso>}
      {sp.error && <Aviso tipo="error" className="mb-5">{sp.error}</Aviso>}

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href={`/portal/vacantes/${v.id}/vista-previa`} className={clasesBoton("contorno", "sm")}><Eye aria-hidden className="size-4" />Vista previa</Link>
        {v.estatus === "publicada" && <a href={`/vacantes/${v.slug}`} target="_blank" rel="noopener" className={clasesBoton("contorno", "sm")}><ExternalLink aria-hidden className="size-4" />Ver en el sitio</a>}
        {puede && (
          <>
            {v.estatus === "publicada" && boton("pausar", "Pausar")}
            {v.estatus === "publicada" && boton("cerrar", "Cerrar (cubierta)")}
            {(v.estatus === "pausada" || v.estatus === "cerrada") && boton("reactivar", "Publicar de nuevo")}
            {v.estatus === "en_aprobacion" && esAdmin && boton("aprobar", "Aprobar y publicar")}
            {v.estatus !== "archivada" && v.estatus !== "publicada" && boton("archivar", "Archivar", "fantasma")}
            {esAdmin && total === 0 && boton("eliminar", "Eliminar", "peligro")}
          </>
        )}
        <form action={accionVacante}><input type="hidden" name="id" value={v.id} /><button name="accion" value="duplicar" className={clasesBoton("fantasma", "sm")}><Copy aria-hidden className="size-4" />Duplicar</button></form>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[["Vistas", vistas ?? 0], ["Postulaciones", total], ["Conversión", `${conversion}${vistas ? " %" : ""}`], ["Publicada", v.publicada_at ? haceCuanto(v.publicada_at) : "—"]].map(([t, n]) => (
          <div key={t as string} className="rounded-2xl bg-white p-4 ring-1 ring-gris-200"><p className="text-xs font-semibold uppercase tracking-wide text-gris-500">{t}</p><p className="mt-1 text-xl font-bold text-navy">{n}</p></div>
        ))}
      </div>

      <h2 className="mb-3 mt-8 text-xl">Proceso de selección</h2>
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <ol className="grid min-w-[72rem] grid-cols-6 gap-3">
          {ordenEtapas.map((etapa) => {
            const lista = posts?.filter((p) => p.etapa === etapa) ?? [];
            return (
              <li key={etapa} className="flex flex-col rounded-2xl bg-gris-100 p-3">
                <h3 className="flex items-center justify-between px-1 pb-2 text-sm font-bold text-navy">{etiquetaEtapa[etapa]}<span className="rounded-full bg-white px-2 text-xs text-gris-600">{lista.length}</span></h3>
                <ul className="space-y-2">
                  {lista.map((p) => (
                    <li key={p.id} className="rounded-xl bg-white p-3 shadow-tarjeta ring-1 ring-gris-200">
                      <Link href={`/portal/postulaciones/${p.id}`} className="font-semibold text-navy">{p.candidatos?.perfiles?.nombre} {p.candidatos?.perfiles?.apellidos}</Link>
                      <p className="mt-0.5 text-xs text-gris-600">{p.candidatos?.carrera ?? "Sin carrera"}{p.candidatos?.universidad && ` · ${p.candidatos.universidad}`}</p>
                      <p className="mt-1 text-xs text-gris-500">{formatearFechaCorta(p.created_at)} · {p.fuente ?? "directo"}</p>
                      {p.etiquetas_postulacion.length > 0 && <p className="mt-2 flex flex-wrap gap-1">{p.etiquetas_postulacion.map((e) => <Insignia key={e.etiqueta} tono="plata">{e.etiqueta}</Insignia>)}</p>}
                      {puede && <div className="mt-2"><MoverEtapa id={p.id} etapa={p.etapa} compacto /></div>}
                    </li>
                  ))}
                  {!lista.length && <li className="px-1 py-4 text-center text-xs text-gris-500">Sin candidatos</li>}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel titulo="Datos internos" className="relative overflow-hidden bg-plata-100" acciones={<Lock aria-hidden className="size-4 text-gris-500" />}>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[["Empresa cliente", priv?.empresa_cliente], ["Contacto", priv?.contacto_nombre], ["Correo", priv?.contacto_correo], ["Teléfono", priv?.contacto_telefono],
              ["Fecha objetivo", priv?.fecha_objetivo ? formatearFecha(`${priv.fecha_objetivo}T12:00:00`) : null]].map(([t, d]) => (
              <div key={t as string}><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">{t}</dt><dd className="text-gris-800">{d || "—"}</dd></div>
            ))}
          </dl>
          {priv?.notas && <p className="mt-4 whitespace-pre-line text-sm text-gris-700">{priv.notas}</p>}
        </Panel>
        <Panel titulo="Publicación">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">Apoyo</dt><dd>{formatearApoyo({ apoyo_min: v.apoyo_min, apoyo_max: v.apoyo_max, apoyo_a_convenir: v.apoyo_a_convenir, tipo: v.tipo })}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">Descripción pública</dt><dd>{v.descripcion_empresa}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">Dirección pública</dt><dd className="break-all">/vacantes/{v.slug}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">Vence</dt><dd>{v.vence_at ? formatearFecha(`${v.vence_at}T12:00:00`) : "60 días después de publicar"}</dd></div>
            {v.legacy_id && <div><dt className="text-xs font-semibold uppercase tracking-wide text-gris-500">ID del portal anterior</dt><dd>{v.legacy_id}</dd></div>}
          </dl>
        </Panel>
      </div>
    </>
  );
}
