import type { Metadata } from "next";
import Link from "next/link";
import { FormRecuperar } from "@/components/cuenta/formularios";
import { TarjetaCuenta } from "@/components/cuenta/tarjeta-cuenta";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false } };

export default function Recuperar() {
  return (
    <TarjetaCuenta titulo="Recuperar contraseña" subtitulo="Escriba su correo y le enviaremos un código para crear una contraseña nueva."
      pie={<Link href="/cuenta/ingresar" className="font-semibold">Volver a iniciar sesión</Link>}>
      <FormRecuperar />
    </TarjetaCuenta>
  );
}
