import { z } from "zod";

/** Estado devuelto por las server actions de formularios. */
export type EstadoFormulario = {
  ok?: boolean;
  mensaje?: string;
  errores?: Record<string, string>;
  valores?: Record<string, string>;
  /** Flujo de cuenta: mostrar el paso para escribir el código enviado por correo. */
  paso?: "codigo";
  correo?: string;
};

/** Primer mensaje de error por campo. */
export function erroresDe(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of error.issues) {
    const k = String(i.path[0] ?? "_");
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

/** Valores de texto del formulario, para volver a llenarlo si hay errores. */
export function valoresDe(fd: FormData, campos: string[]) {
  return Object.fromEntries(campos.map((c) => [c, typeof fd.get(c) === "string" ? String(fd.get(c)) : ""]));
}

export const texto = (max: number, msg = "Este campo es obligatorio") =>
  z.string().trim().min(1, msg).max(max, `Máximo ${max} caracteres`);
export const textoOpcional = (max: number) =>
  z.string().trim().max(max, `Máximo ${max} caracteres`).optional().transform((v) => v || null);
export const correo = z.string().trim().toLowerCase().pipe(z.email("Escriba un correo válido, por ejemplo nombre@correo.com"));
export const telefono = z.string().trim().transform((v) => v.replace(/[^\d+]/g, ""))
  .pipe(z.string().regex(/^(\+?52)?\d{10}$/, "Escriba un teléfono de 10 dígitos"));
export const telefonoOpcional = z.string().trim().transform((v) => v.replace(/[^\d+]/g, ""))
  .pipe(z.union([z.literal(""), z.string().regex(/^(\+?52)?\d{10}$/, "Escriba un teléfono de 10 dígitos")]))
  .transform((v) => v || null);

/** Contraseña: mínimo 8 caracteres con letras y números (igual que la regla de Supabase). */
export const contrasena = z.string().min(8, "Use al menos 8 caracteres").max(72, "Máximo 72 caracteres")
  .regex(/[A-Za-zÁÉÍÓÚÑáéíóúñ]/, "Incluya al menos una letra").regex(/\d/, "Incluya al menos un número");
