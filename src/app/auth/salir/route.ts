import { NextResponse, type NextRequest } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const sb = await crearClienteServidor();
  await sb.auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL("/", req.nextUrl.origin), 303);
}
