"use server";

import { z } from "zod";
import { contactoReclutamiento } from "@/config/equipo";
import { enviarCorreo, escaparHtml, plantillaCorreo, textoAHtml } from "@/lib/correo";
import { registrarCvSubido } from "@/lib/cv";
import { env } from "@/lib/env";
import { telefonoOpcional, valoresDe, type EstadoFormulario } from "@/lib/formularios";
import { formatearTelefono } from "@/lib/formato";
import { limitar } from "@/lib/seguridad";
import { obtenerSesion } from "@/lib/sesion";
import { utmDeCookie } from "@/lib/utm-servidor";

export async function postular(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await obtenerSesion();
  if (!s || s.perfil.rol !== "candidato") return { mensaje: "Inicie sesión con su cuenta de candidato para postularse." };
  const valores = valoresDe(fd, ["mensaje", "telefono", "consentimiento"]);

  const r = z.object({
    vacante_id: z.uuid(),
    mensaje: z.string().trim().max(1000, "Máximo 1,000 caracteres").optional().transform((v) => v || null),
    telefono: telefonoOpcional,
    consentimiento: z.literal("on", { error: "Necesitamos su autorización para compartir su perfil con la empresa." }),
  }).safeParse(Object.fromEntries(fd));
  if (!r.success) {
    const errores: Record<string, string> = {};
    for (const i of r.error.issues) errores[String(i.path[0])] ??= i.message;
    return { errores, mensaje: "Revise los campos marcados.", valores };
  }
  const d = r.data;
  if (!(await limitar(`postular:${s.id}`, 20, 3600))) return { mensaje: "Ha enviado muchas postulaciones en poco tiempo. Intente más tarde.", valores };

  const { data: v } = await s.sb.from("vacantes_publicas")
    .select("id, slug, titulo, ciudad, reclutador_nombre, reclutador_correo, reclutador_whatsapp").eq("id", d.vacante_id).maybeSingle();
  if (!v) return { mensaje: "Esta vacante ya no está disponible.", valores };

  // Teléfono (obligatorio para que el reclutador pueda contactarle).
  if (d.telefono) await s.sb.from("perfiles").update({ telefono: d.telefono }).eq("id", s.id);
  else if (!s.perfil.telefono && !s.perfil.whatsapp) return { errores: { telefono: "Escriba un teléfono de 10 dígitos para que podamos contactarle." }, valores };

  // CV: el nuevo archivo (si lo eligió) o el guardado en su perfil.
  const subido = fd.get("cv_subido");
  let cvPath: string | null = null;
  if (typeof subido === "string" && subido) {
    const cv = await registrarCvSubido(subido, fd.get("cv_nombre"));
    if (cv.error) return { errores: { cv: cv.error }, valores };
    cvPath = cv.ruta!;
  } else {
    const { data: c } = await s.sb.from("candidatos").select("cv_path").eq("id", s.id).single();
    cvPath = c?.cv_path ?? null;
  }
  if (!cvPath) return { errores: { cv: "Adjunte su CV en PDF para postularse." }, valores };

  const utm = await utmDeCookie();
  const ahora = new Date().toISOString();
  const { data: post, error } = await s.sb.from("postulaciones").insert({
    vacante_id: v.id!, candidato_id: s.id, mensaje: d.mensaje, cv_path: cvPath, consentimiento_at: ahora,
    fuente: utm.fuente, utm_source: utm.utm_source, utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign,
  }).select("id").single();
  if (error) {
    if (error.code === "23505") return { ok: true, mensaje: "Ya se había postulado a esta vacante." };
    console.error("[postular]", error.code, error.message);
    return { mensaje: "No pudimos enviar su postulación. Intente de nuevo.", valores };
  }
  await s.sb.from("candidatos").update({ ultima_actividad_at: ahora }).eq("id", s.id);

  const reclutador = {
    nombre: v.reclutador_nombre ?? contactoReclutamiento.nombre,
    correo: v.reclutador_correo ?? contactoReclutamiento.correo,
    whatsapp: v.reclutador_whatsapp ?? contactoReclutamiento.whatsapp,
  };
  const nombre = `${s.perfil.nombre} ${s.perfil.apellidos}`.trim();
  await Promise.all([
    enviarCorreo({
      para: s.correo,
      asunto: `Recibimos su postulación: ${v.titulo}`,
      html: plantillaCorreo({
        titulo: `¡Gracias, ${s.perfil.nombre}!`,
        cuerpoHtml: textoAHtml(`Recibimos su postulación a la vacante "${v.titulo}" (${v.ciudad}). Nuestro equipo revisará su perfil y le contactará si avanza en el proceso.\n\nPuede consultar el estado de su postulación en cualquier momento desde su cuenta.\n\nSi tiene dudas, escriba a ${reclutador.nombre} por WhatsApp al ${formatearTelefono(reclutador.whatsapp)}.`),
        boton: { texto: "Ver mis postulaciones", url: `${env.siteUrl}/candidato/postulaciones` },
      }),
      tipo: "confirmacion_postulacion",
      postulacionId: post.id,
      responderA: reclutador.correo,
    }),
    enviarCorreo({
      para: reclutador.correo,
      asunto: `Nueva postulación: ${v.titulo} · ${nombre}`,
      html: plantillaCorreo({
        titulo: "Nueva postulación",
        cuerpoHtml: `<p style="margin:0 0 14px"><strong>${escaparHtml(nombre)}</strong> se postuló a <strong>${escaparHtml(v.titulo!)}</strong>.</p><p style="margin:0 0 14px">Origen: ${escaparHtml(utm.fuente)}</p>${d.mensaje ? `<p style="margin:0 0 6px;color:#5f6979">Mensaje del candidato:</p>${textoAHtml(d.mensaje)}` : ""}`,
        boton: { texto: "Abrir en el portal", url: `${env.siteUrl}/portal/postulaciones/${post.id}` },
      }),
      tipo: "sistema",
      postulacionId: post.id,
    }),
  ]);

  // Sin revalidatePath: refrescaría esta página y ocultaría la confirmación (los paneles son dinámicos).
  return { ok: true, mensaje: "Su postulación se envió correctamente." };
}
