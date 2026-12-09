import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { FormularioEliminar } from "@/components/candidato/formulario-eliminar";
import { TarjetaPanel } from "@/components/candidato/tarjeta-panel";
import { clasesBoton } from "@/components/ui/boton";
import { responsable } from "@/content/legal";
import { formatearFecha } from "@/lib/formato";
import { requerirCandidato } from "@/lib/sesion";

export const metadata: Metadata = { title: "Privacidad y datos" };

export default async function Privacidad() {
  const s = await requerirCandidato("/candidato/privacidad");
  const { data: c } = await s.sb.from("candidatos").select("consentimiento_at, consentimiento_version").eq("id", s.id).single();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl">Privacidad y datos</h1>
        <p className="mt-1 text-gris-600">Usted controla su información. Consulte el <Link href="/aviso-de-privacidad">aviso de privacidad</Link>.</p>
      </div>
      <TarjetaPanel titulo="Descargar mis datos" descripcion="Obtenga una copia de su perfil, postulaciones, vacantes guardadas y alertas en formato JSON (derecho de acceso).">
        <a href="/candidato/privacidad/exportar" className={clasesBoton("contorno")} download><Download aria-hidden className="size-5" />Descargar mis datos</a>
        {c?.consentimiento_at && (
          <p className="mt-4 text-sm text-gris-500">Aceptó el aviso de privacidad (versión {c.consentimiento_version}) el {formatearFecha(c.consentimiento_at)}.</p>
        )}
      </TarjetaPanel>
      <TarjetaPanel titulo="Corregir mis datos" descripcion="Puede editar su información en cualquier momento.">
        <Link href="/candidato/perfil" className={clasesBoton("contorno")}>Ir a mi perfil</Link>
      </TarjetaPanel>
      <TarjetaPanel titulo="Eliminar mi cuenta" descripcion="Se borrarán su perfil, su CV, sus postulaciones, vacantes guardadas y alertas. Esta acción no se puede deshacer." className="ring-error/30">
        <FormularioEliminar />
        <p className="mt-4 text-sm text-gris-500">¿Dudas sobre sus datos? Escriba a <a href={`mailto:${responsable.correoPrivacidad}`}>{responsable.correoPrivacidad}</a>.</p>
      </TarjetaPanel>
    </div>
  );
}
