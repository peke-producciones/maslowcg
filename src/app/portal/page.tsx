import Link from "next/link";
import { Briefcase, Inbox, Plus, UserPlus, Users } from "lucide-react";
import { InsigniaEstatus, InsigniaEtapaPortal } from "@/components/portal/insignia-estatus";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnlace } from "@/components/ui/boton";
import { formatearFechaHora, haceCuanto, haceDias } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";

const avisos: Record<string, string> = {
  contrasena: "Su contraseña se actualizó correctamente.",
  "solo-admin": "Esa sección es solo para administradores.",
};

export default async function InicioPortal({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const s = await requerirStaff();
  const { aviso } = await searchParams;
  const hace7 = haceDias(7);
  const [{ data: ajuste }, { count: publicadas }, { count: nuevas }, { count: semana }, { count: cotiz }, { data: recientes }, { data: misVacantes }] = await Promise.all([
    s.sb.from("ajustes").select("valor").eq("clave", "limite_vacantes_activas").maybeSingle(),
    s.sb.from("vacantes").select("id", { count: "exact", head: true }).eq("estatus", "publicada").eq("es_demo", false),
    s.sb.from("postulaciones").select("id", { count: "exact", head: true }).eq("etapa", "recibida"),
    s.sb.from("postulaciones").select("id", { count: "exact", head: true }).gte("created_at", hace7),
    s.sb.from("contactos").select("id", { count: "exact", head: true }).eq("atendido", false),
    s.sb.from("postulaciones").select("id, etapa, created_at, fuente, vacantes(titulo), candidatos(perfiles(nombre, apellidos))").order("created_at", { ascending: false }).limit(8),
    s.sb.from("vacantes").select("id, titulo, estatus, ciudad, postulaciones(count)").eq("reclutador_id", s.id).in("estatus", ["publicada", "pausada", "borrador", "en_aprobacion"]).order("updated_at", { ascending: false }).limit(8),
  ]);
  const limite = Number(ajuste?.valor ?? 20);

  const tarjetas = [
    { t: "Vacantes publicadas", v: `${publicadas ?? 0} / ${limite}`, I: Briefcase, href: "/portal/vacantes?estatus=publicada" },
    { t: "Postulaciones sin revisar", v: nuevas ?? 0, I: UserPlus, href: "/portal/candidatos?etapa=recibida" },
    { t: "Postulaciones (7 días)", v: semana ?? 0, I: Users, href: "/portal/estadisticas" },
    { t: "Cotizaciones sin atender", v: cotiz ?? 0, I: Inbox, href: "/portal/cotizaciones" },
  ];

  return (
    <>
      {aviso && avisos[aviso] && <Aviso tipo={aviso === "solo-admin" ? "error" : "exito"} className="mb-6">{avisos[aviso]}</Aviso>}
      <TituloPortal titulo={`Hola, ${s.perfil.nombre}`} descripcion="Resumen de la operación de reclutamiento."
        acciones={<BotonEnlace href="/portal/vacantes/nueva"><Plus aria-hidden className="size-5" />Nueva vacante</BotonEnlace>} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tarjetas.map(({ t, v, I, href }) => (
          <li key={t}>
            <Link href={href} className="flex items-center gap-4 rounded-2xl bg-white p-5 no-underline ring-1 ring-gris-200 hover:ring-azul/50">
              <span className="flex size-11 items-center justify-center rounded-xl bg-cian-50 text-azul"><I aria-hidden className="size-5" /></span>
              <span><span className="block text-2xl font-bold text-navy">{v}</span><span className="text-sm text-gris-600">{t}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      {(publicadas ?? 0) >= limite && <Aviso tipo="error" className="mt-4">Se alcanzó el límite de {limite} vacantes publicadas. Pause o cierre alguna para publicar otra.</Aviso>}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel titulo="Postulaciones recientes" acciones={<Link href="/portal/candidatos" className="text-sm font-semibold">Ver candidatos</Link>}>
          {recientes?.length ? (
            <ul className="divide-y divide-gris-200">
              {recientes.map((p) => (
                <li key={p.id}>
                  <Link href={`/portal/postulaciones/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 no-underline hover:bg-gris-50">
                    <span className="min-w-0">
                      <span className="block font-semibold text-navy">{p.candidatos?.perfiles?.nombre} {p.candidatos?.perfiles?.apellidos}</span>
                      <span className="block truncate text-sm text-gris-600">{p.vacantes?.titulo} · <span title={formatearFechaHora(p.created_at)}>{haceCuanto(p.created_at)}</span> · {p.fuente ?? "directo"}</span>
                    </span>
                    <InsigniaEtapaPortal etapa={p.etapa} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-gris-600">Aún no hay postulaciones.</p>}
        </Panel>
        <Panel titulo="Mis vacantes" acciones={<Link href="/portal/vacantes?mias=1" className="text-sm font-semibold">Ver todas</Link>}>
          {misVacantes?.length ? (
            <ul className="divide-y divide-gris-200">
              {misVacantes.map((v) => (
                <li key={v.id}>
                  <Link href={`/portal/vacantes/${v.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 no-underline hover:bg-gris-50">
                    <span><span className="block font-semibold text-navy">{v.titulo}</span><span className="text-sm text-gris-600">{v.ciudad} · {v.postulaciones?.[0]?.count ?? 0} postulaciones</span></span>
                    <InsigniaEstatus estatus={v.estatus} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-gris-600">No tiene vacantes asignadas.</p>}
        </Panel>
      </div>
    </>
  );
}
