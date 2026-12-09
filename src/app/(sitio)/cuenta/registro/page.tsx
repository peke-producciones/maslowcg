import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormRegistro } from "@/components/cuenta/formularios";
import { TarjetaCuenta } from "@/components/cuenta/tarjeta-cuenta";
import { env } from "@/lib/env";
import { obtenerSesion, rutaSegura } from "@/lib/sesion";

export const metadata: Metadata = {
  title: "Crear cuenta de candidato",
  description: "Cree su cuenta gratis en la bolsa de empleo de Maslow: guarde su CV, postúlese con un clic y reciba alertas de vacantes.",
  alternates: { canonical: "/cuenta/registro" },
};

export default async function Registro({ searchParams }: { searchParams: Promise<{ siguiente?: string }> }) {
  const sp = await searchParams;
  const siguiente = rutaSegura(sp.siguiente, "/candidato/perfil");
  if (await obtenerSesion()) redirect(siguiente);
  return (
    <TarjetaCuenta titulo="Crear cuenta" subtitulo="Es gratis. Guarde su CV una vez y postúlese desde su celular."
      pie={<>¿Ya tiene cuenta? <Link href={`/cuenta/ingresar${sp.siguiente ? `?siguiente=${encodeURIComponent(siguiente)}` : ""}`} className="font-semibold">Iniciar sesión</Link></>}>
      <FormRegistro siguiente={siguiente} google={env.googleLogin} />
    </TarjetaCuenta>
  );
}
