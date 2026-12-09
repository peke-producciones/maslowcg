import Link from "next/link";
import { UserRound } from "lucide-react";
import { Logo } from "./logo";
import { MenuMovil } from "./menu-movil";
import { navegacion } from "./navegacion";
import { clasesBoton } from "@/components/ui/boton";

export function Encabezado() {
  return (
    <header className="sticky top-0 z-50 border-b border-gris-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="contenedor flex h-16 items-center justify-between gap-4 lg:h-20">
        <Logo />
        <nav aria-label="Menú principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navegacion.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="rounded-lg px-3 py-2 text-[0.95rem] font-semibold text-gris-700 no-underline hover:bg-gris-50 hover:text-navy">
                  {n.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/cuenta" className={clasesBoton("fantasma", "md", "hidden sm:inline-flex")}>
            <UserRound aria-hidden className="size-5" />
            Mi cuenta
          </Link>
          <Link href="/contacto" className={clasesBoton("primario", "md", "hidden lg:inline-flex")}>
            Cotizar
          </Link>
          <MenuMovil />
        </div>
      </div>
    </header>
  );
}
