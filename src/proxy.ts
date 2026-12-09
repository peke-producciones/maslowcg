import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refresca la sesión de Supabase y hace una verificación optimista de acceso.
 * La autorización real se valida otra vez en cada página y en RLS.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          for (const [k, v] of Object.entries(headers ?? {})) response.headers.set(k, v);
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  const privada = pathname.startsWith("/candidato") || pathname.startsWith("/portal");
  if (privada && !conSesion) {
    const url = request.nextUrl.clone();
    url.pathname = "/cuenta/ingresar";
    url.search = `?siguiente=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/candidato/:path*", "/portal/:path*", "/cuenta/:path*", "/auth/:path*", "/vacantes/:slug/postular"],
};
