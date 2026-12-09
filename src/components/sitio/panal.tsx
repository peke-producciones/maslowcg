import { cn } from "@/lib/cn";

/** Motivo de panal: hexágonos de líneas finas (decorativo). */
export function Panal({ className, color = "currentColor", opacidad = 0.18, tamano = 56 }: { className?: string; color?: string; opacidad?: number; tamano?: number }) {
  const w = tamano;
  const id = `panal-${tamano}`;
  // Hexágono "pointy-top" en un mosaico de 2 columnas desplazadas.
  const r = w / Math.sqrt(3);
  const hexPath = (cx: number, cy: number) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
    });
    return `M${pts.join("L")}Z`;
  };
  const tileW = w;
  const tileH = r * 3;
  return (
    <svg aria-hidden="true" focusable="false" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <defs>
        <pattern id={id} width={tileW} height={tileH} patternUnits="userSpaceOnUse">
          <path d={`${hexPath(w / 2, r)} ${hexPath(0, r * 2.5)} ${hexPath(w, r * 2.5)}`} fill="none" stroke={color} strokeWidth="1" strokeOpacity={opacidad} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Hexágono contorneado para íconos. */
export function Hexagono({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <span className={cn("relative inline-flex size-14 items-center justify-center text-navy", className)}>
      <svg aria-hidden="true" viewBox="0 0 56 64" className="absolute inset-0 h-full w-full">
        <path d="M28 2 L54 17 L54 47 L28 62 L2 47 L2 17 Z" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-cian" />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}
