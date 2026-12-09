"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";
import { correo, type EstadoFormulario } from "@/lib/formularios";
import { requerirAdmin } from "@/lib/sesion";
import { crearClienteAdmin } from "@/lib/supabase/admin";

export async function invitarUsuario(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirAdmin();
  const r = z.object({
    nombre: z.string().trim().min(2, "Escriba el nombre").max(80),
    apellidos: z.string().trim().max(120).optional().transform((v) => v ?? ""),
    correo,
    rol: z.enum(["admin", "reclutador"]),
    puesto: z.string().trim().max(80).optional().transform((v) => v || null),
    whatsapp: z.string().trim().optional().transform((v) => (v ? v.replace(/\D/g, "").slice(-10) : null)),
  }).safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const d = r.data;
  const admin = crearClienteAdmin();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(d.correo, {
    data: { nombre: d.nombre, apellidos: d.apellidos },
    redirectTo: `${env.siteUrl}/auth/confirmar?next=/cuenta/nueva-contrasena`,
  });
  if (error) {
    if (error.code === "email_exists") return { mensaje: "Ya existe una cuenta con ese correo. Cambie su rol en la lista." };
    console.error("[invitar]", error.code, error.message);
    return { mensaje: "No se pudo enviar la invitación." };
  }
  await admin.from("perfiles").update({ rol: d.rol, puesto: d.puesto, whatsapp: d.whatsapp, nombre: d.nombre, apellidos: d.apellidos }).eq("id", data.user.id);
  await admin.from("candidatos").delete().eq("id", data.user.id);
  await admin.from("bitacora").insert({ actor_id: s.id, accion: "invitar", entidad: "perfiles", entidad_id: data.user.id, detalle: { correo: d.correo, rol: d.rol } });
  revalidatePath("/portal/usuarios");
  return { ok: true, mensaje: `Invitación enviada a ${d.correo}. Deberá abrir el enlace del correo y crear su contraseña.` };
}

export async function cambiarUsuario(fd: FormData) {
  const s = await requerirAdmin();
  const id = String(fd.get("id") ?? "");
  if (!z.uuid().safeParse(id).success || id === s.id) return; // nadie se quita permisos a sí mismo
  const accion = fd.get("accion");
  if (accion === "rol") {
    const rol = z.enum(["admin", "reclutador"]).safeParse(fd.get("rol"));
    if (!rol.success) return;
    // Con la sesión del administrador: la bitácora registra quién hizo el cambio.
    const { error } = await s.sb.rpc("admin_cambiar_usuario", { p_id: id, p_rol: rol.data });
    if (error) console.error("[usuarios]", error.message);
  } else if (accion === "desactivar" || accion === "activar") {
    const activo = accion === "activar";
    const { error } = await s.sb.rpc("admin_cambiar_usuario", { p_id: id, p_activo: activo });
    if (error) return console.error("[usuarios]", error.message);
    // Además se bloquea el inicio de sesión en Auth.
    await crearClienteAdmin().auth.admin.updateUserById(id, { ban_duration: activo ? "none" : "876000h" });
  }
  revalidatePath("/portal/usuarios");
}
