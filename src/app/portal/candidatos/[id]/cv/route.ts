import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { esStaff, obtenerSesion } from "@/lib/sesion";
import { crearClienteAdmin } from "@/lib/supabase/admin";

/** CV vigente del candidato (perfil). URL firmada de 2 minutos; queda en bitácora. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await obtenerSesion();
  if (!s || !esStaff(s.perfil.rol)) return NextResponse.redirect(new URL("/cuenta/ingresar?siguiente=/portal", req.nextUrl.origin));
  if (!z.uuid().safeParse(id).success) return new NextResponse("No encontrado", { status: 404 });
  const { data: c } = await s.sb.from("candidatos").select("cv_path").eq("id", id).maybeSingle();
  if (!c?.cv_path) return new NextResponse("CV no disponible", { status: 404 });
  const { data } = await s.sb.storage.from("cvs").createSignedUrl(c.cv_path, 120);
  if (!data) return new NextResponse("CV no disponible", { status: 404 });
  await crearClienteAdmin().from("bitacora").insert({ actor_id: s.id, accion: "ver_cv", entidad: "candidatos", entidad_id: id });
  return NextResponse.redirect(data.signedUrl);
}
