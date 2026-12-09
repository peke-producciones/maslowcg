import Link from "next/link";
import { Encabezado } from "@/components/sitio/encabezado";
import { Pie } from "@/components/sitio/pie";
import { Hexagono } from "@/components/sitio/panal";
import { BotonEnlace } from "@/components/ui/boton";

export default function NoEncontrada() {
  return (
    <>
      <Encabezado />
      <main id="contenido" className="contenedor flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <Hexagono className="size-20 text-cian"><span className="text-xl font-bold text-navy">404</span></Hexagono>
        <h1 className="mt-6 text-3xl">No encontramos esta página</h1>
        <p className="mt-3 max-w-md text-gris-600">Es posible que el enlace haya cambiado. Puede buscar vacantes o volver al inicio.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <BotonEnlace href="/vacantes">Ver vacantes</BotonEnlace>
          <BotonEnlace href="/" variante="contorno">Ir al inicio</BotonEnlace>
        </div>
        <p className="mt-6 text-sm"><Link href="/contacto">Reportar un enlace roto</Link></p>
      </main>
      <Pie />
    </>
  );
}
