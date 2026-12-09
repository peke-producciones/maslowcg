/** Lectura centralizada de variables de entorno. */
export const env = {
  // Se calcula en next.config.ts (producción: dominio; previsualización: URL del despliegue).
  siteUrl: (process.env.SITIO_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  /** Solo el sitio publicado en producción se indexa y excluye las vacantes de ejemplo de las estadísticas. */
  esProduccion: process.env.SITIO_PRODUCCION === "1",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? "",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "",
  googleLogin: process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "true",
};

export const supabaseConfigurado = Boolean(env.supabaseUrl && env.supabasePublishableKey);
