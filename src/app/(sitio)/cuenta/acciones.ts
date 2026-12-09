"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { VERSION_AVISO } from "@/content/legal";
import { env } from "@/lib/env";
import { contrasena, correo, erroresDe, texto, valoresDe, type EstadoFormulario } from "@/lib/formularios";
import { ipCliente, limitar, verificarTurnstile } from "@/lib/seguridad";
import { rutaSegura } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/server";

const MSJ_LIMITE = "Demasiados intentos. Espere unos minutos e intente de nuevo.";

export async function ingresar(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const valores = valoresDe(fd, ["correo"]);
  const r = z.object({ correo, contrasena: z.string().min(1, "Escriba su contraseña") }).safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: erroresDe(r.error), valores };
  const ip = await ipCliente();
  if (!(await limitar(`ingresar:${ip}`, 20, 900)) || !(await limitar(`ingresar:${r.data.correo}`, 8, 900))) return { mensaje: MSJ_LIMITE, valores };

  const sb = await crearClienteServidor();
  const { error } = await sb.auth.signInWithPassword({ email: r.data.correo, password: r.data.contrasena });
  if (error) {
    if (error.code === "email_not_confirmed") {
      await sb.auth.resend({ type: "signup", email: r.data.correo });
      return { paso: "codigo", correo: r.data.correo, mensaje: "Su correo aún no está confirmado. Le enviamos un código nuevo." };
    }
    return { mensaje: "Correo o contraseña incorrectos.", valores };
  }
  await sb.rpc("registrar_actividad");
  redirect(rutaSegura(fd.get("siguiente")));
}

export async function registrar(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const valores = valoresDe(fd, ["nombre", "apellidos", "correo", "consentimiento"]);
  const ip = await ipCliente();
  if (!(await verificarTurnstile(fd.get("cf-turnstile-response"), ip))) return { mensaje: "No pudimos verificar que es una persona. Recargue la página.", valores };
  const r = z.object({
    nombre: texto(80, "Escriba su nombre"),
    apellidos: texto(120, "Escriba sus apellidos"),
    correo,
    contrasena,
    consentimiento: z.literal("on", { error: "Debe aceptar el aviso de privacidad para crear su cuenta" }),
  }).safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: erroresDe(r.error), valores };
  if (!(await limitar(`registro:${ip}`, 6, 3600))) return { mensaje: MSJ_LIMITE, valores };

  const sb = await crearClienteServidor();
  const siguiente = rutaSegura(fd.get("siguiente"), "/candidato/perfil");
  const { data, error } = await sb.auth.signUp({
    email: r.data.correo,
    password: r.data.contrasena,
    options: {
      data: { nombre: r.data.nombre, apellidos: r.data.apellidos, consentimiento_version: VERSION_AVISO },
      emailRedirectTo: `${env.siteUrl}/auth/confirmar?next=${encodeURIComponent(siguiente)}`,
    },
  });
  if (error) {
    if (error.code === "weak_password") return { errores: { contrasena: "La contraseña es muy débil. Use letras y números." }, valores };
    if (error.code === "over_email_send_rate_limit") return { mensaje: MSJ_LIMITE, valores };
    console.error("[registro]", error.code, error.message);
    return { mensaje: "No pudimos crear su cuenta. Intente de nuevo en unos minutos.", valores };
  }
  // Si la confirmación de correo está desactivada, ya hay sesión.
  if (data.session) redirect(siguiente);
  return { paso: "codigo", correo: r.data.correo };
}

export async function verificarCodigo(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const tipo = fd.get("tipo") === "recovery" ? "recovery" : "email";
  const r = z.object({ correo, codigo: z.string().trim().regex(/^\d{6}$/, "El código tiene 6 dígitos") }).safeParse(Object.fromEntries(fd));
  const em = String(fd.get("correo") ?? "");
  if (!r.success) return { paso: "codigo", correo: em, errores: erroresDe(r.error) };
  if (!(await limitar(`codigo:${r.data.correo}`, 10, 900))) return { paso: "codigo", correo: em, mensaje: MSJ_LIMITE };
  const sb = await crearClienteServidor();
  const { error } = await sb.auth.verifyOtp({ email: r.data.correo, token: r.data.codigo, type: tipo });
  if (error) return { paso: "codigo", correo: em, errores: { codigo: "El código no es válido o ya venció. Solicite uno nuevo." } };
  redirect(tipo === "recovery" ? "/cuenta/nueva-contrasena" : rutaSegura(fd.get("siguiente"), "/candidato/perfil"));
}

export async function reenviarCodigo(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const em = String(fd.get("correo") ?? "");
  const tipo = fd.get("tipo") === "recovery" ? "recovery" : "email";
  const r = correo.safeParse(em);
  if (!r.success) return { paso: "codigo", correo: em };
  if (!(await limitar(`reenviar:${r.data}`, 3, 900))) return { paso: "codigo", correo: em, mensaje: MSJ_LIMITE };
  const sb = await crearClienteServidor();
  if (tipo === "recovery") await sb.auth.resetPasswordForEmail(r.data, { redirectTo: `${env.siteUrl}/auth/confirmar?next=/cuenta/nueva-contrasena` });
  else await sb.auth.resend({ type: "signup", email: r.data });
  return { paso: "codigo", correo: em, ok: true, mensaje: "Le enviamos un código nuevo." };
}

export async function recuperar(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const valores = valoresDe(fd, ["correo"]);
  const ip = await ipCliente();
  if (!(await verificarTurnstile(fd.get("cf-turnstile-response"), ip))) return { mensaje: "No pudimos verificar que es una persona. Recargue la página.", valores };
  const r = correo.safeParse(fd.get("correo"));
  if (!r.success) return { errores: { correo: r.error.issues[0].message }, valores };
  if (!(await limitar(`recuperar:${ip}`, 5, 3600))) return { mensaje: MSJ_LIMITE, valores };
  const sb = await crearClienteServidor();
  const { error } = await sb.auth.resetPasswordForEmail(r.data, { redirectTo: `${env.siteUrl}/auth/confirmar?next=/cuenta/nueva-contrasena` });
  if (error) console.error("[recuperar]", error.code);
  // Misma respuesta exista o no la cuenta (no revela correos registrados).
  return { paso: "codigo", correo: r.data };
}

export async function nuevaContrasena(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const r = z.object({ contrasena, confirmar: z.string() }).refine((d) => d.contrasena === d.confirmar, { message: "Las contraseñas no coinciden", path: ["confirmar"] })
    .safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: erroresDe(r.error) };
  const sb = await crearClienteServidor();
  const { error } = await sb.auth.updateUser({ password: r.data.contrasena });
  if (error) {
    if (error.code === "same_password") return { errores: { contrasena: "Use una contraseña distinta a la anterior." } };
    return { mensaje: "Su enlace o código venció. Solicite uno nuevo desde “Olvidé mi contraseña”." };
  }
  redirect("/cuenta?aviso=contrasena");
}
