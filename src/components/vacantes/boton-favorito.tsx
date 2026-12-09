"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { alternarFavorito, estadoFavorito } from "@/app/(sitio)/candidato/acciones";
import { cn } from "@/lib/cn";

/** Guardar vacante. Si no hay sesión, lleva a iniciar sesión y regresa. */
export function BotonFavorito({ vacanteId, inicial, compacto, className }: { vacanteId: string; inicial?: boolean; compacto?: boolean; className?: string }) {
  const [guardada, setGuardada] = useState(Boolean(inicial));
  const [pendiente, iniciar] = useTransition();
  const router = useRouter();
  const ruta = usePathname();

  useEffect(() => {
    if (inicial !== undefined) return;
    let vivo = true;
    estadoFavorito(vacanteId).then((r) => vivo && setGuardada(r.guardada)).catch(() => {});
    return () => { vivo = false; };
  }, [vacanteId, inicial]);

  const clic = () => iniciar(async () => {
    const r = await alternarFavorito(vacanteId);
    if ("ingresar" in r) router.push(`/cuenta/ingresar?siguiente=${encodeURIComponent(ruta)}`);
    else setGuardada(r.guardada);
  });

  const I = guardada ? BookmarkCheck : Bookmark;
  return (
    <button type="button" onClick={clic} disabled={pendiente} aria-pressed={guardada}
      className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl font-semibold text-navy ring-1 ring-gris-300 transition-colors hover:bg-gris-50 disabled:opacity-60",
        compacto ? "size-11 bg-white" : "px-4", guardada && "bg-cian-50 ring-cian", className)}>
      <I aria-hidden className={cn("size-5", guardada && "text-azul")} />
      {compacto ? <span className="sr-only">{guardada ? "Quitar de guardadas" : "Guardar vacante"}</span> : guardada ? "Guardada" : "Guardar"}
    </button>
  );
}
