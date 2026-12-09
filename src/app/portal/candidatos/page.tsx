import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileText } from "lucide-react";
import { InsigniaEtapaPortal } from "@/components/portal/insignia-estatus";
import { TituloPortal } from "@/components/portal/titulo";
import { clasesBoton } from "@/components/ui/boton";
import { etiquetaEtapa, etiquetaTipo, formatearFechaCorta, ordenEtapas } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";
import type { Database } from "@/lib/database.types";

export const metadata: Metadata = { title: "Candidatos" };
type Etapa = Database["public"]["Enums"]["etapa_postulacion"];
type Tipo = Database["public"]["Enums"]["tipo_vacante"];
const POR_PAGINA = 50;
const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function Candidatos({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await requerirStaff("/portal/candidatos");
  const sp = await searchParams;
  const etapa = ordenEtapas.includes(sp.etapa as Etapa) ? (sp.etapa as Etapa) : null;
  const busca = ["practicas", "servicio_social", "empleo"].includes(sp.busca ?? "") ? (sp.busca as Tipo) : null;
  const pagina = Math.max(1, Number(sp.pagina) || 1);

  let q = s.sb.from("candidatos")
    .select("id, carrera, universidad, ciudad, semestre, habilidades, busca, cv_path, ultima_actividad_at, created_at, perfiles!inner(nombre, apellidos, correo, telefono, activo, rol), postulaciones(id, etapa, created_at, vacantes(titulo))")
    .eq("perfiles.rol", "candidato").order("ultima_actividad_at", { ascending: false }).limit(2000);
  if (busca) q = q.contains("busca", [busca]);
  if (sp.cv === "1") q = q.not("cv_path", "is", null);
  const { data, error } = await q;
  if (error) throw error;

  let lista = data ?? [];
  if (sp.q) {
    const t = norm(sp.q);
    lista = lista.filter((c) => norm([c.perfiles.nombre, c.perfiles.apellidos, c.perfiles.correo, c.carrera, c.universidad, c.ciudad, ...c.habilidades].filter(Boolean).join(" ")).includes(t));
  }
  if (etapa) lista = lista.filter((c) => c.postulaciones.some((p) => p.etapa === etapa));
  const total = lista.length;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const visibles = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const enlace = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...sp, ...p })) if (v) u.set(k, v);
    return `/portal/candidatos${u.size ? `?${u}` : ""}`;
  };
  const exportar = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "pagina") as [string, string][]);

  return (
    <>
      <TituloPortal titulo="Candidatos" descripcion={`${total} candidato${total === 1 ? "" : "s"} con estos filtros.`}
        acciones={<a href={`/portal/candidatos/exportar?${exportar}`} className={clasesBoton("contorno", "sm")}><Download aria-hidden className="size-4" />Exportar CSV</a>} />
      <form action="/portal/candidatos" className="mb-5 grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-gris-200 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto_auto]">
        <label className="text-sm font-semibold text-gris-800">Buscar<input name="q" defaultValue={sp.q} placeholder="Nombre, carrera, universidad, ciudad o habilidad" className="mt-1 block h-11 w-full rounded-xl border border-gris-300 px-3 font-normal" /></label>
        <label className="text-sm font-semibold text-gris-800">Busca<select name="busca" defaultValue={busca ?? ""} className="mt-1 block h-11 w-full rounded-xl border border-gris-300 px-3 font-normal"><option value="">Todos</option>{Object.entries(etiquetaTipo).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="text-sm font-semibold text-gris-800">Con postulación en<select name="etapa" defaultValue={etapa ?? ""} className="mt-1 block h-11 w-full rounded-xl border border-gris-300 px-3 font-normal"><option value="">Cualquier etapa</option>{ordenEtapas.map((e) => <option key={e} value={e}>{etiquetaEtapa[e]}</option>)}</select></label>
        <label className="flex items-end gap-2 pb-3 text-sm font-semibold text-gris-800"><input type="checkbox" name="cv" value="1" defaultChecked={sp.cv === "1"} className="size-5 accent-navy" />Con CV</label>
        <button className={clasesBoton("primario", "md", "self-end")}>Filtrar</button>
      </form>
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gris-200">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="bg-gris-50 text-xs uppercase tracking-wide text-gris-600">
            <tr><th className="px-4 py-3">Candidato</th><th className="px-4 py-3">Estudios</th><th className="px-4 py-3">Ciudad</th><th className="px-4 py-3">Última postulación</th><th className="px-4 py-3">Actividad</th></tr>
          </thead>
          <tbody className="divide-y divide-gris-200">
            {visibles.map((c) => {
              const ultima = [...c.postulaciones].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
              return (
                <tr key={c.id} className="hover:bg-gris-50">
                  <td className="px-4 py-3">
                    <Link href={`/portal/candidatos/${c.id}`} className="font-semibold text-navy">{c.perfiles.nombre} {c.perfiles.apellidos}</Link>
                    <p className="flex items-center gap-1 text-xs text-gris-500">{c.cv_path && <FileText aria-label="Tiene CV" className="size-3.5 text-azul" />}{c.perfiles.correo}</p>
                  </td>
                  <td className="px-4 py-3 text-gris-700">{c.carrera ?? "—"}<p className="text-xs text-gris-500">{c.universidad}{c.semestre && ` · ${c.semestre}.º sem.`}</p></td>
                  <td className="px-4 py-3 text-gris-700">{c.ciudad ?? "—"}</td>
                  <td className="px-4 py-3">{ultima ? <><p className="truncate text-gris-800">{ultima.vacantes?.titulo}</p><InsigniaEtapaPortal etapa={ultima.etapa} /></> : <span className="text-gris-400">Sin postulaciones visibles</span>}</td>
                  <td className="px-4 py-3 text-gris-600">{formatearFechaCorta(c.ultima_actividad_at)}</td>
                </tr>
              );
            })}
            {!visibles.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-gris-600">No hay candidatos con estos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
      {paginas > 1 && (
        <nav aria-label="Paginación" className="mt-5 flex items-center justify-center gap-3 text-sm">
          {pagina > 1 && <Link href={enlace({ pagina: String(pagina - 1) })} className={clasesBoton("contorno", "sm")}>Anterior</Link>}
          <span>Página {pagina} de {paginas}</span>
          {pagina < paginas && <Link href={enlace({ pagina: String(pagina + 1) })} className={clasesBoton("contorno", "sm")}>Siguiente</Link>}
        </nav>
      )}
    </>
  );
}
