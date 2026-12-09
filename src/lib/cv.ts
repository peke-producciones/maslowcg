import "server-only";
import { limitar } from "@/lib/seguridad";
import { obtenerSesion } from "@/lib/sesion";

export const MAX_CV = 5 * 1024 * 1024;

/**
 * El navegador sube el PDF directo a Supabase Storage (carpeta del usuario; el bucket limita
 * a 5 MB y application/pdf). Aquí se valida de verdad y se registra en el perfil:
 * ruta propia, tamaño y contenido PDF. Si no pasa, el archivo se borra.
 * Reutilizada por la postulación.
 */
export async function registrarCvSubido(rutaV: FormDataEntryValue | null, nombreV: FormDataEntryValue | null): Promise<{ ruta?: string; error?: string }> {
  const s = await obtenerSesion();
  if (!s || s.perfil.rol !== "candidato") return { error: "Inicie sesión como candidato." };
  const ruta = typeof rutaV === "string" ? rutaV : "";
  if (!ruta) return { error: "Seleccione su CV en formato PDF." };
  if (!new RegExp(`^${s.id}/cv-\\d{10,16}\\.pdf$`).test(ruta)) return { error: "Archivo no válido. Selecciónelo de nuevo." };
  if (!(await limitar(`cv:${s.id}`, 10, 3600))) return { error: "Ha subido muchos archivos en poco tiempo. Intente más tarde." };

  const almacen = s.sb.storage.from("cvs");
  const { data: archivo, error } = await almacen.download(ruta);
  if (error || !archivo) return { error: "No encontramos su archivo. Selecciónelo de nuevo." };
  const cabecera = new Uint8Array(await archivo.slice(0, 5).arrayBuffer());
  const esPdf = cabecera[0] === 0x25 && cabecera[1] === 0x50 && cabecera[2] === 0x44 && cabecera[3] === 0x46 && cabecera[4] === 0x2d; // %PDF-
  if (archivo.size > MAX_CV || !esPdf) {
    await almacen.remove([ruta]);
    return { error: archivo.size > MAX_CV
      ? "El archivo pesa más de 5 MB. Reduzca su tamaño (por ejemplo, exportando de nuevo a PDF)."
      : "El archivo no es un PDF válido. Guarde su CV como PDF e intente de nuevo." };
  }

  const nombre = (typeof nombreV === "string" ? nombreV : "").replace(/[^\p{L}\p{N} ._()-]/gu, "").slice(0, 120) || "CV.pdf";
  const { data: anterior } = await s.sb.from("candidatos").select("cv_path").eq("id", s.id).single();
  const ahora = new Date().toISOString();
  await s.sb.from("candidatos").update({ cv_path: ruta, cv_nombre: nombre, cv_actualizado_at: ahora, ultima_actividad_at: ahora }).eq("id", s.id);

  // Se borra la versión anterior solo si ninguna postulación la usa (las postulaciones conservan el CV con que se enviaron).
  if (anterior?.cv_path && anterior.cv_path !== ruta) {
    const { count } = await s.sb.from("postulaciones").select("id", { count: "exact", head: true }).eq("cv_path", anterior.cv_path);
    if (!count) await almacen.remove([anterior.cv_path]);
  }
  return { ruta };
}
