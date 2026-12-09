import type { Metadata } from "next";
import Image from "next/image";
import { Camera } from "lucide-react";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { Seccion } from "@/components/sitio/seccion";
import { Pendiente } from "@/components/ui/aviso";
import { obtenerTextos } from "@/lib/datos/textos";

export const revalidate = 600;
export const metadata: Metadata = {
  title: "Empresa Promotora de Bienestar 2026",
  description: "Maslow Consulting Group fue reconocida como Empresa Promotora de Bienestar 2026 por Factor Wellbeing 360 (Tecmilenio).",
  alternates: { canonical: "/bienestar" },
};

export default async function Bienestar() {
  const t = await obtenerTextos();
  return (
    <>
      <EncabezadoPagina eyebrow="Reconocimiento" titulo="Empresa Promotora de Bienestar 2026" />
      <Seccion>
        <div className="grid items-center gap-12 lg:grid-cols-[18rem_1fr]">
          <div className="mx-auto w-48 lg:w-full">
            {/* Distintivo oficial: no se altera (sin recortes, filtros ni cambios de color). */}
            <Image src="/bienestar/distintivo-fw2026.png" alt="Distintivo Factor Wellbeing 360: Empresa promotora de bienestar 2026" width={495} height={800} className="h-auto w-full" />
          </div>
          <div className="space-y-4 text-lg leading-relaxed text-gris-700">
            <p>{t["bienestar.texto"]}</p>
            <p>Para nosotros, el bienestar de nuestro equipo es el cimiento del servicio que ofrecemos: personas que crecen, se capacitan y trabajan en un entorno sano brindan una mejor experiencia a cada candidato y a cada cliente.</p>
            <Pendiente>Agregar fecha de entrega del distintivo y, si aplica, enlace a la publicación oficial de Factor Wellbeing 360.</Pendiente>
          </div>
        </div>
      </Seccion>
      <Seccion fondo="gris" eyebrow="Galería" titulo="Así vivimos el bienestar en Maslow">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3" aria-label="Galería de fotos (pendiente)">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gris-300 bg-white text-gris-500">
              <Camera aria-hidden className="size-7" />
              <span className="text-xs font-semibold uppercase tracking-wide">Foto pendiente</span>
            </li>
          ))}
        </ul>
      </Seccion>
    </>
  );
}
