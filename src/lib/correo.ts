import "server-only";
import { Resend } from "resend";
import { empresa } from "@/content/sitio";
import { env } from "@/lib/env";
import { crearClienteAdmin } from "@/lib/supabase/admin";

export const escaparHtml = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Convierte texto plano en párrafos HTML seguros. */
export const textoAHtml = (t: string) =>
  t.split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${escaparHtml(p).replace(/\n/g, "<br>")}</p>`).join("");

/** Plantilla de marca para todos los correos (tablas + estilos en línea para compatibilidad). */
export function plantillaCorreo({ titulo, cuerpoHtml, boton }: { titulo: string; cuerpoHtml: string; boton?: { texto: string; url: string } }) {
  const btn = boton
    ? `<p style="margin:24px 0"><a href="${escaparHtml(boton.url)}" style="display:inline-block;background:#002857;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px">${escaparHtml(boton.texto)}</a></p>`
    : "";
  return `<!doctype html><html lang="es"><body style="margin:0;background:#f3f5f8;font-family:Montserrat,Arial,sans-serif;color:#1f2937">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#002857;padding:20px 28px"><img src="${env.siteUrl}/marca/logo-horizontal-plata.png" alt="${empresa.nombre}" height="36" style="display:block;height:36px"></td></tr>
<tr><td style="height:4px;background:#1CBBF9"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:20px;color:#002857">${escaparHtml(titulo)}</h1>
<div style="font-size:15px;line-height:1.6">${cuerpoHtml}</div>${btn}
</td></tr>
<tr><td style="padding:18px 28px;background:#f3f5f8;font-size:12px;color:#5f6979">${empresa.nombre} · ${empresa.direccion.calle}, ${empresa.direccion.colonia}, ${empresa.direccion.ciudad}, ${empresa.direccion.estado}<br>
<a href="${env.siteUrl}/aviso-de-privacidad" style="color:#1B93FC">Aviso de privacidad</a></td></tr>
</table></td></tr></table></body></html>`;
}

type Envio = {
  para: string;
  asunto: string;
  html: string;
  texto?: string;
  tipo: "plantilla" | "confirmacion_postulacion" | "alerta" | "contacto" | "sistema";
  responderA?: string;
  plantillaId?: string;
  postulacionId?: string;
  enviadoPor?: string;
};

/**
 * Envía un correo con Resend y lo registra en la tabla `correos`.
 * Sin RESEND_API_KEY (desarrollo / preview) no se envía: queda registrado como "simulado".
 */
export async function enviarCorreo(e: Envio) {
  const llave = process.env.RESEND_API_KEY;
  let estado: "enviado" | "simulado" | "error" = "simulado";
  let proveedorId: string | null = null;
  let error: string | null = null;

  if (llave) {
    try {
      const resend = new Resend(llave);
      const r = await resend.emails.send({
        from: process.env.CORREO_REMITENTE ?? `${empresa.nombre} <vacantes@maslowcg.com>`,
        to: e.para,
        subject: e.asunto,
        html: e.html,
        text: e.texto,
        replyTo: e.responderA,
      });
      if (r.error) throw new Error(r.error.message);
      estado = "enviado";
      proveedorId = r.data?.id ?? null;
    } catch (err) {
      estado = "error";
      error = err instanceof Error ? err.message : String(err);
      console.error("[correo]", error);
    }
  } else {
    console.info(`[correo simulado] para=${e.para} asunto="${e.asunto}"`);
  }

  try {
    await crearClienteAdmin().from("correos").insert({
      para: e.para, asunto: e.asunto, tipo: e.tipo, estado, proveedor_id: proveedorId, error,
      plantilla_id: e.plantillaId ?? null, postulacion_id: e.postulacionId ?? null, enviado_por: e.enviadoPor ?? null,
    });
  } catch (err) {
    console.error("[correo:registro]", err);
  }
  return { estado, error };
}
