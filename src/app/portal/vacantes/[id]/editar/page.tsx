import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FormularioVacante } from "@/components/portal/formulario-vacante";
import { TituloPortal } from "@/components/portal/titulo";
import { Aviso } from "@/components/ui/aviso";
import { opcionesVacante } from "@/lib/datos/portal";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Editar vacante" };

export default async function EditarVacante({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string }> }) {
  const { id } = await params;
  const { aviso } = await searchParams;
  const s = await requerirStaff(`/portal/vacantes/${id}/editar`);
  const [{ data: v }, op] = await Promise.all([
    s.sb.from("vacantes").select("*, vacantes_privado(*)").eq("id", id).maybeSingle(),
    opcionesVacante(s.sb),
  ]);
  if (!v) notFound();
  const p = v.vacantes_privado;
  const t = (x: unknown) => (x === null || x === undefined ? "" : String(x));
  const inicial = {
    id: v.id, titulo: v.titulo, tipo: v.tipo, area_id: t(v.area_id), modalidad: v.modalidad, ciudad: v.ciudad, estado: v.estado,
    vacantes_disponibles: t(v.vacantes_disponibles), descripcion_empresa: v.descripcion_empresa, horario: t(v.horario),
    apoyo_a_convenir: v.apoyo_a_convenir ? "on" : "", apoyo_min: t(v.apoyo_min), apoyo_max: t(v.apoyo_max), resumen: t(v.resumen),
    actividades: t(v.actividades), requisitos: t(v.requisitos), prestaciones: t(v.prestaciones), carreras: v.carreras.join(", "),
    vence_at: t(v.vence_at), reclutador_id: t(v.reclutador_id), empresa_cliente: t(p?.empresa_cliente), contacto_nombre: t(p?.contacto_nombre),
    contacto_correo: t(p?.contacto_correo), contacto_telefono: t(p?.contacto_telefono), notas: t(p?.notas), fecha_objetivo: t(p?.fecha_objetivo),
  };
  const puedeEditar = s.perfil.rol === "admin" || v.reclutador_id === s.id;
  return (
    <>
      <TituloPortal titulo="Editar vacante" descripcion={v.titulo}
        volver={<Link href={`/portal/vacantes/${id}`} className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft aria-hidden className="size-4" />Volver a la vacante</Link>} />
      {aviso === "duplicada" && <Aviso tipo="exito" className="mb-5">Vacante duplicada como borrador. Revise los datos y publíquela.</Aviso>}
      {!puedeEditar && <Aviso tipo="error" className="mb-5">Solo la reclutadora responsable o un administrador pueden editar esta vacante.</Aviso>}
      <FormularioVacante inicial={inicial} areas={op.areas} reclutadores={op.reclutadores} esAdmin={s.perfil.rol === "admin"}
        publicada={v.estatus === "publicada"} requiereAprobacion={op.requiereAprobacion} />
    </>
  );
}
