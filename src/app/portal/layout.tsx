import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/sitio/logo";
import { NavPortal } from "@/components/portal/nav-portal";
import { requerirStaff } from "@/lib/sesion";

export const metadata: Metadata = { title: { default: "Portal Maslow", template: "%s · Portal Maslow" }, robots: { index: false, follow: false } };

export default async function LayoutPortal({ children }: { children: React.ReactNode }) {
  const s = await requerirStaff();
  const { count } = await s.sb.from("contactos").select("id", { count: "exact", head: true }).eq("atendido", false);
  const esAdmin = s.perfil.rol === "admin";
  return (
    <div className="min-h-dvh bg-gris-50 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sobre-oscuro sticky top-0 z-50 flex h-16 items-center justify-between gap-3 bg-noche px-4 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-6 lg:overflow-y-auto lg:px-4 lg:py-6">
        <Link href="/portal" aria-label="Portal Maslow — Inicio" className="inline-flex shrink-0">
          <Logo variante="plata" enlace={false} className="h-9 w-auto lg:h-10" />
        </Link>
        <NavPortal esAdmin={esAdmin} pendientes={{ cotizaciones: count ?? 0 }} />
        <div className="mt-auto hidden space-y-2 border-t border-white/10 pt-4 lg:block">
          <p className="truncate text-sm font-semibold text-white">{s.perfil.nombre} {s.perfil.apellidos}</p>
          <p className="text-xs text-plata">{esAdmin ? "Administrador" : "Reclutador"}</p>
          <Link href="/" className="flex min-h-9 items-center gap-2 text-sm text-plata no-underline hover:text-white"><ExternalLink aria-hidden className="size-4" />Ver sitio</Link>
          <form action="/auth/salir" method="post">
            <button className="flex min-h-9 items-center gap-2 text-sm text-plata hover:text-white"><LogOut aria-hidden className="size-4" />Cerrar sesión</button>
          </form>
        </div>
      </aside>
      <main id="contenido" className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
