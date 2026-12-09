import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormIngresar } from "@/components/cuenta/formularios";
import { TarjetaCuenta } from "@/components/cuenta/tarjeta-cuenta";
import { Aviso } from "@/components/ui/aviso";
import { env } from "@/lib/env";
import { obtenerSesion, rutaSegura } from "@/lib/sesion";

export const metadata: Metadata = { title: "Iniciar sesión", robots: { index: false } };

export default async function Ingresar({ searchParams }: { searchParams: Promise<{ siguiente?: string; error?: string }> }) {
  const sp = await searchParams;
  const siguiente = rutaSegura(sp.siguiente);
  if (await obtenerSesion()) redirect(siguiente);
  return (
    <TarjetaCuenta titulo="Iniciar sesión" subtitulo="Consulte sus postulaciones y postúlese con un clic."
      pie={<>¿Aún no tiene cuenta? <Link href={`/cuenta/registro${sp.siguiente ? `?siguiente=${encodeURIComponent(siguiente)}` : ""}`} className="font-semibold">Crear cuenta gratis</Link></>}>
      {sp.error === "enlace" && <Aviso tipo="error" className="mb-5">El enlace venció o ya fue usado. Inicie sesión o solicite uno nuevo.</Aviso>}
      <FormIngresar siguiente={siguiente} google={env.googleLogin} />
    </TarjetaCuenta>
  );
}
