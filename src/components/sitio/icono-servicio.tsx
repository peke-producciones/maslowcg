import { GraduationCap, Presentation, Search, Users } from "lucide-react";
import type { Servicio } from "@/content/sitio";

const iconos = { busqueda: Search, practicantes: GraduationCap, capacitacion: Presentation, coaching: Users };

export function IconoServicio({ icono, className }: { icono: Servicio["icono"]; className?: string }) {
  const I = iconos[icono];
  return <I aria-hidden strokeWidth={1.5} className={className} />;
}
