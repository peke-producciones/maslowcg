"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, Briefcase, FileClock, Inbox, LayoutDashboard, Mail, Menu, PenSquare, Users, UsersRound, X } from "lucide-react";
import { cn } from "@/lib/cn";

const enlaces = [
  { href: "/portal", etiqueta: "Inicio", I: LayoutDashboard },
  { href: "/portal/vacantes", etiqueta: "Vacantes", I: Briefcase },
  { href: "/portal/candidatos", etiqueta: "Candidatos", I: UsersRound },
  { href: "/portal/cotizaciones", etiqueta: "Cotizaciones", I: Inbox },
  { href: "/portal/plantillas", etiqueta: "Plantillas de correo", I: Mail },
  { href: "/portal/estadisticas", etiqueta: "Estadísticas", I: BarChart3 },
  { href: "/portal/contenido", etiqueta: "Contenido del sitio", I: PenSquare, admin: true },
  { href: "/portal/usuarios", etiqueta: "Usuarios", I: Users, admin: true },
  { href: "/portal/bitacora", etiqueta: "Bitácora", I: FileClock, admin: true },
];

export function NavPortal({ esAdmin, pendientes }: { esAdmin: boolean; pendientes: { cotizaciones: number } }) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [rutaPrevia, setRutaPrevia] = useState(ruta);
  if (rutaPrevia !== ruta) { setRutaPrevia(ruta); setAbierto(false); }

  const lista = (
    <ul className="space-y-1">
      {enlaces.filter((e) => !e.admin || esAdmin).map(({ href, etiqueta, I }) => {
        const activo = href === "/portal" ? ruta === href : ruta.startsWith(href);
        return (
          <li key={href}>
            <Link href={href} aria-current={activo ? "page" : undefined}
              className={cn("flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold no-underline transition-colors",
                activo ? "bg-white/10 text-white" : "text-plata hover:bg-white/5 hover:text-white")}>
              <I aria-hidden className={cn("size-5", activo && "text-cian")} />
              <span className="flex-1">{etiqueta}</span>
              {href === "/portal/cotizaciones" && pendientes.cotizaciones > 0 && (
                <span className="rounded-full bg-cian px-2 py-0.5 text-xs font-bold text-noche">{pendientes.cotizaciones}<span className="sr-only"> sin atender</span></span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <button type="button" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} aria-controls="nav-portal-movil"
        className="inline-flex size-11 items-center justify-center rounded-xl text-white hover:bg-white/10 lg:hidden">
        {abierto ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
        <span className="sr-only">{abierto ? "Cerrar menú" : "Abrir menú"}</span>
      </button>
      {abierto && (
        <nav id="nav-portal-movil" aria-label="Portal" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-noche p-4 lg:hidden">{lista}</nav>
      )}
      <nav aria-label="Portal" className="hidden lg:block">{lista}</nav>
    </>
  );
}
