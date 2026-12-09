"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { EstadoFormulario } from "@/lib/formularios";
import { requerirStaff } from "@/lib/sesion";

const esquema = z.object({
  id: z.string().optional().transform((v) => (v && z.uuid().safeParse(v).success ? v : null)),
  nombre: z.string().trim().min(3, "Escriba un nombre").max(80),
  asunto: z.string().trim().min(3, "Escriba el asunto").max(160),
  cuerpo: z.string().trim().min(10, "Escriba el mensaje").max(6000),
  etapa: z.string().optional().transform((v) => (["recibida", "en_revision", "entrevista", "finalista", "contratado", "descartado"].includes(v ?? "") ? (v as "recibida") : null)),
  activa: z.string().optional().transform((v) => v === "on"),
});

export async function guardarPlantilla(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirStaff();
  const r = esquema.safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { id, ...d } = r.data;
  const { error } = id ? await s.sb.from("plantillas_correo").update(d).eq("id", id) : await s.sb.from("plantillas_correo").insert({ ...d, creada_por: s.id });
  if (error) return { mensaje: "No se pudo guardar la plantilla." };
  revalidatePath("/portal/plantillas");
  return { ok: true, mensaje: "Plantilla guardada." };
}

export async function eliminarPlantilla(fd: FormData) {
  const s = await requerirStaff();
  const id = String(fd.get("id") ?? "");
  if (z.uuid().safeParse(id).success) await s.sb.from("plantillas_correo").delete().eq("id", id);
  revalidatePath("/portal/plantillas");
}
