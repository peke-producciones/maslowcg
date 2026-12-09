import type { MetadataRoute } from "next";
import { servicios } from "@/content/sitio";
import { env } from "@/lib/env";
import { crearClientePublico } from "@/lib/supabase/publico";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => `${env.siteUrl}${p}`;
  const fijas: MetadataRoute.Sitemap = [
    { url: u("/"), changeFrequency: "daily", priority: 1 },
    { url: u("/vacantes"), changeFrequency: "daily", priority: 0.9 },
    { url: u("/servicios"), changeFrequency: "monthly", priority: 0.8 },
    ...servicios.map((s) => ({ url: u(`/servicios/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: u("/nosotros"), changeFrequency: "yearly", priority: 0.6 },
    { url: u("/clientes"), changeFrequency: "yearly", priority: 0.5 },
    { url: u("/bienestar"), changeFrequency: "yearly", priority: 0.5 },
    { url: u("/blog"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/contacto"), changeFrequency: "yearly", priority: 0.7 },
    { url: u("/aviso-de-privacidad"), changeFrequency: "yearly", priority: 0.2 },
    { url: u("/terminos"), changeFrequency: "yearly", priority: 0.2 },
  ];
  try {
    const sb = crearClientePublico();
    const [{ data: vacantes }, { data: articulos }] = await Promise.all([
      sb.from("vacantes_publicas").select("slug, updated_at").eq("es_demo", false),
      sb.from("articulos").select("slug, updated_at").eq("publicado", true),
    ]);
    return [
      ...fijas,
      ...(vacantes ?? []).map((v) => ({ url: u(`/vacantes/${v.slug}`), lastModified: v.updated_at ?? undefined, changeFrequency: "weekly" as const, priority: 0.8 })),
      ...(articulos ?? []).map((a) => ({ url: u(`/blog/${a.slug}`), lastModified: a.updated_at, changeFrequency: "yearly" as const, priority: 0.5 })),
    ];
  } catch {
    return fijas;
  }
}
