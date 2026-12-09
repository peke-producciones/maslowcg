import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { rutaSegura } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/server";

/** Enlaces de los correos de Supabase (confirmación, recuperación, invitación) y regreso de Google. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const siguiente = rutaSegura(sp.get("next"), "/cuenta");
  const sb = await crearClienteServidor();
  const ir = (ruta: string) => NextResponse.redirect(new URL(ruta, req.nextUrl.origin));

  const code = sp.get("code");
  if (code) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) await sb.rpc("registrar_actividad");
    return ir(error ? "/cuenta/ingresar?error=enlace" : siguiente);
  }
  const tokenHash = sp.get("token_hash");
  const tipo = sp.get("type") as EmailOtpType | null;
  if (tokenHash && tipo) {
    const { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    if (!error) return ir(tipo === "recovery" || tipo === "invite" ? (tipo === "invite" ? "/cuenta/nueva-contrasena?bienvenida=1" : "/cuenta/nueva-contrasena") : siguiente);
  }
  return ir("/cuenta/ingresar?error=enlace");
}
