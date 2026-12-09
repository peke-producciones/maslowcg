import "server-only";
import { unstable_cache } from "next/cache";
import { crearClientePublico } from "@/lib/supabase/publico";

export const listarArticulos = unstable_cache(
  async (limite?: number) => {
    let q = crearClientePublico().from("articulos")
      .select("slug, titulo, resumen, autor, autor_cargo, imagen_url, imagen_alt, categoria, publicado_at")
      .eq("publicado", true).order("publicado_at", { ascending: false });
    if (limite) q = q.limit(limite);
    const { data } = await q;
    return data ?? [];
  },
  ["articulos"],
  { tags: ["articulos"], revalidate: 600 },
);

export const obtenerArticulo = (slug: string) =>
  unstable_cache(
    async () => {
      const { data } = await crearClientePublico().from("articulos").select("*").eq("slug", slug).eq("publicado", true).maybeSingle();
      return data;
    },
    ["articulo", slug],
    { tags: ["articulos"], revalidate: 600 },
  )();
