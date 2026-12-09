import type { Metadata } from "next";
import { FormNuevaContrasena } from "@/components/cuenta/formularios";
import { TarjetaCuenta } from "@/components/cuenta/tarjeta-cuenta";
import { requerirSesion } from "@/lib/sesion";

export const metadata: Metadata = { title: "Nueva contraseña", robots: { index: false } };

export default async function NuevaContrasena({ searchParams }: { searchParams: Promise<{ bienvenida?: string }> }) {
  const s = await requerirSesion("/cuenta/nueva-contrasena");
  const { bienvenida } = await searchParams;
  return (
    <TarjetaCuenta titulo={bienvenida ? `Le damos la bienvenida, ${s.perfil.nombre}` : "Cree su contraseña nueva"}
      subtitulo={bienvenida ? "Defina la contraseña con la que entrará al portal de Maslow." : <>Para la cuenta <strong>{s.correo}</strong>.</>}>
      <FormNuevaContrasena />
    </TarjetaCuenta>
  );
}
