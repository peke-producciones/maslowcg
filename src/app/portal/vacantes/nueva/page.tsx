import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FormularioVacante } from "@/components/portal/formulario-vacante";
import { TituloPortal } from "@/components/portal/titulo";
import { opcionesVacante } from "@/lib/datos/portal";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Nueva vacante" };

export default async function NuevaVacante() {
  const s = await requerirStaff("/portal/vacantes/nueva");
  const op = await opcionesVacante(s.sb);
  return (
    <>
      <TituloPortal titulo="Nueva vacante" volver={<Link href="/portal/vacantes" className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft aria-hidden className="size-4" />Vacantes</Link>} />
      <FormularioVacante inicial={{ reclutador_id: s.id, estado: "Nuevo León" }} areas={op.areas} reclutadores={op.reclutadores}
        esAdmin={s.perfil.rol === "admin"} publicada={false} requiereAprobacion={op.requiereAprobacion} />
    </>
  );
}
