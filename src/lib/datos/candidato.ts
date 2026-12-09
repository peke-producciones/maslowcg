import type { Database } from "@/lib/database.types";

type Perfil = Database["public"]["Tables"]["perfiles"]["Row"];
type Candidato = Database["public"]["Tables"]["candidatos"]["Row"];

/** Qué tan completo está el perfil (para invitar a completarlo antes de postularse). */
export function completitud(p: Perfil, c: Candidato) {
  const reglas: [boolean, string][] = [
    [Boolean(p.nombre && p.apellidos), "Nombre completo"],
    [Boolean(p.telefono || p.whatsapp), "Teléfono o WhatsApp"],
    [Boolean(c.nivel_estudios), "Nivel de estudios"],
    [Boolean(c.carrera), "Carrera"],
    [Boolean(c.universidad), "Universidad"],
    [Boolean(c.ciudad), "Ciudad"],
    [c.busca.length > 0, "Qué tipo de oportunidad busca"],
    [Boolean(c.cv_path), "CV en PDF"],
  ];
  const hechas = reglas.filter(([ok]) => ok).length;
  return {
    porcentaje: Math.round((hechas / reglas.length) * 100),
    faltantes: reglas.filter(([ok]) => !ok).map(([, t]) => t),
    listoParaPostular: Boolean(c.cv_path && (p.telefono || p.whatsapp)),
  };
}

export type Idioma = { idioma: string; nivel: string };
export const leerIdiomas = (j: unknown): Idioma[] =>
  Array.isArray(j) ? j.filter((x): x is Idioma => typeof x?.idioma === "string" && typeof x?.nivel === "string") : [];
