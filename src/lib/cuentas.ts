import "server-only";
import { crearClienteAdmin } from "@/lib/supabase/admin";

/** Elimina por completo la cuenta de un candidato: archivos (CV y foto) y usuario (en cascada, sus datos). */
export async function borrarCuentaCandidato(id: string) {
  const admin = crearClienteAdmin();
  for (const bucket of ["cvs", "fotos"]) {
    const { data } = await admin.storage.from(bucket).list(id, { limit: 1000 });
    if (data?.length) await admin.storage.from(bucket).remove(data.map((f) => `${id}/${f.name}`));
  }
  const { error } = await admin.auth.admin.deleteUser(id);
  return { ok: !error, error: error?.message };
}
