/**
 * Importa las vacantes del portal anterior (jobfinderportal) desde una exportación
 * de la base de datos en CSV (phpMyAdmin → Exportar → CSV, con nombres de columna) o JSON.
 *
 *   npm run vacantes:importar -- ruta/vacantes.csv --simular     → solo muestra qué haría
 *   npm run vacantes:importar -- ruta/vacantes.csv               → importa
 *   npm run vacantes:importar -- ruta/vacantes.csv --publicar    → además publica las activas (respeta el límite)
 *
 * Reglas:
 * - Es idempotente: usa el id viejo (legacy_id); volver a correrlo actualiza en lugar de duplicar.
 * - El nombre de la empresa cliente va SOLO a vacantes_privado. Si el texto público lo menciona,
 *   se reemplaza por “la empresa” y la vacante queda en borrador para revisión.
 * - Sin --publicar, las vacantes activas entran como BORRADOR (las reclutadoras las revisan y publican).
 *   Las inactivas entran como CERRADAS: así los enlaces viejos (job_details.php?id=N) siguen llevando
 *   a una página con vacantes similares.
 * - El archivo de exportación NO se sube al repositorio (contiene datos de clientes).
 *
 * [PENDIENTE] Confirmar con la exportación real los nombres de columna (ALIAS) y la tabla de
 * categorías → áreas (CATEGORIAS). Hoy se aceptan los nombres más comunes.
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { slugificar } from "../src/lib/slug";

type Fila = Record<string, string>;

// Nombres de columna aceptados para cada campo (minúsculas, sin acentos).
const ALIAS: Record<string, string[]> = {
  legacy_id: ["id", "job_id", "jobid", "id_vacante"],
  titulo: ["title", "job_title", "jobtitle", "titulo", "puesto", "name"],
  empresa: ["company", "company_name", "empresa", "cliente", "employer"],
  categoria: ["category", "category_id", "cat_id", "categoria", "area", "industry"],
  ciudad: ["location", "city", "ciudad", "job_location", "municipio"],
  estado: ["state", "estado"],
  tipo: ["type", "job_type", "jobtype", "tipo", "employment_type"],
  descripcion: ["description", "job_description", "descripcion", "details", "job_details"],
  requisitos: ["requirements", "requisitos", "qualification", "qualifications", "skills"],
  prestaciones: ["benefits", "prestaciones"],
  horario: ["schedule", "horario", "working_hours", "shift"],
  salario: ["salary", "sueldo", "apoyo", "salary_range", "pay"],
  publicada: ["created_at", "posted_date", "post_date", "date", "fecha", "created", "date_posted"],
  vence: ["expiry_date", "expire_date", "deadline", "last_date", "vence", "closing_date"],
  activa: ["status", "active", "is_active", "estatus", "activa"],
};

// [PENDIENTE] Categoría vieja (texto o id) → slug de área nueva. Ajustar con los datos reales.
const CATEGORIAS: Record<string, string> = {
  administracion: "administracion", "administracion y negocios": "administracion",
  contabilidad: "contabilidad-y-finanzas", finanzas: "contabilidad-y-finanzas",
  "recursos humanos": "recursos-humanos", rh: "recursos-humanos",
  ingenieria: "ingenieria-y-mantenimiento", mantenimiento: "ingenieria-y-mantenimiento", calidad: "calidad-y-mejora-continua",
  produccion: "operaciones", operaciones: "operaciones", manufactura: "operaciones",
  "atencion a clientes": "atencion-a-clientes", "servicio al cliente": "atencion-a-clientes", proyectos: "planeacion-y-proyectos",
  sistemas: "tecnologias-de-la-informacion", ti: "tecnologias-de-la-informacion", it: "tecnologias-de-la-informacion",
  mercadotecnia: "mercadotecnia-y-comunicacion", marketing: "mercadotecnia-y-comunicacion",
  ventas: "ventas", logistica: "cadena-de-suministro-y-logistica", legal: "legal-y-cumplimiento",
  derecho: "legal-y-cumplimiento", diseno: "diseno-y-comunicacion-visual",
};

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** CSV con comillas (RFC 4180); detecta separador , ; o tabulador. */
function leerCsv(texto: string): Fila[] {
  texto = texto.replace(/^﻿/, "");
  const primera = texto.slice(0, texto.indexOf("\n") >>> 0);
  const sep = [",", ";", "\t"].sort((a, b) => primera.split(b).length - primera.split(a).length)[0];
  const filas: string[][] = [];
  let fila: string[] = [], celda = "", comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(celda); celda = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(celda); celda = "";
      if (fila.some((x) => x.trim())) filas.push(fila);
      fila = [];
    } else celda += c;
  }
  if (celda || fila.length) { fila.push(celda); if (fila.some((x) => x.trim())) filas.push(fila); }
  const [cab, ...resto] = filas;
  const claves = cab.map(norm);
  return resto.map((f) => Object.fromEntries(claves.map((k, i) => [k, (f[i] ?? "").trim()])));
}

function leerArchivo(ruta: string): Fila[] {
  const texto = readFileSync(ruta, "utf8");
  if (ruta.toLowerCase().endsWith(".json")) {
    const j = JSON.parse(texto);
    // phpMyAdmin JSON: [{type:"header"},…,{type:"table", data:[…]}]
    const datos: Record<string, unknown>[] = Array.isArray(j) ? (j.find((x) => x?.type === "table")?.data ?? j) : j.data ?? [];
    return datos.map((d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [norm(k), v === null ? "" : String(v).trim()])));
  }
  return leerCsv(texto);
}

const campo = (f: Fila, nombre: string) => {
  for (const a of ALIAS[nombre]) if (f[a] !== undefined && f[a] !== "" && f[a] !== "NULL") return f[a];
  return "";
};

/** HTML del portal viejo → texto con viñetas "- ". */
function aTexto(html: string) {
  return html
    .replace(/<\s*br\s*\/?>/gi, "\n").replace(/<\s*\/p\s*>/gi, "\n\n").replace(/<\s*li[^>]*>/gi, "\n- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .replace(/&([a-z])acute;/gi, (_, l: string) => ({ a: "á", e: "é", i: "í", o: "ó", u: "ú", A: "Á", E: "É", I: "Í", O: "Ó", U: "Ú" })[l] ?? l)
    .replace(/&ntilde;/g, "ñ").replace(/&Ntilde;/g, "Ñ")
    .replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function tipoDe(t: string, titulo: string): "practicas" | "servicio_social" | "empleo" {
  const x = norm(`${t} ${titulo}`);
  if (/servicio social/.test(x)) return "servicio_social";
  if (/practica|practicante|becari|intern/.test(x)) return "practicas";
  return "empleo";
}

function apoyoDe(s: string): { min: number | null; max: number | null } {
  const nums = (s.replace(/,/g, "").match(/\d{3,6}(\.\d+)?/g) ?? []).map(Number).filter((n) => n >= 500 && n <= 200000);
  if (!nums.length) return { min: null, max: null };
  return { min: Math.min(...nums), max: Math.max(...nums) };
}

function fechaDe(s: string) {
  if (!s) return null;
  const d = new Date(/^\d{4}-\d{2}-\d{2}/.test(s) ? s.replace(" ", "T") : s);
  return Number.isNaN(d.getTime()) ? null : d;
}

const activaDe = (s: string) => (s === "" ? true : /^(1|true|active|activa|activo|open|abierta|publicada|si|sí)$/i.test(s.trim()));

async function main() {
  const args = process.argv.slice(2);
  const ruta = args.find((a) => !a.startsWith("--"));
  const simular = args.includes("--simular");
  const publicar = args.includes("--publicar");
  if (!ruta) {
    console.log("Uso: npm run vacantes:importar -- archivo.csv [--simular] [--publicar]");
    process.exit(1);
  }
  const filas = leerArchivo(ruta);
  console.log(`Leídas ${filas.length} filas. Columnas: ${Object.keys(filas[0] ?? {}).join(", ")}`);

  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const [{ data: areas }, { data: ajuste }, { count: publicadas }] = await Promise.all([
    sb.from("areas").select("id, slug, nombre"),
    sb.from("ajustes").select("valor").eq("clave", "limite_vacantes_activas").maybeSingle(),
    sb.from("vacantes").select("id", { count: "exact", head: true }).eq("estatus", "publicada").eq("es_demo", false),
  ]);
  let cupo = Math.max(0, Number(ajuste?.valor ?? 20) - (publicadas ?? 0));
  const sinArea = new Set<string>();
  const resumen = { nuevas: 0, actualizadas: 0, publicadas: 0, borrador: 0, cerradas: 0, revisar: [] as string[], omitidas: 0 };

  // Las más recientes primero: si hay cupo para publicar, se publican esas.
  const ordenadas = filas
    .map((f) => ({ f, fecha: fechaDe(campo(f, "publicada")) }))
    .sort((a, b) => (b.fecha?.getTime() ?? 0) - (a.fecha?.getTime() ?? 0));

  for (const { f, fecha } of ordenadas) {
    const legacy = Number(campo(f, "legacy_id"));
    const titulo = aTexto(campo(f, "titulo")).slice(0, 120);
    if (!Number.isInteger(legacy) || legacy <= 0 || titulo.length < 4) { resumen.omitidas++; continue; }

    const empresa = aTexto(campo(f, "empresa"));
    let descripcion = aTexto(campo(f, "descripcion"));
    let requisitos = aTexto(campo(f, "requisitos"));
    let prestaciones = aTexto(campo(f, "prestaciones"));
    let revisar = false;
    if (empresa.length >= 3) {
      const re = new RegExp(empresa.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      const antes = descripcion + requisitos + prestaciones;
      [descripcion, requisitos, prestaciones] = [descripcion, requisitos, prestaciones].map((t) => t.replace(re, "la empresa"));
      if (antes !== descripcion + requisitos + prestaciones) revisar = true;
    }
    const cat = norm(aTexto(campo(f, "categoria")));
    const areaSlug = CATEGORIAS[cat] ?? areas?.find((a) => norm(a.nombre) === cat || a.slug === cat)?.slug;
    if (cat && !areaSlug) sinArea.add(cat);
    const ciudad = aTexto(campo(f, "ciudad")).split(",")[0].trim() || "Monterrey";
    const { min, max } = apoyoDe(campo(f, "salario"));
    const activa = activaDe(campo(f, "activa"));
    const vence = fechaDe(campo(f, "vence"));
    const vigente = activa && (!vence || vence.getTime() > Date.now());
    const estatus = !vigente ? "cerrada" : publicar && cupo > 0 && !revisar ? "publicada" : "borrador";
    if (estatus === "publicada") cupo--;

    const [resumenTexto, ...restoDesc] = descripcion.split(/\n\s*\n/);
    const datos = {
      legacy_id: legacy, titulo, tipo: tipoDe(campo(f, "tipo"), titulo),
      area_id: areas?.find((a) => a.slug === areaSlug)?.id ?? null,
      ciudad, estado: aTexto(campo(f, "estado")) || "Nuevo León",
      horario: aTexto(campo(f, "horario")) || null,
      apoyo_min: min, apoyo_max: max, apoyo_a_convenir: min === null,
      descripcion_empresa: "Empresa líder en su sector",
      resumen: (resumenTexto ?? "").slice(0, 600) || null,
      actividades: restoDesc.join("\n\n") || null,
      requisitos: requisitos || null, prestaciones: prestaciones || null,
      estatus, publicada_at: estatus === "borrador" ? null : (fecha ?? new Date()).toISOString(),
      cerrada_at: estatus === "cerrada" ? (vence ?? new Date()).toISOString() : null,
      vence_at: vence && vigente ? vence.toISOString().slice(0, 10) : null,
    };

    if (revisar) resumen.revisar.push(`${legacy} · ${titulo} (mencionaba al cliente)`);
    resumen[estatus === "publicada" ? "publicadas" : estatus === "cerrada" ? "cerradas" : "borrador"]++;
    if (simular) continue;

    const { data: existente } = await sb.from("vacantes").select("id, slug, estatus").eq("legacy_id", legacy).maybeSingle();
    let id = existente?.id;
    if (existente) {
      // No se pisa el estatus si el equipo ya la trabajó en el portal nuevo.
      const cambios: Partial<typeof datos> = { ...datos };
      delete cambios.estatus;
      delete cambios.publicada_at;
      const { error } = await sb.from("vacantes").update(existente.estatus === "borrador" || existente.estatus === "cerrada" ? datos : cambios).eq("id", existente.id);
      if (error) throw new Error(`${legacy}: ${error.message}`);
      resumen.actualizadas++;
    } else {
      let slug = slugificar(titulo, ciudad);
      const { count } = await sb.from("vacantes").select("id", { count: "exact", head: true }).eq("slug", slug);
      if (count) slug = `${slug}-${legacy}`;
      const { data: v, error } = await sb.from("vacantes").insert({ ...datos, slug }).select("id").single();
      if (error) throw new Error(`${legacy}: ${error.message}`);
      id = v.id;
      resumen.nuevas++;
    }
    await sb.from("vacantes_privado").upsert({
      vacante_id: id!, empresa_cliente: empresa || null,
      notas: `Importada del portal anterior (id ${legacy}).${revisar ? " Revisar: el texto mencionaba al cliente." : ""}`,
    }, { onConflict: "vacante_id" });
  }

  console.log(simular ? "\nSIMULACIÓN (no se guardó nada)" : "\nImportación terminada");
  console.table({ nuevas: resumen.nuevas, actualizadas: resumen.actualizadas, publicadas: resumen.publicadas, borrador: resumen.borrador, cerradas: resumen.cerradas, omitidas: resumen.omitidas });
  if (resumen.revisar.length) console.log("Revisar antes de publicar:\n  " + resumen.revisar.join("\n  "));
  if (sinArea.size) console.log(`[PENDIENTE] Categorías sin área equivalente (agregar a CATEGORIAS): ${[...sinArea].join(", ")}`);
}

main().catch((e) => { console.error("❌", e.message ?? e); process.exit(1); });
