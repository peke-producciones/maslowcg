import Link from "next/link";
import { cn } from "@/lib/cn";

type Variante = "primario" | "acento" | "contorno" | "contorno-claro" | "fantasma" | "peligro";
type Tamano = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 no-underline select-none";

const variantes: Record<Variante, string> = {
  primario: "bg-navy text-white hover:bg-navy-700 active:bg-noche",
  acento: "bg-cian text-noche hover:bg-[#45c8fa] active:bg-[#0fa8e3]",
  contorno: "border-2 border-navy text-navy hover:bg-navy hover:text-white",
  "contorno-claro": "border-2 border-white/80 text-white hover:bg-white hover:text-navy",
  fantasma: "text-navy hover:bg-gris-100",
  peligro: "bg-error text-white hover:bg-[#912018]",
};

const tamanos: Record<Tamano, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-5 text-[0.95rem]",
  lg: "min-h-13 px-7 text-base",
};

export function clasesBoton(variante: Variante = "primario", tamano: Tamano = "md", extra?: string) {
  return cn(base, variantes[variante], tamanos[tamano], extra);
}

type PropsBoton = React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; tamano?: Tamano };

export function Boton({ variante, tamano, className, type = "button", ...props }: PropsBoton) {
  return <button type={type} className={clasesBoton(variante, tamano, className)} {...props} />;
}

type PropsEnlace = React.ComponentProps<typeof Link> & { variante?: Variante; tamano?: Tamano };

export function BotonEnlace({ variante, tamano, className, ...props }: PropsEnlace) {
  return <Link className={clasesBoton(variante, tamano, className)} {...props} />;
}
