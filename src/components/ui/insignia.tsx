import { cn } from "@/lib/cn";

type Tono = "navy" | "cian" | "azul" | "gris" | "exito" | "error" | "contorno" | "plata";
const tonos: Record<Tono, string> = {
  navy: "bg-navy text-white",
  cian: "bg-cian-50 text-navy ring-1 ring-cian/40",
  azul: "bg-azul/10 text-navy ring-1 ring-azul/40",
  gris: "bg-gris-100 text-gris-700",
  exito: "bg-[#e7f5ef] text-exito",
  error: "bg-[#fdecea] text-error",
  contorno: "ring-1 ring-gris-300 text-gris-700",
  plata: "bg-plata-100 text-navy",
};

export function Insignia({ tono = "gris", className, children }: { tono?: Tono; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", tonos[tono], className)}>
      {children}
    </span>
  );
}
