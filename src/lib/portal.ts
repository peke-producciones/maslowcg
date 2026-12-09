import "server-only";
import { revalidatePath, updateTag } from "next/cache";

/** Tras cambiar una vacante: refresca listados, detalle, inicio y sitemap del sitio público. */
export function refrescarVacantesPublicas(slug?: string | null) {
  updateTag("vacantes");
  if (slug) updateTag(`vacante:${slug}`);
  revalidatePath("/");
  revalidatePath("/vacantes");
  if (slug) revalidatePath(`/vacantes/${slug}`);
  revalidatePath("/sitemap.xml");
}

/** Sustituye {{variables}} de las plantillas de correo. */
export function llenarPlantilla(texto: string, datos: Record<string, string>) {
  return texto.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k: string) => datos[k] ?? m);
}

/** ¿El texto público menciona el nombre de la empresa cliente? (nunca debe publicarse). */
export function mencionaCliente(cliente: string | null | undefined, ...textos: (string | null | undefined)[]) {
  const limpio = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (!cliente || cliente.trim().length < 3) return false;
  const c = limpio(cliente.trim());
  return textos.some((t) => t && limpio(t).includes(c));
}
