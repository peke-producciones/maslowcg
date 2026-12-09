import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { NavCandidato } from "@/components/candidato/nav-candidato";
import { requerirCandidato } from "@/lib/sesion";

export const metadata: Metadata = { title: { default: "Mi cuenta", template: "%s · Mi cuenta · Maslow" }, robots: { index: false, follow: false } };

export default async function LayoutCandidato({ children }: { children: React.ReactNode }) {
  const s = await requerirCandidato();
  return (
    <div className="bg-gris-50">
      <div className="contenedor grid grid-cols-[minmax(0,1fr)] gap-6 py-6 sm:py-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-wide text-gris-500">Hola,</p>
            <p className="truncate text-lg font-bold text-navy">{s.perfil.nombre || s.correo}</p>
          </div>
          <NavCandidato />
          <form action="/auth/salir" method="post" className="hidden lg:block">
            <button className="flex min-h-11 items-center gap-2.5 px-3.5 text-sm font-semibold text-gris-600 hover:text-navy"><LogOut aria-hidden className="size-5" />Cerrar sesión</button>
          </form>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
