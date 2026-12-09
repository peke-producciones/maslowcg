import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  // Solo producción se indexa; las previsualizaciones quedan fuera de buscadores.
  if (!env.esProduccion) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/portal", "/candidato", "/cuenta", "/auth", "/api", "/vacantes/*/postular"] },
    sitemap: `${env.siteUrl}/sitemap.xml`,
    host: env.siteUrl,
  };
}
