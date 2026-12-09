"use client";

import Script from "next/script";
import { env } from "@/lib/env";

/** Widget anti-bots de Cloudflare. Si no hay llave pública configurada, no se muestra. */
export function Turnstile() {
  if (!env.turnstileSiteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
      <div className="cf-turnstile" data-sitekey={env.turnstileSiteKey} data-language="es" data-theme="light" />
    </>
  );
}
