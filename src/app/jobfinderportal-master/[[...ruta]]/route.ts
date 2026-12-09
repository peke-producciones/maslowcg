import { NextResponse, type NextRequest } from "next/server";
import { resolverVacante } from "@/lib/datos/vacantes";

/**
 * Redirecciones 301 del portal de vacantes anterior (/jobfinderportal-master/…).
 * Conserva los QR y enlaces ya compartidos en redes.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ ruta?: string[] }> }) {
  const { ruta = [] } = await params;
  const archivo = (ruta.at(-1) ?? "").toLowerCase();
  const sp = req.nextUrl.searchParams;
  const ir = (destino: string) => NextResponse.redirect(new URL(destino, req.nextUrl.origin), 301);

  switch (archivo) {
    case "job_details.php": {
      const id = Number(sp.get("id"));
      if (Number.isInteger(id) && id > 0) {
        const v = await resolverVacante({ legacy: id }).catch(() => null);
        if (v?.slug) return ir(`/vacantes/${v.slug}`);
      }
      return ir("/vacantes");
    }
    case "job_listing.php": {
      // Las categorías viejas no tienen equivalencia directa [PENDIENTE: tabla category → área].
      const ciudad = sp.get("location")?.trim();
      return ir(ciudad ? `/vacantes?ciudad=${encodeURIComponent(ciudad)}` : "/vacantes");
    }
    case "register.php":
      return ir("/cuenta/registro");
    case "login.php":
      return ir("/cuenta/ingresar");
    case "about.php":
      return ir("/nosotros");
    case "contact.php":
      return ir("/contacto");
    default:
      return ir("/vacantes");
  }
}
