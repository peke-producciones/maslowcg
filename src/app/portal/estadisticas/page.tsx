import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Download, FileSpreadsheet, Minus } from "lucide-react";
import { FiltrosEstadisticas } from "@/components/portal/filtros-estadisticas";
import { Barras, SerieTiempo, type FilaBarra } from "@/components/portal/graficas";
import { InsigniaEstatus } from "@/components/portal/insignia-estatus";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { clasesBoton } from "@/components/ui/boton";
import {
  conversion, etiquetaFuente, filtrosAQuery, hoyMty, leerFiltros, obtenerEstadisticas, periodos,
  type Desglose, type Kpis,
} from "@/lib/datos/estadisticas";
import { opcionesVacante } from "@/lib/datos/portal";
import { etiquetaEtapa, formatearFecha, ordenEtapas, type Estatus } from "@/lib/formato";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: "Estadísticas" };

const numero = new Intl.NumberFormat("es-MX");
const pct = new Intl.NumberFormat("es-MX", { style: "percent", maximumFractionDigits: 1 });
const dec = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 1 });
const fmtPct = (v: number | null) => (v === null ? "—" : pct.format(v));

function Delta({ actual, anterior, menosEsMejor = false, formato = "numero" }: { actual: number | null; anterior: number | null; menosEsMejor?: boolean; formato?: "numero" | "puntos" }) {
  if (actual === null || anterior === null) return <span className="text-xs text-gris-500">Sin periodo anterior comparable</span>;
  const dif = actual - anterior;
  if (Math.abs(dif) < 1e-9) return <span className="inline-flex items-center gap-1 text-xs text-gris-600"><Minus aria-hidden className="size-3.5" />Igual que el periodo anterior</span>;
  const bueno = menosEsMejor ? dif < 0 : dif > 0;
  const Icono = dif > 0 ? ArrowUpRight : ArrowDownRight;
  const texto = formato === "puntos"
    ? `${dif > 0 ? "+" : "−"}${dec.format(Math.abs(dif * 100))} pts`
    : anterior === 0 ? `${dif > 0 ? "+" : "−"}${numero.format(Math.abs(dif))}` : `${dif > 0 ? "+" : "−"}${pct.format(Math.abs(dif / anterior))}`;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${bueno ? "text-exito" : "text-error"}`}>
      <Icono aria-hidden className="size-3.5" />{texto}<span className="sr-only font-normal text-gris-600 sm:not-sr-only">vs. periodo anterior</span>
    </span>
  );
}

function Tile({ etiqueta, valor, children }: { etiqueta: string; valor: string; children?: React.ReactNode }) {
  return (
    <li className="min-w-0 rounded-2xl bg-white p-3.5 ring-1 ring-gris-200 sm:p-4">
      <p className="text-xs text-gris-600 sm:text-sm">{etiqueta}</p>
      <p className="mt-1 text-2xl font-bold text-noche sm:text-3xl">{valor}</p>
      <div className="mt-1 min-h-5">{children}</div>
    </li>
  );
}

function filas(lista: Desglose[], nombre: (c: string) => string = (c) => c, conVistas = true): FilaBarra[] {
  return lista.map((d) => ({
    nombre: nombre(d.clave),
    valor: d.postulaciones,
    detalle: [
      ...(conVistas ? [{ etiqueta: "Vistas", valor: numero.format(d.vistas ?? 0) }, { etiqueta: "Conversión", valor: fmtPct(conversion(d.postulaciones, d.vistas ?? 0)) }] : []),
      { etiqueta: "Contrataciones", valor: numero.format(d.contratados) },
      ...(d.dias_para_cubrir !== undefined ? [{ etiqueta: "Días para cubrir", valor: d.dias_para_cubrir === null ? "—" : dec.format(d.dias_para_cubrir) }] : []),
    ],
  }));
}

function TablaDesglose({ titulo, lista, nombre = (c: string) => c, conVistas = true }: { titulo: string; lista: Desglose[]; nombre?: (c: string) => string; conVistas?: boolean }) {
  if (!lista.length) return null;
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold text-navy-600">Ver como tabla</summary>
      <div className="mt-2 overflow-x-auto rounded-lg ring-1 ring-gris-200">
        <table className="w-full text-left">
          <caption className="sr-only">{titulo}</caption>
          <thead className="bg-gris-50 text-xs text-gris-600"><tr>
            <th className="px-3 py-1.5">Nombre</th>
            {conVistas && <th className="px-3 py-1.5 text-right">Vistas</th>}
            <th className="px-3 py-1.5 text-right">Postulaciones</th>
            {conVistas && <th className="px-3 py-1.5 text-right">Conversión</th>}
            <th className="px-3 py-1.5 text-right">Contrataciones</th>
          </tr></thead>
          <tbody className="divide-y divide-gris-100 tabular-nums">
            {lista.map((d) => (
              <tr key={d.clave}>
                <td className="px-3 py-1">{nombre(d.clave)}</td>
                {conVistas && <td className="px-3 py-1 text-right">{numero.format(d.vistas ?? 0)}</td>}
                <td className="px-3 py-1 text-right">{numero.format(d.postulaciones)}</td>
                {conVistas && <td className="px-3 py-1 text-right">{fmtPct(conversion(d.postulaciones, d.vistas ?? 0))}</td>}
                <td className="px-3 py-1 text-right">{numero.format(d.contratados)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default async function Estadisticas({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const s = await requerirStaff("/portal/estadisticas");
  const f = leerFiltros(await searchParams);
  const [e, opciones] = await Promise.all([obtenerEstadisticas(s.sb, f), opcionesVacante(s.sb)]);
  const k: Kpis = e.kpis, ka: Kpis = e.kpis_anterior;
  const conv = conversion(k.postulaciones, k.vistas), convAnt = conversion(ka.postulaciones, ka.vistas);
  const q = filtrosAQuery(f);
  const rango = `${formatearFecha(`${f.desde}T12:00:00`)} – ${formatearFecha(`${f.hasta}T12:00:00`)}`;
  const embudo: FilaBarra[] = ordenEtapas.filter((x) => x !== "descartado").map((et) => ({
    nombre: etiquetaEtapa[et], valor: e.embudo[et] ?? 0, detalle: [],
  }));

  return (
    <>
      <TituloPortal
        titulo="Estadísticas"
        descripcion={<>Del <b className="font-semibold text-gris-800">{rango}</b>. Las vistas cuentan una por persona cada 30 minutos.</>}
        acciones={<>
          <a href={`/portal/estadisticas/exportar?${q}&formato=xlsx`} className={clasesBoton("contorno", "sm")}><FileSpreadsheet aria-hidden className="size-4" />Excel</a>
          <a href={`/portal/estadisticas/exportar?${q}&formato=csv`} className={clasesBoton("contorno", "sm")}><Download aria-hidden className="size-4" />CSV</a>
        </>}
      />
      <FiltrosEstadisticas {...f} hoy={hoyMty()} periodos={periodos.map(({ clave, etiqueta }) => ({ clave, etiqueta }))} areas={opciones.areas} reclutadores={opciones.reclutadores} />

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-6">
        <Tile etiqueta="Vistas de vacantes" valor={numero.format(k.vistas)}><Delta actual={k.vistas} anterior={ka.vistas} /></Tile>
        <Tile etiqueta="Postulaciones" valor={numero.format(k.postulaciones)}><Delta actual={k.postulaciones} anterior={ka.postulaciones} /></Tile>
        <Tile etiqueta="Conversión (vista → postulación)" valor={fmtPct(conv)}><Delta actual={conv} anterior={convAnt} formato="puntos" /></Tile>
        <Tile etiqueta="Contrataciones" valor={numero.format(k.contratados)}><Delta actual={k.contratados} anterior={ka.contratados} /></Tile>
        <Tile etiqueta="Días promedio para cubrir" valor={k.dias_para_cubrir === null ? "—" : dec.format(k.dias_para_cubrir)}>
          {k.dias_para_cubrir === null ? <span className="text-xs text-gris-500">Sin contrataciones en el periodo</span> : <Delta actual={k.dias_para_cubrir} anterior={ka.dias_para_cubrir} menosEsMejor />}
        </Tile>
        <Tile etiqueta="Vacantes publicadas hoy" valor={numero.format(e.publicadas_ahora)}>
          <span className="text-xs text-gris-600">{numero.format(k.iniciadas)} postulaciones iniciadas</span>
        </Tile>
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel><SerieTiempo titulo="Vistas de vacantes" unidad="vistas" agrupacion={e.agrupacion} puntos={e.serie.map((p) => ({ f: p.f, v: p.vistas }))} /></Panel>
        <Panel><SerieTiempo titulo="Postulaciones" unidad="postulaciones" agrupacion={e.agrupacion} puntos={e.serie.map((p) => ({ f: p.f, v: p.postulaciones }))} /></Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel titulo="Etapa actual de las postulaciones del periodo">
          <Barras filas={embudo} unidad="postulaciones" />
          <p className="mt-3 text-xs text-gris-600">Descartadas: {numero.format(e.embudo.descartado ?? 0)}.</p>
        </Panel>
        <Panel titulo="Postulaciones por fuente (UTM)">
          <Barras filas={filas(e.por_fuente, (c) => etiquetaFuente[c] ?? c)} unidad="postulaciones" />
          <TablaDesglose titulo="Por fuente" lista={e.por_fuente} nombre={(c) => etiquetaFuente[c] ?? c} />
        </Panel>
        <Panel titulo="Postulaciones por área">
          <Barras filas={filas(e.por_area)} unidad="postulaciones" />
          <TablaDesglose titulo="Por área" lista={e.por_area} />
        </Panel>
        <Panel titulo="Postulaciones por ciudad">
          <Barras filas={filas(e.por_ciudad)} unidad="postulaciones" />
          <TablaDesglose titulo="Por ciudad" lista={e.por_ciudad} />
        </Panel>
        <Panel titulo="Postulaciones por universidad">
          <Barras filas={filas(e.por_universidad, undefined, false)} unidad="postulaciones" />
          <TablaDesglose titulo="Por universidad" lista={e.por_universidad} conVistas={false} />
        </Panel>
        <Panel titulo="Postulaciones por reclutadora">
          <Barras filas={filas(e.por_reclutador)} unidad="postulaciones" />
          <TablaDesglose titulo="Por reclutadora" lista={e.por_reclutador} />
        </Panel>
      </div>

      <h2 className="mb-3 mt-8 text-xl">Por vacante</h2>
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gris-200">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="bg-gris-50 text-xs uppercase tracking-wide text-gris-600"><tr>
            <th className="px-4 py-3">Vacante</th><th className="px-4 py-3">Estatus</th><th className="px-4 py-3">Reclutadora</th>
            <th className="px-4 py-3 text-right">Vistas</th><th className="px-4 py-3 text-right">Postulaciones</th>
            <th className="px-4 py-3 text-right">Conversión</th><th className="px-4 py-3 text-right">Contrat.</th><th className="px-4 py-3 text-right">Días p/cubrir</th>
          </tr></thead>
          <tbody className="divide-y divide-gris-200 tabular-nums">
            {e.vacantes.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gris-600">Sin vacantes con actividad en este periodo.</td></tr>}
            {e.vacantes.map((v) => (
              <tr key={v.id}>
                <td className="px-4 py-2.5"><Link href={`/portal/vacantes/${v.id}`} className="font-semibold text-navy no-underline hover:underline">{v.titulo}</Link><p className="text-xs text-gris-600">{v.area ?? "Sin área"} · {v.ciudad}</p></td>
                <td className="px-4 py-2.5"><InsigniaEstatus estatus={v.estatus as Estatus} /></td>
                <td className="px-4 py-2.5 text-gris-700">{v.reclutador || "—"}</td>
                <td className="px-4 py-2.5 text-right">{numero.format(v.vistas)}</td>
                <td className="px-4 py-2.5 text-right font-semibold text-noche">{numero.format(v.postulaciones)}</td>
                <td className="px-4 py-2.5 text-right">{fmtPct(conversion(v.postulaciones, v.vistas))}</td>
                <td className="px-4 py-2.5 text-right">{numero.format(v.contratados)}</td>
                <td className="px-4 py-2.5 text-right">{v.dias_para_cubrir === null ? "—" : dec.format(v.dias_para_cubrir)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-gris-600">“Días para cubrir” = de la publicación a la primera contratación. Conversión = postulaciones ÷ vistas.</p>
    </>
  );
}
