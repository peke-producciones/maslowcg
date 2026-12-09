import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { InsigniaEstatus } from "@/components/portal/insignia-estatus";
import { TituloPortal } from "@/components/portal/titulo";
import { BotonEnlace, clasesBoton } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { etiquetaEstatus, etiquetaTipo, formatearFechaCorta } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";
import type { Database } from "@/lib/database.types";

export const metadata: Metadata = { title: "Vacantes" };
type Estatus = Database["public"]["Enums"]["estatus_vacante"];
const ESTATUS: Estatus[] = ["borrador", "en_aprobacion", "publicada", "pausada", "cerrada", "archivada"];

export default async function VacantesPortal({ searchParams }: { searchParams: Promise<{ estatus?: string; q?: string; mias?: string; reclutador?: string }> }) {
  const s = await requerirStaff("/portal/vacantes");
  const sp = await searchParams;
  const estatus = ESTATUS.includes(sp.estatus as Estatus) ? (sp.estatus as Estatus) : null;
  let q = s.sb.from("vacantes")
    .select("id, slug, titulo, tipo, ciudad, estatus, publicada_at, updated_at, es_demo, reclutador_id, perfiles!vacantes_reclutador_id_fkey(nombre), postulaciones(count), vacantes_privado(empresa_cliente)")
    .order("updated_at", { ascending: false }).limit(200);
  if (estatus) q = q.eq("estatus", estatus);
  else q = q.neq("estatus", "archivada");
  if (sp.mias) q = q.eq("reclutador_id", s.id);
  if (sp.q) q = q.ilike("titulo", `%${sp.q.replace(/[%_]/g, "")}%`);
  const { data: vacantes, error } = await q;
  if (error) throw error;

  const filtro = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...sp, ...p })) if (v) u.set(k, v);
    return `/portal/vacantes${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <TituloPortal titulo="Vacantes" descripcion="Los datos de la empresa cliente solo se ven aquí; nunca se publican."
        acciones={<BotonEnlace href="/portal/vacantes/nueva"><Plus aria-hidden className="size-5" />Nueva vacante</BotonEnlace>} />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Link href={filtro({ estatus: undefined })} className={clasesBoton(!estatus ? "primario" : "contorno", "sm")}>Activas</Link>
        {ESTATUS.map((e) => <Link key={e} href={filtro({ estatus: e })} className={clasesBoton(estatus === e ? "primario" : "contorno", "sm")}>{etiquetaEstatus[e]}</Link>)}
        <Link href={filtro({ mias: sp.mias ? undefined : "1" })} className={clasesBoton(sp.mias ? "primario" : "fantasma", "sm")}>Solo mías</Link>
        <form className="ml-auto flex gap-2" action="/portal/vacantes">
          {estatus && <input type="hidden" name="estatus" value={estatus} />}
          <label className="sr-only" htmlFor="buscar-vacante">Buscar por título</label>
          <input id="buscar-vacante" name="q" defaultValue={sp.q} placeholder="Buscar por título" className="h-9 rounded-xl border border-gris-300 px-3 text-sm" />
        </form>
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gris-200">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="bg-gris-50 text-xs uppercase tracking-wide text-gris-600">
            <tr><th className="px-4 py-3">Vacante</th><th className="px-4 py-3">Cliente (interno)</th><th className="px-4 py-3">Estatus</th><th className="px-4 py-3 text-right">Postulaciones</th><th className="px-4 py-3">Responsable</th><th className="px-4 py-3">Actualizada</th></tr>
          </thead>
          <tbody className="divide-y divide-gris-200">
            {vacantes?.map((v) => (
              <tr key={v.id} className="hover:bg-gris-50">
                <td className="px-4 py-3">
                  <Link href={`/portal/vacantes/${v.id}`} className="font-semibold text-navy">{v.titulo}</Link>
                  <p className="text-xs text-gris-500">{etiquetaTipo[v.tipo]} · {v.ciudad} {v.es_demo && <Insignia tono="contorno" className="ml-1">DEMO</Insignia>}</p>
                </td>
                <td className="px-4 py-3 text-gris-700">{v.vacantes_privado?.empresa_cliente ?? <span className="text-gris-400">—</span>}</td>
                <td className="px-4 py-3"><InsigniaEstatus estatus={v.estatus} /></td>
                <td className="px-4 py-3 text-right font-semibold text-navy">{v.postulaciones?.[0]?.count ?? 0}</td>
                <td className="px-4 py-3 text-gris-700">{v.perfiles?.nombre ?? "—"}</td>
                <td className="px-4 py-3 text-gris-600">{formatearFechaCorta(v.updated_at)}</td>
              </tr>
            ))}
            {!vacantes?.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-gris-600">No hay vacantes con estos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
