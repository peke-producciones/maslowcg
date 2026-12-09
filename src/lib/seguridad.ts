import "server-only";
import { headers } from "next/headers";
import { crearClienteAdmin } from "@/lib/supabase/admin";

/**
 * IP del visitante. Netlify la entrega en x-nf-client-connection-ip (el visitante no puede
 * falsificarla); x-real-ip / x-forwarded-for quedan como respaldo para otros hospedajes y local.
 */
export async function ipCliente() {
  const h = await headers();
  return h.get("x-nf-client-connection-ip") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
}

/**
 * Límite de intentos por clave dentro de una ventana fija.
 * Devuelve true si la acción está permitida. Si la base de datos falla, permite (fail-open)
 * para no bloquear a candidatos reales; Turnstile sigue protegiendo los formularios.
 */
export async function limitar(clave: string, maximo: number, ventanaSegundos: number) {
  try {
    const { data, error } = await crearClienteAdmin().rpc("consumir_rate_limit", {
      p_clave: clave, p_maximo: maximo, p_ventana_segundos: ventanaSegundos,
    });
    if (error) throw error;
    return Boolean(data);
  } catch (e) {
    console.error("[rate-limit]", e);
    return true;
  }
}

/** Verifica el token de Cloudflare Turnstile. Sin llave secreta (desarrollo) se omite. */
export async function verificarTurnstile(token: FormDataEntryValue | null, ip?: string) {
  const secreto = process.env.TURNSTILE_SECRET_KEY;
  if (!secreto) return true;
  if (typeof token !== "string" || !token) return false;
  try {
    const cuerpo = new URLSearchParams({ secret: secreto, response: token });
    if (ip) cuerpo.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: cuerpo });
    const json = (await r.json()) as { success?: boolean };
    return Boolean(json.success);
  } catch {
    return false;
  }
}
