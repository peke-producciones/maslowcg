import type { Database } from "@/lib/database.types";

type Tipo = Database["public"]["Enums"]["tipo_vacante"];
type Modalidad = Database["public"]["Enums"]["modalidad"];
export type Etapa = Database["public"]["Enums"]["etapa_postulacion"];
export type Estatus = Database["public"]["Enums"]["estatus_vacante"];

export const etiquetaTipo: Record<Tipo, string> = {
  practicas: "Prácticas",
  servicio_social: "Servicio social",
  empleo: "Empleo",
};

export const etiquetaModalidad: Record<Modalidad, string> = {
  presencial: "Presencial",
  hibrido: "Híbrido",
  remoto: "Remoto",
};

/** Etapas tal como las ve el equipo de Maslow. */
export const etiquetaEtapa: Record<Etapa, string> = {
  recibida: "Recibida",
  en_revision: "En revisión",
  entrevista: "Entrevista",
  finalista: "Finalista",
  contratado: "Contratado",
  descartado: "Descartado",
};

/** Etapas tal como las ve el candidato (no se le muestra "descartado"). */
export const etiquetaEtapaCandidato: Record<Etapa, string> = {
  recibida: "Recibida",
  en_revision: "En revisión",
  entrevista: "Entrevista",
  finalista: "Finalista",
  contratado: "Cerrada · Seleccionado(a)",
  descartado: "Cerrada",
};

export const etiquetaEstatus: Record<Estatus, string> = {
  borrador: "Borrador",
  en_aprobacion: "En aprobación",
  publicada: "Publicada",
  pausada: "Pausada",
  cerrada: "Cerrada",
  archivada: "Archivada",
};

export const ordenEtapas: Etapa[] = ["recibida", "en_revision", "entrevista", "finalista", "contratado", "descartado"];

const pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

export function formatearPesos(n: number) {
  return pesos.format(n);
}

export function formatearApoyo(v: { apoyo_min: number | null; apoyo_max: number | null; apoyo_a_convenir: boolean; tipo?: Tipo }) {
  const sufijo = v.tipo === "empleo" ? " mensuales" : " al mes";
  if (v.apoyo_a_convenir || (!v.apoyo_min && !v.apoyo_max)) return "A convenir";
  if (v.apoyo_min && v.apoyo_max && v.apoyo_min !== v.apoyo_max) {
    return `${formatearPesos(v.apoyo_min)} – ${formatearPesos(v.apoyo_max)}${sufijo}`;
  }
  return `${formatearPesos((v.apoyo_max ?? v.apoyo_min)!)}${sufijo}`;
}

const relativo = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });

export function haceCuanto(fecha: string | Date, ahora: Date = new Date()) {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  const dias = Math.round((d.getTime() - ahora.getTime()) / 86400000);
  if (dias > -1) return "hoy";
  if (dias > -30) return relativo.format(dias, "day");
  const meses = Math.round(dias / 30);
  if (meses > -12) return relativo.format(meses, "month");
  return relativo.format(Math.round(dias / 365), "year");
}

const fechaLarga = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Monterrey" });
const fechaCorta = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Monterrey" });
const fechaHora = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Monterrey" });

export const formatearFecha = (f: string | Date) => fechaLarga.format(new Date(f));
export const formatearFechaCorta = (f: string | Date) => fechaCorta.format(new Date(f));
export const formatearFechaHora = (f: string | Date) => fechaHora.format(new Date(f));

/** Teléfono de 10 dígitos → enlace de WhatsApp con lada de México. */
export function enlaceWhatsApp(telefono: string, mensaje?: string) {
  const digitos = telefono.replace(/\D/g, "");
  const numero = digitos.length === 10 ? `52${digitos}` : digitos;
  return `https://wa.me/${numero}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ""}`;
}

/** 8137059585 → 813 705 9585 */
export function formatearTelefono(telefono: string) {
  const d = telefono.replace(/\D/g, "");
  if (d.length === 10) return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
  return telefono;
}

/** Convierte texto con viñetas "- " en lista. */
export function lineas(texto: string | null | undefined) {
  return (texto ?? "")
    .split("\n")
    .map((l) => l.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}

/** Fecha ISO de hace `dias` días (para filtros en consultas del servidor). */
export function haceDias(dias: number) {
  return new Date(Date.now() - dias * 86400000).toISOString();
}
