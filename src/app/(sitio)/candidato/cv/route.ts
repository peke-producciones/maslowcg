import { NextResponse, type NextRequest } from "next/server";
import { obtenerSesion } from "@/lib/sesion";

/** Abre el CV propio mediante una URL firmada de corta duración. */
export async function GET(req: NextRequest) {
  const s = await obtenerSesion();
  if (!s) return NextResponse.redirect(new URL("/cuenta/ingresar?siguiente=/candidato/perfil", req.nextUrl.origin));
  const { data: c } = await s.sb.from("candidatos").select("cv_path").eq("id", s.id).maybeSingle();
  if (!c?.cv_path) return new NextResponse("Sin CV", { status: 404 });
  const { data, error } = await s.sb.storage.from("cvs").createSignedUrl(c.cv_path, 60);
  if (error || !data) return new NextResponse("No disponible", { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
