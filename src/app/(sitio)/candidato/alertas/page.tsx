import type { Metadata } from "next";
import { BellRing } from "lucide-react";
import { cambiarAlerta } from "../acciones";
import { FormularioAlerta } from "@/components/candidato/formulario-alerta";
import { TarjetaPanel } from "@/components/candidato/tarjeta-panel";
import { Insignia } from "@/components/ui/insignia";
import { opcionesFiltros } from "@/lib/datos/vacantes";
import { etiquetaModalidad, etiquetaTipo } from "@/lib/formato";
import { requerirCandidato } from "@/lib/sesion";

export const metadata: Metadata = { title: "Alertas de vacantes" };

export default async function Alertas() {
  const s = await requerirCandidato("/candidato/alertas");
  const [{ data: alertas }, opciones] = await Promise.all([
    s.sb.from("alertas").select("*").eq("candidato_id", s.id).order("created_at"),
    opcionesFiltros(),
  ]);
  const nombreArea = new Map(opciones.areas.map((a) => [a.id, a.nombre]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl">Alertas de vacantes</h1>
        <p className="mt-1 text-gris-600">Le enviaremos por correo las vacantes nuevas que coincidan con sus criterios. Puede pausarlas o eliminarlas cuando quiera.</p>
      </div>
      {alertas && alertas.length > 0 && (
        <ul className="space-y-3">
          {alertas.map((a) => {
            const criterios = [
              a.texto && `“${a.texto}”`, ...a.tipos.map((t) => etiquetaTipo[t]), ...a.modalidades.map((m) => etiquetaModalidad[m]),
              ...a.areas.map((id) => nombreArea.get(id)).filter(Boolean), ...a.ciudades,
            ].filter(Boolean) as string[];
            return (
              <li key={a.id}>
                <TarjetaPanel>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <BellRing aria-hidden className="mt-0.5 size-5 text-azul" />
                      <div>
                        <p className="font-semibold text-navy">{criterios.length ? criterios.join(" · ") : "Todas las vacantes"}</p>
                        <p className="text-sm text-gris-500">Frecuencia {a.frecuencia}</p>
                      </div>
                    </div>
                    <Insignia tono={a.activa ? "exito" : "gris"}>{a.activa ? "Activa" : "Pausada"}</Insignia>
                  </div>
                  <form action={cambiarAlerta} className="mt-4 flex gap-4 text-sm">
                    <input type="hidden" name="id" value={a.id} />
                    <button name="accion" value={a.activa ? "pausar" : "activar"} className="font-semibold text-navy underline underline-offset-2">{a.activa ? "Pausar" : "Reactivar"}</button>
                    <button name="accion" value="eliminar" className="font-semibold text-gris-600 underline underline-offset-2 hover:text-error">Eliminar</button>
                  </form>
                </TarjetaPanel>
              </li>
            );
          })}
        </ul>
      )}
      {(alertas?.length ?? 0) < 5 && (
        <TarjetaPanel titulo="Nueva alerta">
          <FormularioAlerta areas={opciones.areas} ciudades={opciones.ciudades} />
        </TarjetaPanel>
      )}
    </div>
  );
}
