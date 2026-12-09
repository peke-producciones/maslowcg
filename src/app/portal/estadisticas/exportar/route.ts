import ExcelJS from "exceljs";
import { respuestaCsv } from "@/lib/csv";
import { conversion, etiquetaFuente, leerFiltros, obtenerEstadisticas, type Desglose } from "@/lib/datos/estadisticas";
import { etiquetaEstatus, etiquetaEtapa, ordenEtapas, type Estatus } from "@/lib/formato";
import { obtenerSesion, esStaff } from "@/lib/sesion";
import { crearClienteAdmin } from "@/lib/supabase/admin";

const r1 = (n: number | null) => (n === null ? null : Math.round(n * 1000) / 1000);
/** Evita que Excel interprete texto como fórmula. */
const t = (v: string | null | undefined) => (v && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v ?? "");

export async function GET(req: Request) {
  const s = await obtenerSesion();
  if (!s || !esStaff(s.perfil.rol)) return new Response("No autorizado", { status: 401 });
  const url = new URL(req.url);
  const f = leerFiltros(Object.fromEntries(url.searchParams));
  const e = await obtenerEstadisticas(s.sb, f);
  const formato = url.searchParams.get("formato") === "xlsx" ? "xlsx" : "csv";
  const base = `estadisticas-maslow-${f.desde}-a-${f.hasta}`;
  await crearClienteAdmin().from("bitacora").insert({
    actor_id: s.id, accion: "exportar", entidad: "estadisticas", detalle: { formato, desde: f.desde, hasta: f.hasta, area: f.area, reclutador: f.reclutador },
  });

  const vacantes = [
    ["Vacante", "Área", "Ciudad", "Estatus", "Reclutadora", "Publicada", "Vistas", "Postulaciones", "Conversión", "Contrataciones", "Días para cubrir"],
    ...e.vacantes.map((v) => [t(v.titulo), t(v.area), t(v.ciudad), etiquetaEstatus[v.estatus as Estatus] ?? v.estatus, t(v.reclutador),
      v.publicada_at?.slice(0, 10) ?? "", v.vistas, v.postulaciones, r1(conversion(v.postulaciones, v.vistas)), v.contratados, v.dias_para_cubrir]),
  ];
  if (formato === "csv") return respuestaCsv(`${base}.csv`, vacantes);

  const libro = new ExcelJS.Workbook();
  libro.creator = "Portal Maslow";
  const hoja = (nombre: string, filas: (string | number | null)[][], anchos: number[], porcentaje: number[] = []) => {
    const h = libro.addWorksheet(nombre, { views: [{ state: "frozen", ySplit: 1 }] });
    h.addRows(filas);
    h.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    h.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF002857" } };
    anchos.forEach((w, i) => { h.getColumn(i + 1).width = w; });
    porcentaje.forEach((c) => { h.getColumn(c).numFmt = "0.0%"; });
  };
  const k = e.kpis, ka = e.kpis_anterior;
  hoja("Resumen", [
    ["Indicador", "Periodo", "Periodo anterior"],
    ["Desde", f.desde, ""], ["Hasta", f.hasta, ""],
    ["Vistas de vacantes", k.vistas, ka.vistas],
    ["Visitantes únicos", k.visitantes, ka.visitantes],
    ["Postulaciones iniciadas", k.iniciadas, ka.iniciadas],
    ["Postulaciones enviadas", k.postulaciones, ka.postulaciones],
    ["Conversión (vista → postulación)", r1(conversion(k.postulaciones, k.vistas)), r1(conversion(ka.postulaciones, ka.vistas))],
    ["Contrataciones", k.contratados, ka.contratados],
    ["Días promedio para cubrir", k.dias_para_cubrir, ka.dias_para_cubrir],
    ["Vacantes publicadas hoy", e.publicadas_ahora, ""],
  ], [36, 16, 18]);
  hoja(e.agrupacion === "semana" ? "Por semana" : "Por día", [["Fecha", "Vistas", "Postulaciones"], ...e.serie.map((p) => [p.f, p.vistas, p.postulaciones])], [14, 12, 14]);
  hoja("Etapas", [["Etapa actual", "Postulaciones"], ...ordenEtapas.map((et) => [etiquetaEtapa[et], e.embudo[et] ?? 0])], [20, 14]);
  const desglose = (nombre: string, lista: Desglose[], etiqueta = (c: string) => c, conVistas = true) =>
    hoja(nombre, [
      conVistas ? ["Nombre", "Vistas", "Postulaciones", "Conversión", "Contrataciones"] : ["Nombre", "Postulaciones", "Contrataciones"],
      ...lista.map((d) => conVistas
        ? [t(etiqueta(d.clave)), d.vistas ?? 0, d.postulaciones, r1(conversion(d.postulaciones, d.vistas ?? 0)), d.contratados]
        : [t(etiqueta(d.clave)), d.postulaciones, d.contratados]),
    ], conVistas ? [34, 10, 14, 12, 15] : [34, 14, 15], conVistas ? [4] : []);
  desglose("Por fuente", e.por_fuente, (c) => etiquetaFuente[c] ?? c);
  desglose("Por área", e.por_area);
  desglose("Por ciudad", e.por_ciudad);
  desglose("Por universidad", e.por_universidad, undefined, false);
  desglose("Por reclutadora", e.por_reclutador);
  hoja("Vacantes", vacantes, [40, 26, 16, 12, 24, 12, 10, 14, 12, 15, 16], [9]);

  const buffer = await libro.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${base}.xlsx"`,
      "cache-control": "no-store",
    },
  });
}
