import { Insignia } from "@/components/ui/insignia";
import { etiquetaEtapaCandidato } from "@/lib/formato";
import type { Database } from "@/lib/database.types";

type Etapa = Database["public"]["Enums"]["etapa_postulacion"];
const tonos: Record<Etapa, React.ComponentProps<typeof Insignia>["tono"]> = {
  recibida: "gris", en_revision: "cian", entrevista: "azul", finalista: "navy", contratado: "navy", descartado: "contorno",
};

export function InsigniaEtapa({ etapa }: { etapa: Etapa }) {
  return <Insignia tono={tonos[etapa]}>{etiquetaEtapaCandidato[etapa]}</Insignia>;
}
