import "server-only";
import { cookies } from "next/headers";
import { normalizarFuente } from "@/lib/fuente";

/** Lee la fuente de tráfico guardada por <CapturaUtm /> en la cookie mcg_utm. */
export async function utmDeCookie() {
  try {
    const v = (await cookies()).get("mcg_utm")?.value;
    if (!v) return { fuente: "directo" as string, utm_source: null, utm_medium: null, utm_campaign: null };
    const j = JSON.parse(decodeURIComponent(v)) as Record<string, string | undefined>;
    const corto = (x?: string) => (x ? x.slice(0, 100) : null);
    return {
      fuente: normalizarFuente(j.utm_source, j.referente),
      utm_source: corto(j.utm_source), utm_medium: corto(j.utm_medium), utm_campaign: corto(j.utm_campaign),
    };
  } catch {
    return { fuente: "directo", utm_source: null, utm_medium: null, utm_campaign: null };
  }
}
