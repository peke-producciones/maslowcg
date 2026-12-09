import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { actualizarContacto } from "./acciones";
import { TituloPortal } from "@/components/portal/titulo";
import { clasesBoton } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { servicios } from "@/content/sitio";
import { formatearFechaHora, formatearTelefono } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Cotizaciones" };

export default async function Cotizaciones({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const s = await requerirStaff("/portal/cotizaciones");
  const { ver } = await searchParams;
  let q = s.sb.from("contactos").select("*, perfiles(nombre)").order("created_at", { ascending: false }).limit(200);
  if (ver !== "todas") q = q.eq("atendido", false);
  const { data } = await q;
  const nombreServicio = (slug: string | null) => servicios.find((x) => x.slug === slug)?.nombre ?? (slug === "otro" ? "Otro" : "No especificado");
  return (
    <>
      <TituloPortal titulo="Cotizaciones" descripcion="Solicitudes recibidas desde el formulario de contacto del sitio." />
      <div className="mb-5 flex gap-2">
        <Link href="/portal/cotizaciones" className={clasesBoton(ver !== "todas" ? "primario" : "contorno", "sm")}>Sin atender</Link>
        <Link href="/portal/cotizaciones?ver=todas" className={clasesBoton(ver === "todas" ? "primario" : "contorno", "sm")}>Todas</Link>
      </div>
      <ul className="space-y-4">
        {data?.map((c) => (
          <li key={c.id} className="rounded-2xl bg-white p-5 ring-1 ring-gris-200">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-bold text-navy">{c.empresa ?? c.nombre}</p>
                <p className="text-sm text-gris-600">{c.empresa && `${c.nombre} · `}{c.ciudad && `${c.ciudad} · `}{formatearFechaHora(c.created_at)} · origen: {c.utm_source ?? "directo"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Insignia tono="cian">{nombreServicio(c.servicio)}</Insignia>
                {c.atendido ? <Insignia tono="exito">Atendida{c.perfiles?.nombre && ` por ${c.perfiles.nombre}`}</Insignia> : <Insignia tono="contorno">Sin atender</Insignia>}
              </div>
            </div>
            <p className="mt-3 whitespace-pre-line text-gris-800">{c.mensaje}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <a href={`mailto:${c.correo}?subject=${encodeURIComponent("Su solicitud a Maslow Consulting Group")}`} className="inline-flex items-center gap-1.5"><Mail aria-hidden className="size-4" />{c.correo}</a>
              {c.telefono && <a href={`tel:+52${c.telefono}`} className="inline-flex items-center gap-1.5"><Phone aria-hidden className="size-4" />{formatearTelefono(c.telefono)}</a>}
            </div>
            <form action={actualizarContacto} className="mt-4 flex flex-wrap items-end gap-3 border-t border-gris-200 pt-4">
              <input type="hidden" name="id" value={c.id} />
              <label className="min-w-0 flex-1 text-sm font-semibold text-gris-800">Notas internas
                <input name="notas" defaultValue={c.notas ?? ""} className="mt-1 block h-10 w-full rounded-xl border border-gris-300 px-3 font-normal" />
              </label>
              <button className={clasesBoton("contorno", "sm")}>Guardar nota</button>
            </form>
            <form action={actualizarContacto} className="mt-2">
              <input type="hidden" name="id" value={c.id} />
              <button name="atendido" value={c.atendido ? "0" : "1"} className={clasesBoton(c.atendido ? "fantasma" : "primario", "sm")}>{c.atendido ? "Marcar como pendiente" : "Marcar como atendida"}</button>
            </form>
          </li>
        ))}
        {!data?.length && <li className="rounded-2xl bg-white p-10 text-center text-gris-600 ring-1 ring-gris-200">No hay solicitudes {ver !== "todas" && "pendientes"}.</li>}
      </ul>
    </>
  );
}
