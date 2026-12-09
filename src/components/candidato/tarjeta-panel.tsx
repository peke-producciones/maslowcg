import { cn } from "@/lib/cn";

export function TarjetaPanel({ titulo, descripcion, children, className, accion }: { titulo?: string; descripcion?: React.ReactNode; children: React.ReactNode; className?: string; accion?: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl bg-white p-5 ring-1 ring-gris-200 sm:p-6", className)}>
      {(titulo || accion) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {titulo && <h2 className="text-lg">{titulo}</h2>}
            {descripcion && <p className="mt-1 text-sm text-gris-600">{descripcion}</p>}
          </div>
          {accion}
        </div>
      )}
      {children}
    </section>
  );
}
