import { Pendiente } from "@/components/ui/aviso";

/** Contenedor tipográfico para documentos legales. */
export function DocumentoLegal({ titulo, actualizado, children }: { titulo: string; actualizado: string; children: React.ReactNode }) {
  return (
    <article className="contenedor max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl sm:text-4xl">{titulo}</h1>
      <p className="mt-2 text-sm text-gris-500">Última actualización: {actualizado}</p>
      <div className="mt-4"><Pendiente>Borrador redactado sobre la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20-mar-2025). Debe validarlo un abogado antes del lanzamiento.</Pendiente></div>
      <div className="prosa mt-8 space-y-4 [&_h2]:mt-10 [&_h2]:text-xl [&_li]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1.5">{children}</div>
    </article>
  );
}
