import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { eliminarArticulo } from "../../acciones";
import { FormularioArticulo } from "@/components/portal/formularios-contenido";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { Aviso } from "@/components/ui/aviso";
import { clasesBoton } from "@/components/ui/boton";
import { requerirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Artículo" };

export default async function EditarArticulo({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string }> }) {
  const { id } = await params;
  const { aviso } = await searchParams;
  const s = await requerirAdmin("/portal/contenido");
  const nuevo = id === "nuevo";
  const { data: a } = nuevo ? { data: null } : await s.sb.from("articulos").select("*").eq("id", id).maybeSingle();
  if (!nuevo && !a) notFound();
  return (
    <>
      <TituloPortal titulo={nuevo ? "Nuevo artículo" : a!.titulo}
        volver={<Link href="/portal/contenido" className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft aria-hidden className="size-4" />Contenido</Link>}
        acciones={a?.publicado ? <a href={`/blog/${a.slug}`} target="_blank" rel="noopener" className={clasesBoton("contorno", "sm")}><ExternalLink aria-hidden className="size-4" />Ver en el sitio</a> : undefined} />
      {aviso === "guardado" && <Aviso tipo="exito" className="mb-5">Artículo guardado.</Aviso>}
      <Panel><FormularioArticulo a={a ?? undefined} /></Panel>
      {a && <form action={eliminarArticulo} className="mt-4"><input type="hidden" name="id" value={a.id} /><button className={clasesBoton("fantasma", "sm", "text-error")}>Eliminar artículo</button></form>}
    </>
  );
}
