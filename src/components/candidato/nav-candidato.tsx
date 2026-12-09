"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Bookmark, FileText, LayoutDashboard, ShieldCheck, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";

const enlaces = [
  { href: "/candidato", etiqueta: "Resumen", I: LayoutDashboard },
  { href: "/candidato/perfil", etiqueta: "Mi perfil y CV", I: UserRound },
  { href: "/candidato/postulaciones", etiqueta: "Postulaciones", I: FileText },
  { href: "/candidato/favoritos", etiqueta: "Guardadas", I: Bookmark },
  { href: "/candidato/alertas", etiqueta: "Alertas", I: Bell },
  { href: "/candidato/privacidad", etiqueta: "Privacidad", I: ShieldCheck },
];

export function NavCandidato() {
  const ruta = usePathname();
  return (
    <nav aria-label="Mi cuenta" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-2 lg:flex-col lg:gap-1">
        {enlaces.map(({ href, etiqueta, I }) => {
          const activo = href === "/candidato" ? ruta === href : ruta.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link href={href} aria-current={activo ? "page" : undefined}
                className={cn("flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold no-underline transition-colors",
                  activo ? "bg-navy text-white" : "bg-white text-gris-700 ring-1 ring-gris-200 hover:text-navy lg:bg-transparent lg:ring-0 lg:hover:bg-white")}>
                <I aria-hidden className="size-5" />{etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
