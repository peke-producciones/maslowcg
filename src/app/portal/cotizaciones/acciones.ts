"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requerirStaff } from "@/lib/sesion";

export async function actualizarContacto(fd: FormData) {
  const s = await requerirStaff();
  const id = String(fd.get("id") ?? "");
  if (!z.uuid().safeParse(id).success) return;
  const cambios: { atendido?: boolean; atendido_por?: string | null; notas?: string | null } = {};
  if (fd.has("atendido")) {
    cambios.atendido = fd.get("atendido") === "1";
    cambios.atendido_por = cambios.atendido ? s.id : null;
  }
  if (fd.has("notas")) cambios.notas = String(fd.get("notas")).trim().slice(0, 4000) || null;
  await s.sb.from("contactos").update(cambios).eq("id", id);
  revalidatePath("/portal", "layout");
}
