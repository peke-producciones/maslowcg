import { Panal } from "./panal";

/** Encabezado de páginas internas: fondo navy con panal. */
export function EncabezadoPagina({ eyebrow, titulo, children }: { eyebrow?: string; titulo: string; children?: React.ReactNode }) {
  return (
    <section className="sobre-oscuro relative overflow-hidden bg-navy">
      <Panal className="text-cian" opacidad={0.12} />
      <div className="absolute -right-24 -top-24 size-96 rounded-full bg-azul/20 blur-3xl" aria-hidden />
      <div className="contenedor relative py-14 sm:py-20">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl text-3xl text-white sm:text-5xl">{titulo}</h1>
        {children && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-plata">{children}</div>}
      </div>
    </section>
  );
}
