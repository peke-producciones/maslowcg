import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Sombras propias del tema (ver globals.css) para que se fusionen como las de Tailwind.
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ["tarjeta", "elevada"] } },
});

/** Une clases y resuelve conflictos de Tailwind (la última gana). */
export const cn = (...v: ClassValue[]) => twMerge(clsx(v));
