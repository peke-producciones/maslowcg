import type { Metadata } from "next";
import Link from "next/link";
import { TituloPortal } from "@/components/portal/titulo";
import { clasesBoton } from "@/components/ui/boton";
import { etiquetaEstatus, etiquetaEtapa, formatearFechaHora, type Estatus, type Etapa } from "@/lib/formato";

import { requerirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Bitácora" };

const nombres: Record<string, string> = {
  contactos: "Cotización", estadisticas: "Estadísticas",
  vacantes: "Vacante", vacantes_privado: "Datos internos", postulaciones: "Postulación", perfiles: "Usuario",
  articulos: "Artículo", contenido_sitio: "Texto del sitio", candidatos: "Candidatos",
};
const acciones: Record<string, string> = { insert: "creó", update: "modificó", delete: "eliminó", ver_cv: "abrió el CV", exportar: "exportó", invitar: "invitó a", retencion: "eliminó por inactividad" };

function describirAccion(accion: string, entidad: string) {
  const [tipo, valor] = accion.split(":");
  if (tipo === "estatus" && valor) return <><b className="text-navy">Cambió a {etiquetaEstatus[valor as Estatus]?.toLowerCase() ?? valor}</b> {nombres[entidad]?.toLowerCase()}</>;
  if (tipo === "etapa" && valor) return <><b className="text-navy">Movió a {etiquetaEtapa[valor as Etapa] ?? valor}</b> {nombres[entidad]?.toLowerCase()}</>;
  return <><b className="text-navy">{acciones[tipo] ?? tipo}</b> {nombres[entidad]?.toLowerCase() ?? entidad}</>;
}

function resumen(detalle: unknown) {
  if (!detalle || typeof detalle !== "object") return "";
  const d = detalle as Record<string, unknown>;
  const cambios = d.cambios as Record<string, { de: unknown; a: unknown }> | undefined;
  if (cambios) return Object.entries(cambios).slice(0, 4).map(([k, v]) => `${k}: ${String(v.de ?? "—").slice(0, 30)} → ${String(v.a ?? "—").slice(0, 30)}`).join(" · ");
  if (d.titulo) return String(d.titulo);
  if (d.correo) return String(d.correo);
  if (d.filas !== undefined) return `${d.filas} filas`;
  return "";
}

export default async function Bitacora({ searchParams }: { searchParams: Promise<{ entidad?: string }> }) {
  const s = await requerirAdmin("/portal/bitacora");
  const { entidad } = await searchParams;
  let q = s.sb.from("bitacora").select("id, accion, entidad, entidad_id, detalle, created_at, perfiles(nombre, apellidos)").order("created_at", { ascending: false }).limit(300);
  if (entidad && entidad in nombres) q = q.eq("entidad", entidad);
  const { data } = await q;
  return (
    <>
      <TituloPortal titulo="Bitácora" descripcion="Quién cambió qué y cuándo: vacantes, etapas, usuarios, contenido, accesos a CV y exportaciones." />
      <div className="mb-5 flex flex-wrap gap-2">
        <Link href="/portal/bitacora" className={clasesBoton(!entidad ? "primario" : "contorno", "sm")}>Todo</Link>
        {Object.entries(nombres).map(([k, v]) => <Link key={k} href={`/portal/bitacora?entidad=${k}`} className={clasesBoton(entidad === k ? "primario" : "contorno", "sm")}>{v}</Link>)}
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gris-200">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="bg-gris-50 text-xs uppercase tracking-wide text-gris-600"><tr><th className="px-4 py-3">Fecha</th><th className="px-4 py-3">Persona</th><th className="px-4 py-3">Acción</th><th className="px-4 py-3">Detalle</th></tr></thead>
          <tbody className="divide-y divide-gris-200">
            {data?.map((b) => (
              <tr key={b.id}>
                <td className="whitespace-nowrap px-4 py-2.5 text-gris-600">{formatearFechaHora(b.created_at)}</td>
                <td className="px-4 py-2.5">{b.perfiles ? `${b.perfiles.nombre} ${b.perfiles.apellidos}` : <span className="text-gris-500">Sistema</span>}</td>
                <td className="px-4 py-2.5">{describirAccion(b.accion, b.entidad)}</td>
                <td className="max-w-md truncate px-4 py-2.5 text-gris-600" title={JSON.stringify(b.detalle)}>{resumen(b.detalle)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
