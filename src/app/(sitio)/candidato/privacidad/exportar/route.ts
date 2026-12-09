import { NextResponse, type NextRequest } from "next/server";
import { obtenerSesion } from "@/lib/sesion";

/** Derecho de acceso: descarga de todos los datos del candidato en JSON. */
export async function GET(req: NextRequest) {
  const s = await obtenerSesion();
  if (!s) return NextResponse.redirect(new URL("/cuenta/ingresar?siguiente=/candidato/privacidad", req.nextUrl.origin));
  const [candidato, postulaciones, favoritos, alertas] = await Promise.all([
    s.sb.from("candidatos").select("*").eq("id", s.id).maybeSingle(),
    s.sb.from("postulaciones").select("id, etapa, mensaje, fuente, created_at, updated_at, vacantes(titulo, ciudad, slug)").eq("candidato_id", s.id),
    s.sb.from("favoritos").select("created_at, vacantes(titulo, slug)").eq("candidato_id", s.id),
    s.sb.from("alertas").select("*").eq("candidato_id", s.id),
  ]);
  const { perfil } = s;
  const datos = {
    generado: new Date().toISOString(),
    responsable: "Maslow Consulting Group",
    cuenta: { correo: s.correo, nombre: perfil.nombre, apellidos: perfil.apellidos, telefono: perfil.telefono, whatsapp: perfil.whatsapp, creada: perfil.created_at },
    perfil: candidato.data,
    postulaciones: postulaciones.data ?? [],
    vacantes_guardadas: favoritos.data ?? [],
    alertas: alertas.data ?? [],
  };
  return new NextResponse(JSON.stringify(datos, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="mis-datos-maslow-${new Date().toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
}
