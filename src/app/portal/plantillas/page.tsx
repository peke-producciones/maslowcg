import type { Metadata } from "next";
import { eliminarPlantilla } from "./acciones";
import { FormularioPlantilla } from "@/components/portal/formulario-plantilla";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { clasesBoton } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { etiquetaEtapa } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Plantillas de correo" };

export default async function Plantillas() {
  const s = await requerirStaff("/portal/plantillas");
  const { data } = await s.sb.from("plantillas_correo").select("*").order("nombre");
  return (
    <>
      <TituloPortal titulo="Plantillas de correo" descripcion="Mensajes reutilizables para escribir a los candidatos desde su postulación." />
      <div className="space-y-4">
        {data?.map((p) => (
          <details key={p.id} className="group rounded-2xl bg-white ring-1 ring-gris-200">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 p-5">
              <span className="font-bold text-navy">{p.nombre}</span>
              <span className="flex gap-2">{p.etapa && <Insignia tono="cian">{etiquetaEtapa[p.etapa]}</Insignia>}{!p.activa && <Insignia tono="gris">Inactiva</Insignia>}</span>
            </summary>
            <div className="border-t border-gris-200 p-5">
              <FormularioPlantilla p={p} />
              <form action={eliminarPlantilla} className="mt-3"><input type="hidden" name="id" value={p.id} /><button className={clasesBoton("fantasma", "sm", "text-error")}>Eliminar plantilla</button></form>
            </div>
          </details>
        ))}
      </div>
      <Panel titulo="Nueva plantilla" className="mt-6"><FormularioPlantilla /></Panel>
    </>
  );
}
