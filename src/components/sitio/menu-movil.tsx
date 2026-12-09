"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { clasesBoton } from "@/components/ui/boton";
import { navegacion } from "./navegacion";

export function MenuMovil() {
  const [abierto, setAbierto] = useState(false);
  const pathname = usePathname();
  const boton = useRef<HTMLButtonElement>(null);

  // Cerrar el menú al cambiar de página (ajuste de estado durante el render, sin efecto).
  const [rutaPrevia, setRutaPrevia] = useState(pathname);
  if (rutaPrevia !== pathname) {
    setRutaPrevia(pathname);
    setAbierto(false);
  }
  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setAbierto(false); boton.current?.focus(); } };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [abierto]);

  return (
    <div className="lg:hidden">
      <button
        ref={boton}
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-controls="menu-movil"
        className="inline-flex size-11 items-center justify-center rounded-xl text-navy hover:bg-gris-100"
      >
        {abierto ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
        <span className="sr-only">{abierto ? "Cerrar menú" : "Abrir menú"}</span>
      </button>
      {abierto && (
        <nav id="menu-movil" aria-label="Menú principal" className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-gris-200 bg-white px-4 pb-10 pt-4">
          <ul className="space-y-1">
            {navegacion.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined}
                  className="flex min-h-12 items-center rounded-xl px-3 text-lg font-semibold text-navy no-underline hover:bg-gris-50 aria-[current=page]:bg-cian-50">
                  {n.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-3">
            <Link href="/vacantes" className={clasesBoton("acento", "lg")}>Busco prácticas o empleo</Link>
            <Link href="/contacto" className={clasesBoton("primario", "lg")}>Busco talento / cotizar</Link>
            <Link href="/cuenta" className={clasesBoton("contorno", "lg")}>Mi cuenta</Link>
          </div>
        </nav>
      )}
    </div>
  );
}
