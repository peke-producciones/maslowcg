/**
 * Carga vacantes de EJEMPLO (marcadas es_demo) para ver el sitio funcionando
 * antes de importar las reales. Se borran con:  npm run vacantes:demo -- --borrar
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";
import { slugificar } from "../src/lib/slug";

type Demo = {
  titulo: string; area: string; tipo: "practicas" | "servicio_social" | "empleo";
  modalidad: "presencial" | "hibrido" | "remoto"; ciudad: string; estado?: string; horario: string;
  apoyo?: [number, number] | null; empresa: string; resumen: string; actividades: string[];
  requisitos: string[]; prestaciones: string[]; carreras: string[]; reclutadora: "georgina" | "lizbeth"; dias: number;
};

const demos: Demo[] = [
  { titulo: "Practicante de Administración y Negocios Internacionales", area: "administracion", tipo: "practicas", modalidad: "presencial", ciudad: "Apodaca", horario: "Lunes a viernes, 8:00 a 14:00 h", apoyo: [10000, 10000], empresa: "Empresa importante del sector aeronáutico", resumen: "Apoyo al área administrativa en procesos de comercio exterior, control documental y seguimiento a proveedores internacionales.", actividades: ["Captura y control de documentación de importación y exportación", "Seguimiento a órdenes de compra con proveedores", "Elaboración de reportes semanales en Excel", "Apoyo en auditorías internas"], requisitos: ["Estudiante de Administración, Negocios Internacionales o Derecho (6.º semestre en adelante)", "Inglés intermedio", "Excel intermedio", "Disponibilidad de 6 horas diarias"], prestaciones: ["Apoyo económico mensual", "Seguro de accidentes", "Comedor subsidiado", "Posibilidad de contratación"], carreras: ["Administración", "Negocios Internacionales", "Derecho"], reclutadora: "georgina", dias: 2 },
  { titulo: "Practicante de Contabilidad", area: "contabilidad-y-finanzas", tipo: "practicas", modalidad: "presencial", ciudad: "Santa Catarina", horario: "Lunes a viernes, 9:00 a 15:00 h", apoyo: [8000, 8000], empresa: "Despacho contable con más de 20 años de trayectoria", resumen: "Participación en el cierre contable mensual y conciliaciones bancarias de clientes corporativos.", actividades: ["Registro de pólizas contables", "Conciliaciones bancarias", "Apoyo en declaraciones mensuales", "Archivo y digitalización de documentos"], requisitos: ["Estudiante de Contaduría o Finanzas (5.º semestre en adelante)", "Conocimiento básico de CONTPAQi (deseable)", "Excel intermedio"], prestaciones: ["Apoyo económico mensual", "Seguro de accidentes", "Capacitación continua"], carreras: ["Contaduría Pública", "Finanzas"], reclutadora: "lizbeth", dias: 5 },
  { titulo: "Practicante de Recursos Humanos", area: "recursos-humanos", tipo: "practicas", modalidad: "hibrido", ciudad: "Monterrey", horario: "Lunes a viernes, 9:00 a 14:00 h (2 días en casa)", apoyo: [7500, 8500], empresa: "Empresa líder del sector manufacturero", resumen: "Apoyo en reclutamiento, onboarding y actividades de clima laboral.", actividades: ["Publicación y filtrado de vacantes", "Agenda de entrevistas", "Apoyo en programas de bienestar", "Actualización de expedientes"], requisitos: ["Estudiante de Psicología Organizacional, Administración o afín", "Buena comunicación oral y escrita", "Manejo de Office"], prestaciones: ["Apoyo económico mensual", "Esquema híbrido", "Seguro de accidentes"], carreras: ["Psicología", "Administración", "Relaciones Industriales"], reclutadora: "georgina", dias: 1 },
  { titulo: "Practicante de Ingeniería Industrial (Calidad)", area: "calidad-y-mejora-continua", tipo: "practicas", modalidad: "presencial", ciudad: "Apodaca", horario: "Lunes a viernes, 7:00 a 13:00 h", apoyo: [9000, 9500], empresa: "Empresa automotriz de clase mundial", resumen: "Apoyo al departamento de calidad en indicadores, auditorías de proceso y proyectos de mejora continua.", actividades: ["Seguimiento a indicadores de calidad", "Apoyo en auditorías de proceso", "Elaboración de 8D y análisis de causa raíz", "Proyectos Kaizen"], requisitos: ["Estudiante de Ingeniería Industrial, Mecatrónica o afín", "Conocimiento de Core Tools (deseable)", "Inglés intermedio"], prestaciones: ["Apoyo económico mensual", "Transporte de personal", "Comedor"], carreras: ["Ingeniería Industrial", "Mecatrónica"], reclutadora: "lizbeth", dias: 3 },
  { titulo: "Practicante de Desarrollo de Software", area: "tecnologias-de-la-informacion", tipo: "practicas", modalidad: "remoto", ciudad: "Monterrey", horario: "Lunes a viernes, 4 horas diarias (horario flexible)", apoyo: [10000, 12000], empresa: "Empresa de tecnología con clientes en Norteamérica", resumen: "Desarrollo de funcionalidades web en un equipo ágil con mentoría de desarrolladores senior.", actividades: ["Desarrollo de componentes web", "Pruebas automatizadas", "Revisión de código con el equipo", "Documentación técnica"], requisitos: ["Estudiante de Sistemas, Software o afín", "JavaScript o TypeScript", "Git básico", "Inglés intermedio-avanzado"], prestaciones: ["Apoyo económico mensual", "100 % remoto", "Mentoría"], carreras: ["Ingeniería en Sistemas", "Ingeniería de Software"], reclutadora: "georgina", dias: 6 },
  { titulo: "Servicio social en Mercadotecnia Digital", area: "mercadotecnia-y-comunicacion", tipo: "servicio_social", modalidad: "hibrido", ciudad: "San Pedro Garza García", horario: "Lunes a viernes, 4 horas diarias", apoyo: [4000, 4000], empresa: "Organización del sector educativo", resumen: "Apoyo en la creación de contenido para redes sociales y campañas digitales.", actividades: ["Calendario de publicaciones", "Diseño de piezas sencillas en Canva", "Reportes de métricas", "Apoyo en eventos"], requisitos: ["Estudiante de Mercadotecnia, Comunicación o Diseño", "Creatividad y buena ortografía"], prestaciones: ["Apoyo económico", "Liberación de servicio social"], carreras: ["Mercadotecnia", "Comunicación"], reclutadora: "lizbeth", dias: 8 },
  { titulo: "Auxiliar de Logística", area: "cadena-de-suministro-y-logistica", tipo: "empleo", modalidad: "presencial", ciudad: "General Escobedo", horario: "Lunes a viernes, 8:00 a 17:30 h", apoyo: [12500, 14000], empresa: "Operador logístico nacional", resumen: "Control de inventarios, embarques y coordinación con transportistas.", actividades: ["Control de entradas y salidas de almacén", "Programación de embarques", "Seguimiento a transportistas", "Reportes de inventario"], requisitos: ["Carrera trunca o terminada en Logística, Ingeniería Industrial o afín", "Experiencia de 1 año (deseable)", "Manejo de SAP (deseable)"], prestaciones: ["Prestaciones de ley", "Vales de despensa", "Fondo de ahorro"], carreras: ["Logística", "Ingeniería Industrial"], reclutadora: "georgina", dias: 4 },
  { titulo: "Practicante Legal", area: "legal-y-cumplimiento", tipo: "practicas", modalidad: "presencial", ciudad: "Monterrey", horario: "Lunes a viernes, 9:00 a 14:00 h", apoyo: [8000, 8000], empresa: "Corporativo del sector comercial", resumen: "Apoyo al área jurídica corporativa en contratos y cumplimiento regulatorio.", actividades: ["Revisión y control de contratos", "Seguimiento a trámites corporativos", "Investigación jurídica", "Archivo legal"], requisitos: ["Estudiante de Derecho (7.º semestre en adelante)", "Redacción impecable"], prestaciones: ["Apoyo económico mensual", "Seguro de accidentes"], carreras: ["Derecho"], reclutadora: "lizbeth", dias: 10 },
  { titulo: "Servicio social en Diseño Gráfico", area: "diseno-y-comunicacion-visual", tipo: "servicio_social", modalidad: "presencial", ciudad: "Guadalupe", horario: "Lunes a viernes, 4 horas diarias", apoyo: null, empresa: "Asociación civil con presencia estatal", resumen: "Diseño de materiales impresos y digitales para campañas sociales.", actividades: ["Diseño de carteles y publicaciones", "Adaptación de piezas a distintos formatos", "Apoyo en fotografía de eventos"], requisitos: ["Estudiante de Diseño Gráfico o afín", "Adobe Illustrator y Photoshop"], prestaciones: ["Liberación de servicio social", "Constancia de participación"], carreras: ["Diseño Gráfico"], reclutadora: "georgina", dias: 12 },
  { titulo: "Practicante de Ventas", area: "ventas", tipo: "practicas", modalidad: "hibrido", ciudad: "Monterrey", horario: "Lunes a viernes, 9:00 a 15:00 h", apoyo: [7000, 9000], empresa: "Empresa distribuidora de equipo industrial", resumen: "Apoyo al equipo comercial en prospección, cotizaciones y seguimiento a clientes.", actividades: ["Prospección de clientes", "Elaboración de cotizaciones", "Actualización del CRM", "Seguimiento postventa"], requisitos: ["Estudiante de Mercadotecnia, Administración o Ingeniería", "Facilidad de palabra", "Inglés básico"], prestaciones: ["Apoyo económico mensual", "Bono por resultados", "Esquema híbrido"], carreras: ["Mercadotecnia", "Administración"], reclutadora: "lizbeth", dias: 7 },
];

async function main() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const { error: errBorrar } = await sb.from("vacantes").delete().eq("es_demo", true);
  if (errBorrar) throw errBorrar;
  if (process.argv.includes("--borrar")) { console.log("Vacantes demo eliminadas."); return; }

  const { data: areas } = await sb.from("areas").select("id, slug");
  const { data: equipo } = await sb.from("perfiles").select("id, correo").in("rol", ["reclutador", "admin"]);
  const reclutadora = (clave: string) => equipo?.find((p) => p.correo.startsWith(clave))?.id ?? null;

  for (const d of demos) {
    const publicada = new Date(Date.now() - d.dias * 86400000).toISOString();
    const lista = (xs: string[]) => xs.map((x) => `- ${x}`).join("\n");
    const { data: v, error } = await sb.from("vacantes").insert({
      slug: slugificar(d.titulo, d.ciudad), titulo: d.titulo,
      area_id: areas?.find((a) => a.slug === d.area)?.id ?? null,
      tipo: d.tipo, modalidad: d.modalidad, ciudad: d.ciudad, estado: d.estado ?? "Nuevo León",
      horario: d.horario, apoyo_min: d.apoyo?.[0] ?? null, apoyo_max: d.apoyo?.[1] ?? null,
      apoyo_a_convenir: !d.apoyo, descripcion_empresa: d.empresa, resumen: d.resumen,
      actividades: lista(d.actividades), requisitos: lista(d.requisitos), prestaciones: lista(d.prestaciones),
      carreras: d.carreras, reclutador_id: reclutadora(d.reclutadora), estatus: "publicada",
      publicada_at: publicada, es_demo: true,
    }).select("id").single();
    if (error) throw error;
    await sb.from("vacantes_privado").insert({ vacante_id: v.id, empresa_cliente: "DEMO — cliente ficticio", notas: "Vacante de ejemplo." });
  }
  console.log(`✅ ${demos.length} vacantes DEMO cargadas.`);
}

main().catch((e) => { console.error("❌", e.message ?? e); process.exit(1); });
