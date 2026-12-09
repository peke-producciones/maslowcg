import "server-only";
import { limitar } from "@/lib/seguridad";
import { obtenerSesion } from "@/lib/sesion";

export const MAX_CV = 5 * 1024 * 1024;

/** Valida y guarda el CV (PDF ≤ 5 MB). Devuelve la ruta nueva o un error. Reutilizada por la postulación. */
export async function guardarArchivoCv(archivo: FormDataEntryValue | null): Promise<{ ruta?: string; error?: string }> {
  const s = await obtenerSesion();
  if (!s || s.perfil.rol !== "candidato") return { error: "Inicie sesión como candidato." };
  if (!(archivo instanceof File) || archivo.size === 0) return { error: "Seleccione su CV en formato PDF." };
  if (archivo.size > MAX_CV) return { error: "El archivo pesa más de 5 MB. Reduzca su tamaño (por ejemplo, exportando de nuevo a PDF)." };
  const bytes = new Uint8Array(await archivo.arrayBuffer());
  const esPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d; // %PDF-
  if (!esPdf) return { error: "El archivo no es un PDF válido. Guarde su CV como PDF e intente de nuevo." };
  if (!(await limitar(`cv:${s.id}`, 10, 3600))) return { error: "Ha subido muchos archivos en poco tiempo. Intente más tarde." };

  const ruta = `${s.id}/cv-${Date.now()}.pdf`;
  const { error } = await s.sb.storage.from("cvs").upload(ruta, bytes, { contentType: "application/pdf", upsert: false });
  if (error) {
    console.error("[cv]", error.message);
    return { error: "No pudimos subir su CV. Intente de nuevo." };
  }
  const nombre = archivo.name.replace(/[^\p{L}\p{N} ._()-]/gu, "").slice(0, 120) || "CV.pdf";
  const { data: anterior } = await s.sb.from("candidatos").select("cv_path").eq("id", s.id).single();
  await s.sb.from("candidatos").update({ cv_path: ruta, cv_nombre: nombre, cv_actualizado_at: new Date().toISOString(), ultima_actividad_at: new Date().toISOString() }).eq("id", s.id);

  // Se borra la versión anterior solo si ninguna postulación la usa (las postulaciones conservan el CV con que se enviaron).
  if (anterior?.cv_path) {
    const { count } = await s.sb.from("postulaciones").select("id", { count: "exact", head: true }).eq("cv_path", anterior.cv_path);
    if (!count) await s.sb.storage.from("cvs").remove([anterior.cv_path]);
  }
  return { ruta };
}

