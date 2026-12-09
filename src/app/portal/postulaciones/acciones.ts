"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { contactoReclutamiento } from "@/config/equipo";
import { enviarCorreo, plantillaCorreo, textoAHtml } from "@/lib/correo";
import { env } from "@/lib/env";
import { formatearTelefono } from "@/lib/formato";
import type { EstadoFormulario } from "@/lib/formularios";
import { llenarPlantilla } from "@/lib/portal";
import { requerirStaff } from "@/lib/sesion";

const ETAPAS = ["recibida", "en_revision", "entrevista", "finalista", "contratado", "descartado"] as const;
const uuid = (v: FormDataEntryValue | null) => { const s = String(v ?? ""); return z.uuid().safeParse(s).success ? s : null; };

function refrescar(postulacionId: string, vacanteId?: string | null) {
  revalidatePath(`/portal/postulaciones/${postulacionId}`);
  if (vacanteId) revalidatePath(`/portal/vacantes/${vacanteId}`);
}

export async function cambiarEtapa(fd: FormData) {
  const s = await requerirStaff();
  const id = uuid(fd.get("id"));
  const etapa = z.enum(ETAPAS).safeParse(fd.get("etapa"));
  if (!id || !etapa.success) return;
  const { data } = await s.sb.from("postulaciones").update({ etapa: etapa.data }).eq("id", id).select("vacante_id").maybeSingle();
  refrescar(id, data?.vacante_id);
}

export async function agregarNota(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirStaff();
  const id = uuid(fd.get("id"));
  const texto = String(fd.get("texto") ?? "").trim();
  if (!id) return {};
  if (!texto) return { errores: { texto: "Escriba la nota" } };
  if (texto.length > 4000) return { errores: { texto: "Máximo 4,000 caracteres" } };
  const { error } = await s.sb.from("notas_postulacion").insert({ postulacion_id: id, texto, autor_id: s.id });
  if (error) return { mensaje: "No se pudo guardar la nota." };
  refrescar(id);
  return { ok: true };
}

export async function etiqueta(fd: FormData) {
  const s = await requerirStaff();
  const id = uuid(fd.get("id"));
  const texto = String(fd.get("etiqueta") ?? "").trim().toLowerCase().slice(0, 40);
  if (!id || !texto) return;
  if (fd.get("accion") === "quitar") await s.sb.from("etiquetas_postulacion").delete().eq("postulacion_id", id).eq("etiqueta", texto);
  else await s.sb.from("etiquetas_postulacion").upsert({ postulacion_id: id, etiqueta: texto, autor_id: s.id });
  refrescar(id);
}

/** Envía al candidato un correo a partir de una plantilla (editable antes de enviar). */
export async function enviarCorreoCandidato(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirStaff();
  const id = uuid(fd.get("id"));
  const r = z.object({
    asunto: z.string().trim().min(3, "Escriba el asunto").max(160),
    cuerpo: z.string().trim().min(10, "Escriba el mensaje").max(6000),
  }).safeParse(Object.fromEntries(fd));
  if (!id) return { mensaje: "Postulación no válida." };
  if (!r.success) return { errores: Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { data: p } = await s.sb.from("postulaciones")
    .select("id, vacante_id, candidato_id, vacantes(titulo, perfiles!vacantes_reclutador_id_fkey(nombre, apellidos, whatsapp, correo)), candidatos(perfiles(nombre, correo))")
    .eq("id", id).maybeSingle();
  const correo = p?.candidatos?.perfiles?.correo;
  if (!p || !correo) return { mensaje: "No encontramos el correo del candidato." };
  const rec = p.vacantes?.perfiles;
  const datos = {
    nombre: p.candidatos?.perfiles?.nombre ?? "",
    vacante: p.vacantes?.titulo ?? "",
    reclutador: rec ? `${rec.nombre} ${rec.apellidos}`.trim() : `${s.perfil.nombre} ${s.perfil.apellidos}`.trim(),
    whatsapp: formatearTelefono(rec?.whatsapp ?? s.perfil.whatsapp ?? contactoReclutamiento.whatsapp),
  };
  const asunto = llenarPlantilla(r.data.asunto, datos);
  const cuerpo = llenarPlantilla(r.data.cuerpo, datos);
  const plantillaId = uuid(fd.get("plantilla_id"));
  const res = await enviarCorreo({
    para: correo, asunto,
    html: plantillaCorreo({ titulo: asunto, cuerpoHtml: textoAHtml(cuerpo), boton: { texto: "Ver mi postulación", url: `${env.siteUrl}/candidato/postulaciones` } }),
    texto: cuerpo, tipo: "plantilla", plantillaId: plantillaId ?? undefined, postulacionId: id, enviadoPor: s.id,
    responderA: rec?.correo ?? s.perfil.correo,
  });
  refrescar(id);
  if (res.estado === "error") return { mensaje: `No se pudo enviar: ${res.error}` };
  return { ok: true, mensaje: res.estado === "simulado" ? "Correo registrado (modo de prueba: falta configurar Resend, no se envió)." : "Correo enviado." };
}
