"use server";

import { z } from "zod";
import { empresa, servicios } from "@/content/sitio";
import { enviarCorreo, escaparHtml, plantillaCorreo, textoAHtml } from "@/lib/correo";
import { correo, erroresDe, texto, textoOpcional, telefonoOpcional, valoresDe, type EstadoFormulario } from "@/lib/formularios";
import { ipCliente, limitar, verificarTurnstile } from "@/lib/seguridad";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import { utmDeCookie } from "@/lib/utm-servidor";

const esquema = z.object({
  nombre: texto(120, "Escriba su nombre"),
  empresa: textoOpcional(160),
  correo,
  telefono: telefonoOpcional,
  ciudad: textoOpcional(80),
  servicio: z.string().optional().transform((v) => (v && [...servicios.map((s) => s.slug), "otro"].includes(v) ? v : undefined)),
  mensaje: texto(3000, "Cuéntenos brevemente qué necesita"),
  consentimiento: z.literal("on", { error: "Necesitamos su autorización para responderle" }),
});

const CAMPOS = ["nombre", "empresa", "correo", "telefono", "ciudad", "servicio", "mensaje", "consentimiento"];

export async function enviarContacto(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const valores = valoresDe(fd, CAMPOS);
  // Trampa para bots: campo oculto que una persona no llena.
  if (fd.get("sitio_web")) return { ok: true, mensaje: "Gracias, recibimos su mensaje." };

  const ip = await ipCliente();
  if (!(await verificarTurnstile(fd.get("cf-turnstile-response"), ip))) {
    return { mensaje: "No pudimos verificar que es una persona. Recargue la página e intente de nuevo.", valores };
  }
  if (!(await limitar(`contacto:${ip}`, 5, 3600))) {
    return { mensaje: "Recibimos varios mensajes desde su conexión. Intente de nuevo en una hora o escríbanos por correo.", valores };
  }

  const r = esquema.safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: erroresDe(r.error), mensaje: "Revise los campos marcados.", valores };
  const d = r.data;
  const { fuente } = await utmDeCookie();

  const { error } = await crearClienteAdmin().from("contactos").insert({
    nombre: d.nombre, empresa: d.empresa, correo: d.correo, telefono: d.telefono, ciudad: d.ciudad,
    servicio: d.servicio ?? null, mensaje: d.mensaje, utm_source: fuente, consentimiento_at: new Date().toISOString(),
  });
  if (error) {
    console.error("[contacto]", error);
    return { mensaje: `No pudimos guardar su mensaje. Intente de nuevo o escríbanos a ${empresa.correo}.`, valores };
  }

  const servicioNombre = servicios.find((s) => s.slug === d.servicio)?.nombre ?? "Otro / no especificado";
  const filas: [string, string | null][] = [
    ["Nombre", d.nombre], ["Empresa", d.empresa], ["Correo", d.correo], ["Teléfono", d.telefono],
    ["Ciudad", d.ciudad], ["Servicio", servicioNombre], ["Origen", fuente],
  ];
  const tabla = filas.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5f6979">${k}</td><td style="padding:4px 0"><strong>${escaparHtml(v!)}</strong></td></tr>`).join("");
  await enviarCorreo({
    para: process.env.CORREO_AVISOS_INTERNOS ?? empresa.correo,
    asunto: `Nueva solicitud de cotización: ${d.empresa ?? d.nombre}`,
    html: plantillaCorreo({ titulo: "Nueva solicitud de cotización", cuerpoHtml: `<table role="presentation">${tabla}</table><hr style="border:0;border-top:1px solid #e5e7eb;margin:16px 0">${textoAHtml(d.mensaje)}` }),
    tipo: "contacto",
    responderA: d.correo,
  });
  await enviarCorreo({
    para: d.correo,
    asunto: "Recibimos su mensaje · Maslow Consulting Group",
    html: plantillaCorreo({
      titulo: `Gracias, ${d.nombre.split(" ")[0]}`,
      cuerpoHtml: textoAHtml(`Recibimos su solicitud sobre "${servicioNombre}". Un consultor de Maslow se pondrá en contacto con usted en un máximo de un día hábil.\n\nSi necesita algo antes, puede responder a este correo.`),
    }),
    tipo: "contacto",
    responderA: process.env.CORREO_AVISOS_INTERNOS ?? empresa.correo,
  });

  return { ok: true, mensaje: "Gracias, recibimos su mensaje. Le contactaremos en un máximo de un día hábil." };
}
