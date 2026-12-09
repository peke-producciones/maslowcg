import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "@/lib/cn";

const estilos = {
  info: { c: "bg-cian-50 text-navy ring-cian/40", I: Info },
  exito: { c: "bg-[#e7f5ef] text-exito ring-exito/30", I: CircleCheck },
  error: { c: "bg-[#fdecea] text-error ring-error/30", I: CircleAlert },
  pendiente: { c: "bg-plata-100 text-gris-700 ring-gris-300 border-dashed", I: Info },
};

export function Aviso({ tipo = "info", titulo, children, className }: { tipo?: keyof typeof estilos; titulo?: string; children?: React.ReactNode; className?: string }) {
  const { c, I } = estilos[tipo];
  return (
    <div role={tipo === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-xl p-4 text-sm ring-1", c, className)}>
      <I aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="space-y-1">
        {titulo && <p className="font-semibold">{titulo}</p>}
        {children && <div className="leading-relaxed">{children}</div>}
      </div>
    </div>
  );
}

/** Marca visible para contenido que espera información de Maslow. */
export function Pendiente({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-lg border border-dashed border-gris-400 bg-plata-100 px-3 py-1.5 text-sm text-gris-700", className)}>
      <span className="text-xs font-bold uppercase tracking-wide text-gris-600">Pendiente</span>
      <span>{children}</span>
    </span>
  );
}
