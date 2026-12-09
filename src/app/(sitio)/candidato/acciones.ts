"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { nivelesEstudio } from "@/content/catalogos";
import { erroresDe, telefonoOpcional, texto, textoOpcional, type EstadoFormulario } from "@/lib/formularios";
import { obtenerSesion } from "@/lib/sesion";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import { guardarArchivoCv } from "@/lib/cv";

const TIPOS = ["practicas", "servicio_social", "empleo"] as const;
const MODALIDADES = ["presencial", "hibrido", "remoto"] as const;

async function candidato() {
  const s = await obtenerSesion();
  if (!s || s.perfil.rol !== "candidato") redirect("/cuenta/ingresar?siguiente=/candidato");
  return s;
}

const lista = <T extends string>(fd: FormData, k: string, permitidos: readonly T[]) =>
  fd.getAll(k).map(String).filter((v): v is T => (permitidos as readonly string[]).includes(v));

export async function guardarPerfil(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await candidato();
  const r = z.object({
    nombre: texto(80, "Escriba su nombre"),
    apellidos: texto(120, "Escriba sus apellidos"),
    telefono: telefonoOpcional,
    whatsapp: telefonoOpcional,
    fecha_nacimiento: z.string().optional().transform((v) => v || null)
      .refine((v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(v) < new Date() && new Date(v) > new Date("1940-01-01")), "Fecha no válida"),
    nivel_estudios: z.string().optional().transform((v) => (nivelesEstudio.some((n) => n.valor === v) ? v! : null)),
    carrera: textoOpcional(120),
    universidad: textoOpcional(160),
    semestre: z.string().optional().transform((v) => (v ? Number(v) : null)).refine((v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 14), "Semestre entre 1 y 14"),
    ciudad: textoOpcional(80),
    estado: textoOpcional(60),
    linkedin_url: z.string().trim().max(200).optional().transform((v) => v || null)
      .refine((v) => !v || /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(v), "Pegue el enlace completo de su perfil (https://www.linkedin.com/in/…)"),
    presentacion: textoOpcional(1200),
    habilidades: z.string().optional().transform((v) => [...new Set((v ?? "").split(/[,;\n]/).map((x) => x.trim()).filter(Boolean))].slice(0, 20).map((x) => x.slice(0, 40))),
  }).safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: erroresDe(r.error), mensaje: "Revise los campos marcados." };
  const d = r.data;

  const idiomas = [0, 1, 2].map((i) => ({ idioma: String(fd.get(`idioma_${i}`) ?? "").trim().slice(0, 40), nivel: String(fd.get(`nivel_${i}`) ?? "").trim() }))
    .filter((x) => x.idioma && x.nivel);

  const [a, b] = await Promise.all([
    s.sb.from("perfiles").update({ nombre: d.nombre, apellidos: d.apellidos, telefono: d.telefono, whatsapp: d.whatsapp }).eq("id", s.id),
    s.sb.from("candidatos").update({
      fecha_nacimiento: d.fecha_nacimiento, nivel_estudios: d.nivel_estudios, carrera: d.carrera, universidad: d.universidad,
      semestre: d.semestre, ciudad: d.ciudad, estado: d.estado, linkedin_url: d.linkedin_url, presentacion: d.presentacion,
      habilidades: d.habilidades, idiomas, busca: lista(fd, "busca", TIPOS), modalidades: lista(fd, "modalidades", MODALIDADES),
      ultima_actividad_at: new Date().toISOString(),
    }).eq("id", s.id),
  ]);
  if (a.error || b.error) {
    console.error("[perfil]", a.error ?? b.error);
    return { mensaje: "No pudimos guardar su perfil. Intente de nuevo." };
  }
  revalidatePath("/candidato", "layout");
  return { ok: true, mensaje: "Perfil guardado." };
}

export async function subirCv(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const r = await guardarArchivoCv(fd.get("cv"));
  if (r.error) return { errores: { cv: r.error } };
  revalidatePath("/candidato", "layout");
  return { ok: true, mensaje: "CV actualizado." };
}

/** Guardar / quitar una vacante de favoritos. */
export async function alternarFavorito(vacanteId: string): Promise<{ guardada: boolean } | { ingresar: true }> {
  const s = await obtenerSesion();
  if (!s || s.perfil.rol !== "candidato") return { ingresar: true };
  if (!z.uuid().safeParse(vacanteId).success) return { guardada: false };
  const { data } = await s.sb.from("favoritos").select("vacante_id").eq("candidato_id", s.id).eq("vacante_id", vacanteId).maybeSingle();
  if (data) {
    await s.sb.from("favoritos").delete().eq("candidato_id", s.id).eq("vacante_id", vacanteId);
    revalidatePath("/candidato/favoritos");
    return { guardada: false };
  }
  await s.sb.from("favoritos").insert({ candidato_id: s.id, vacante_id: vacanteId });
  revalidatePath("/candidato/favoritos");
  return { guardada: true };
}

export async function estadoFavorito(vacanteId: string) {
  const s = await obtenerSesion();
  if (!s || s.perfil.rol !== "candidato") return { sesion: false, guardada: false, postulada: false };
  const [{ data: f }, { data: p }] = await Promise.all([
    s.sb.from("favoritos").select("vacante_id").eq("candidato_id", s.id).eq("vacante_id", vacanteId).maybeSingle(),
    s.sb.from("postulaciones").select("id").eq("candidato_id", s.id).eq("vacante_id", vacanteId).maybeSingle(),
  ]);
  return { sesion: true, guardada: Boolean(f), postulada: Boolean(p) };
}

export async function retirarPostulacion(fd: FormData) {
  const s = await candidato();
  const id = String(fd.get("id") ?? "");
  if (!z.uuid().safeParse(id).success) return;
  await s.sb.from("postulaciones").delete().eq("id", id).eq("candidato_id", s.id).eq("etapa", "recibida");
  revalidatePath("/candidato", "layout");
}

export async function guardarAlerta(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await candidato();
  const r = z.object({
    id: z.string().optional().transform((v) => (v && z.uuid().safeParse(v).success ? v : null)),
    nombre: z.string().trim().max(60).optional().transform((v) => v || "Mi alerta"),
    texto: textoOpcional(80),
    frecuencia: z.enum(["diaria", "semanal"]).catch("semanal"),
  }).safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: erroresDe(r.error) };
  const areas = fd.getAll("areas").map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 14);
  const ciudades = fd.getAll("ciudades").map((c) => String(c).trim().slice(0, 60)).filter(Boolean).slice(0, 10);
  const fila = {
    candidato_id: s.id, nombre: r.data.nombre, texto: r.data.texto, frecuencia: r.data.frecuencia, areas, ciudades,
    tipos: lista(fd, "tipos", TIPOS), modalidades: lista(fd, "modalidades", MODALIDADES), activa: true,
  };
  if (!r.data.id) {
    const { count } = await s.sb.from("alertas").select("id", { count: "exact", head: true }).eq("candidato_id", s.id);
    if ((count ?? 0) >= 5) return { mensaje: "Puede tener hasta 5 alertas. Elimine una para crear otra." };
  }
  const { error } = r.data.id
    ? await s.sb.from("alertas").update(fila).eq("id", r.data.id).eq("candidato_id", s.id)
    : await s.sb.from("alertas").insert(fila);
  if (error) return { mensaje: "No pudimos guardar la alerta." };
  revalidatePath("/candidato/alertas");
  return { ok: true, mensaje: "Alerta guardada. Le avisaremos por correo cuando haya vacantes nuevas que coincidan." };
}

export async function cambiarAlerta(fd: FormData) {
  const s = await candidato();
  const id = String(fd.get("id") ?? "");
  if (!z.uuid().safeParse(id).success) return;
  const accion = fd.get("accion");
  if (accion === "eliminar") await s.sb.from("alertas").delete().eq("id", id).eq("candidato_id", s.id);
  else await s.sb.from("alertas").update({ activa: accion === "activar" }).eq("id", id).eq("candidato_id", s.id);
  revalidatePath("/candidato/alertas");
}

/** Derecho de cancelación: borra CV, fotos, postulaciones y la cuenta. */
export async function eliminarCuenta(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await candidato();
  if (String(fd.get("confirmacion") ?? "").trim().toUpperCase() !== "ELIMINAR") {
    return { errores: { confirmacion: "Escriba ELIMINAR para confirmar." } };
  }
  const admin = crearClienteAdmin();
  for (const bucket of ["cvs", "fotos"]) {
    const { data } = await admin.storage.from(bucket).list(s.id, { limit: 1000 });
    if (data?.length) await admin.storage.from(bucket).remove(data.map((f) => `${s.id}/${f.name}`));
  }
  const { error } = await admin.auth.admin.deleteUser(s.id);
  if (error) {
    console.error("[eliminar-cuenta]", error.message);
    return { mensaje: "No pudimos eliminar su cuenta. Escríbanos a privacidad@maslowcg.com y lo haremos por usted." };
  }
  await s.sb.auth.signOut({ scope: "local" });
  redirect("/cuenta/eliminada");
}
