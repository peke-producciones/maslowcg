/** Lectura centralizada de variables de entorno. */
export const env = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? "",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "",
  googleLogin: process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "true",
};

export const supabaseConfigurado = Boolean(env.supabaseUrl && env.supabasePublishableKey);
