import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { esStaff, obtenerSesion } from "@/lib/sesion";
import { crearClienteAdmin } from "@/lib/supabase/admin";

/** CV de una postulación para el equipo: URL firmada de 2 minutos y registro en bitácora. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ postulacion: string }> }) {
  const { postulacion } = await params;
  const s = await obtenerSesion();
  if (!s || !esStaff(s.perfil.rol)) return NextResponse.redirect(new URL("/cuenta/ingresar?siguiente=/portal", req.nextUrl.origin));
  if (!z.uuid().safeParse(postulacion).success) return new NextResponse("No encontrado", { status: 404 });
  // RLS: solo devuelve la postulación si la persona gestiona esa vacante.
  const { data: p } = await s.sb.from("postulaciones").select("id, cv_path, candidato_id").eq("id", postulacion).maybeSingle();
  if (!p?.cv_path) return new NextResponse("CV no disponible", { status: 404 });
  const { data, error } = await s.sb.storage.from("cvs").createSignedUrl(p.cv_path, 120);
  if (error || !data) return new NextResponse("CV no disponible", { status: 404 });
  await crearClienteAdmin().from("bitacora").insert({
    actor_id: s.id, accion: "ver_cv", entidad: "postulaciones", entidad_id: p.id, detalle: { candidato_id: p.candidato_id },
  });
  return NextResponse.redirect(data.signedUrl);
}
