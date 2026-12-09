export function TituloPortal({ titulo, descripcion, acciones, volver }: { titulo: string; descripcion?: React.ReactNode; acciones?: React.ReactNode; volver?: React.ReactNode }) {
  return (
    <div className="mb-6 space-y-3">
      {volver}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl">{titulo}</h1>
          {descripcion && <div className="mt-1 text-gris-600">{descripcion}</div>}
        </div>
        {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
      </div>
    </div>
  );
}

export function Panel({ titulo, children, className = "", acciones }: { titulo?: string; children: React.ReactNode; className?: string; acciones?: React.ReactNode }) {
  return (
    <section className={`min-w-0 rounded-2xl bg-white p-5 ring-1 ring-gris-200 ${className}`}>
      {(titulo || acciones) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {titulo && <h2 className="text-base font-bold">{titulo}</h2>}
          {acciones}
        </div>
      )}
      {children}
    </section>
  );
}
