import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

export type Rol = Database["public"]["Enums"]["rol_usuario"];
export type Perfil = Database["public"]["Tables"]["perfiles"]["Row"];

/** Usuario y perfil de la sesión actual (una consulta por petición). */
export const obtenerSesion = cache(async () => {
  const sb = await crearClienteServidor();
  const { data } = await sb.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const { data: perfil } = await sb.from("perfiles").select("*").eq("id", id).maybeSingle();
  if (!perfil || !perfil.activo) return null;
  return { id, correo: (data.claims.email as string | undefined) ?? perfil.correo, perfil, sb };
});

export const esStaff = (rol?: Rol | null) => rol === "admin" || rol === "reclutador";

/** Ruta interna segura para redirigir después de iniciar sesión. */
export function rutaSegura(siguiente: unknown, porDefecto = "/cuenta") {
  if (typeof siguiente !== "string" || !siguiente.startsWith("/") || siguiente.startsWith("//") || siguiente.includes("\\")) return porDefecto;
  return siguiente;
}

export async function requerirSesion(siguiente: string) {
  const s = await obtenerSesion();
  if (!s) redirect(`/cuenta/ingresar?siguiente=${encodeURIComponent(siguiente)}`);
  return s;
}

export async function requerirCandidato(siguiente = "/candidato") {
  const s = await requerirSesion(siguiente);
  if (s.perfil.rol !== "candidato") redirect("/portal");
  return s;
}

export async function requerirStaff(siguiente = "/portal") {
  const s = await requerirSesion(siguiente);
  if (!esStaff(s.perfil.rol)) redirect("/candidato");
  return s;
}

export async function requerirAdmin(siguiente = "/portal") {
  const s = await requerirStaff(siguiente);
  if (s.perfil.rol !== "admin") redirect("/portal?aviso=solo-admin");
  return s;
}
