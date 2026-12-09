import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { FormularioAjustes, FormularioTextos } from "@/components/portal/formularios-contenido";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { BotonEnlace } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { textosEditables, type ClaveTexto } from "@/content/sitio";
import { formatearFechaCorta } from "@/lib/formato";
import { requerirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Contenido del sitio" };

export default async function Contenido() {
  const s = await requerirAdmin("/portal/contenido");
  const [{ data: guardados }, { data: ajustes }, { data: articulos }] = await Promise.all([
    s.sb.from("contenido_sitio").select("clave, valor"),
    s.sb.from("ajustes").select("clave, valor"),
    s.sb.from("articulos").select("id, titulo, slug, publicado, publicado_at, updated_at").order("updated_at", { ascending: false }),
  ]);
  const mapa = new Map((guardados ?? []).map((g) => [g.clave, g.valor]));
  const textos = (Object.keys(textosEditables) as ClaveTexto[]).map((k) => ({
    clave: k, etiqueta: textosEditables[k].etiqueta, valor: mapa.get(k) ?? textosEditables[k].valor, largo: textosEditables[k].valor.length > 80,
  }));
  const aj = new Map((ajustes ?? []).map((a) => [a.clave, a.valor]));
  return (
    <>
      <TituloPortal titulo="Contenido del sitio" descripcion="Cambie textos, artículos del blog y reglas del portal sin tocar código." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel titulo="Textos de las páginas"><FormularioTextos textos={textos} /></Panel>
        <div className="space-y-6">
          <Panel titulo="Blog" acciones={<BotonEnlace href="/portal/contenido/articulos/nuevo" tamano="sm"><Plus aria-hidden className="size-4" />Nuevo artículo</BotonEnlace>}>
            <ul className="divide-y divide-gris-200">
              {articulos?.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={`/portal/contenido/articulos/${a.id}`} className="font-semibold text-navy">{a.titulo}</Link>
                  <span className="flex items-center gap-2 text-sm text-gris-500">{formatearFechaCorta(a.updated_at)}<Insignia tono={a.publicado ? "exito" : "contorno"}>{a.publicado ? "Publicado" : "Borrador"}</Insignia></span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel titulo="Ajustes del portal">
            <FormularioAjustes limite={Number(aj.get("limite_vacantes_activas") ?? 20)} aprobacion={aj.get("requiere_aprobacion") === true} retencion={Number(aj.get("retencion_meses") ?? 24)} />
          </Panel>
        </div>
      </div>
    </>
  );
}
