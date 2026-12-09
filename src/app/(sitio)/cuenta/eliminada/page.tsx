import type { Metadata } from "next";
import { TarjetaCuenta } from "@/components/cuenta/tarjeta-cuenta";
import { BotonEnlace } from "@/components/ui/boton";

export const metadata: Metadata = { title: "Cuenta eliminada", robots: { index: false } };

export default function CuentaEliminada() {
  return (
    <TarjetaCuenta titulo="Su cuenta fue eliminada" subtitulo="Borramos su perfil, su CV y su historial de postulaciones. Gracias por haber confiado en Maslow.">
      <BotonEnlace href="/" variante="contorno">Ir al inicio</BotonEnlace>
    </TarjetaCuenta>
  );
}
