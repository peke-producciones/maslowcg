import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { env } from "@/lib/env";

/**
 * Cliente anónimo SIN cookies para páginas públicas (vacantes, blog).
 * Al no leer cookies, las páginas pueden pre-generarse (ISR).
 */
export function crearClientePublico() {
  return createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
