import { cn } from "@/lib/cn";

export function Seccion({ id, eyebrow, titulo, descripcion, children, className, fondo = "blanco", accion }: {
  id?: string; eyebrow?: string; titulo?: string; descripcion?: React.ReactNode; children: React.ReactNode;
  className?: string; fondo?: "blanco" | "gris" | "navy"; accion?: React.ReactNode;
}) {
  const fondos = { blanco: "bg-white", gris: "bg-gris-50", navy: "sobre-oscuro bg-navy text-plata" };
  return (
    <section id={id} aria-labelledby={titulo && id ? `${id}-titulo` : undefined} className={cn("relative py-16 sm:py-24", fondos[fondo], className)}>
      <div className="contenedor relative">
        {(titulo || eyebrow) && (
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              {titulo && <h2 id={id ? `${id}-titulo` : undefined} className={cn("mt-2 text-3xl sm:text-4xl", fondo === "navy" && "text-white")}>{titulo}</h2>}
              {descripcion && <div className={cn("mt-4 text-lg leading-relaxed", fondo === "navy" ? "text-plata" : "text-gris-600")}>{descripcion}</div>}
            </div>
            {accion}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
