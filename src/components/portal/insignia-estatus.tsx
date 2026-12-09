import { Insignia } from "@/components/ui/insignia";
import { etiquetaEstatus, etiquetaEtapa } from "@/lib/formato";
import type { Database } from "@/lib/database.types";

type Estatus = Database["public"]["Enums"]["estatus_vacante"];
type Etapa = Database["public"]["Enums"]["etapa_postulacion"];

const tonosEstatus: Record<Estatus, React.ComponentProps<typeof Insignia>["tono"]> = {
  borrador: "contorno", en_aprobacion: "plata", publicada: "exito", pausada: "gris", cerrada: "navy", archivada: "gris",
};
const tonosEtapa: Record<Etapa, React.ComponentProps<typeof Insignia>["tono"]> = {
  recibida: "plata", en_revision: "cian", entrevista: "azul", finalista: "navy", contratado: "exito", descartado: "gris",
};

export const InsigniaEstatus = ({ estatus }: { estatus: Estatus }) => <Insignia tono={tonosEstatus[estatus]}>{etiquetaEstatus[estatus]}</Insignia>;
export const InsigniaEtapaPortal = ({ etapa }: { etapa: Etapa }) => <Insignia tono={tonosEtapa[etapa]}>{etiquetaEtapa[etapa]}</Insignia>;
