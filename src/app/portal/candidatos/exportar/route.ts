import { NextResponse, type NextRequest } from "next/server";
import { respuestaCsv } from "@/lib/csv";
import { etiquetaEtapa, etiquetaTipo } from "@/lib/formato";
import { esStaff, obtenerSesion } from "@/lib/sesion";
import { crearClienteAdmin } from "@/lib/supabase/admin";

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Exporta la base de candidatos (con los mismos filtros de la pantalla). Queda en bitácora. */
export async function GET(req: NextRequest) {
  const s = await obtenerSesion();
  if (!s || !esStaff(s.perfil.rol)) return NextResponse.redirect(new URL("/cuenta/ingresar?siguiente=/portal/candidatos", req.nextUrl.origin));
  const sp = req.nextUrl.searchParams;
  let q = s.sb.from("candidatos")
    .select("carrera, universidad, semestre, ciudad, estado, habilidades, busca, cv_path, ultima_actividad_at, created_at, perfiles!inner(nombre, apellidos, correo, telefono, whatsapp, rol), postulaciones(etapa, created_at, vacantes(titulo))")
    .eq("perfiles.rol", "candidato").order("ultima_actividad_at", { ascending: false }).limit(5000);
  const busca = sp.get("busca");
  if (busca && ["practicas", "servicio_social", "empleo"].includes(busca)) q = q.contains("busca", [busca as "practicas"]);
  if (sp.get("cv") === "1") q = q.not("cv_path", "is", null);
  const { data } = await q;
  let lista = data ?? [];
  const texto = sp.get("q");
  if (texto) lista = lista.filter((c) => norm([c.perfiles.nombre, c.perfiles.apellidos, c.perfiles.correo, c.carrera, c.universidad, c.ciudad, ...c.habilidades].filter(Boolean).join(" ")).includes(norm(texto)));
  const etapa = sp.get("etapa");
  if (etapa) lista = lista.filter((c) => c.postulaciones.some((p) => p.etapa === etapa));

  await crearClienteAdmin().from("bitacora").insert({ actor_id: s.id, accion: "exportar", entidad: "candidatos", detalle: { filas: lista.length, filtros: Object.fromEntries(sp) } });

  const filas = [
    ["Nombre", "Apellidos", "Correo", "Teléfono", "WhatsApp", "Carrera", "Universidad", "Semestre", "Ciudad", "Estado", "Busca", "Habilidades", "Tiene CV", "Postulaciones", "Última vacante", "Etapa", "Registrado", "Última actividad"],
    ...lista.map((c) => {
      const ult = [...c.postulaciones].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
      return [c.perfiles.nombre, c.perfiles.apellidos, c.perfiles.correo, c.perfiles.telefono, c.perfiles.whatsapp, c.carrera, c.universidad, c.semestre,
        c.ciudad, c.estado, c.busca.map((b) => etiquetaTipo[b]).join(" / "), c.habilidades.join(" / "), c.cv_path ? "Sí" : "No",
        c.postulaciones.length, ult?.vacantes?.titulo, ult ? etiquetaEtapa[ult.etapa] : "", c.created_at.slice(0, 10), c.ultima_actividad_at.slice(0, 10)];
    }),
  ];
  return respuestaCsv(`candidatos-maslow-${new Date().toISOString().slice(0, 10)}.csv`, filas);
}
