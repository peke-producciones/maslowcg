"use client";
import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { IconoLinkedin, IconoWhatsapp } from "@/components/sitio/iconos-redes";

export function Compartir({ url, titulo }: { url: string; titulo: string }) {
  const [copiado, setCopiado] = useState(false);
  const conUtm = (fuente: string) => `${url}?utm_source=${fuente}&utm_medium=compartir`;
  const btn = "inline-flex size-11 items-center justify-center rounded-xl ring-1 ring-gris-300 text-navy hover:bg-gris-50";
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-semibold text-gris-700">Compartir:</span>
      <a className={btn} target="_blank" rel="noopener noreferrer"
        href={`https://wa.me/?text=${encodeURIComponent(`${titulo} — ${conUtm("whatsapp")}`)}`}>
        <IconoWhatsapp className="size-5" /><span className="sr-only">Compartir por WhatsApp</span>
      </a>
      <a className={btn} target="_blank" rel="noopener noreferrer"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(conUtm("linkedin"))}`}>
        <IconoLinkedin className="size-5" /><span className="sr-only">Compartir en LinkedIn</span>
      </a>
      <button type="button" className={btn}
        onClick={async () => { await navigator.clipboard.writeText(url); setCopiado(true); setTimeout(() => setCopiado(false), 2500); }}>
        {copiado ? <Check aria-hidden className="size-5 text-exito" /> : <Link2 aria-hidden className="size-5" />}
        <span className="sr-only">{copiado ? "Enlace copiado" : "Copiar enlace"}</span>
      </button>
      <span aria-live="polite" className="sr-only">{copiado ? "Enlace copiado al portapapeles" : ""}</span>
    </div>
  );
}
