import "server-only";
import { unstable_cache } from "next/cache";
import { crearClientePublico } from "@/lib/supabase/publico";
import { textosEditables, type ClaveTexto } from "@/content/sitio";
import { supabaseConfigurado } from "@/lib/env";

/** Textos del sitio: valores por defecto + cambios guardados desde el portal. */
export const obtenerTextos = unstable_cache(
  async (): Promise<Record<ClaveTexto, string>> => {
    const base = Object.fromEntries(Object.entries(textosEditables).map(([k, v]) => [k, v.valor])) as Record<ClaveTexto, string>;
    if (!supabaseConfigurado) return base;
    try {
      const { data } = await crearClientePublico().from("contenido_sitio").select("clave, valor");
      for (const fila of data ?? []) if (fila.clave in base) base[fila.clave as ClaveTexto] = fila.valor;
    } catch {
      /* si la base de datos no responde, se usan los textos por defecto */
    }
    return base;
  },
  ["textos-sitio"],
  { tags: ["contenido"], revalidate: 600 },
);
