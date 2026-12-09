import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, MapPin, Wallet } from "lucide-react";
import { InsigniaEtapa } from "@/components/candidato/insignia-etapa";
import { FormularioPostulacion } from "@/components/vacantes/formulario-postulacion";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnlace } from "@/components/ui/boton";
import { obtenerVacanteFresca } from "@/lib/datos/vacantes";
import { completitud } from "@/lib/datos/candidato";
import { etiquetaModalidad, etiquetaTipo, formatearApoyo, formatearFechaCorta } from "@/lib/formato";
import { esStaff, obtenerSesion } from "@/lib/sesion";

export const metadata: Metadata = { title: "Postularme", robots: { index: false } };

type Props = { params: Promise<{ slug: string }> };

export default async function Postular({ params }: Props) {
  const { slug } = await params;
  const v = await obtenerVacanteFresca(slug);
  if (!v) redirect(`/vacantes/${slug}`);
  const s = await obtenerSesion();
  const aqui = `/vacantes/${slug}/postular`;

  let contenido: React.ReactNode;
  if (!s) {
    contenido = (
      <div className="rounded-2xl bg-white p-6 ring-1 ring-gris-200 sm:p-8">
        <h2 className="text-xl">Para postularse necesita una cuenta</h2>
        <p className="mt-2 text-gris-600">Es gratis y toma menos de un minuto. Guardará su CV para postularse a otras vacantes con un clic y podrá ver el avance de su proceso.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <BotonEnlace href={`/cuenta/registro?siguiente=${encodeURIComponent(aqui)}`} tamano="lg">Crear cuenta y postularme</BotonEnlace>
          <BotonEnlace href={`/cuenta/ingresar?siguiente=${encodeURIComponent(aqui)}`} variante="contorno" tamano="lg">Ya tengo cuenta</BotonEnlace>
        </div>
      </div>
    );
  } else if (esStaff(s.perfil.rol)) {
    contenido = <Aviso tipo="info" titulo="Cuenta del equipo Maslow">Las cuentas del equipo no pueden postularse. Use una cuenta de candidato para probar el flujo.</Aviso>;
  } else {
    const [{ data: previa }, { data: c }] = await Promise.all([
      s.sb.from("postulaciones").select("etapa, created_at").eq("candidato_id", s.id).eq("vacante_id", v.id!).maybeSingle(),
      s.sb.from("candidatos").select("*").eq("id", s.id).single(),
    ]);
    if (previa) {
      contenido = (
        <div className="rounded-2xl bg-white p-6 ring-1 ring-gris-200">
          <p className="flex flex-wrap items-center gap-3 text-lg font-semibold text-navy">Ya se postuló a esta vacante <InsigniaEtapa etapa={previa.etapa} /></p>
          <p className="mt-1 text-gris-600">Enviada el {formatearFechaCorta(previa.created_at)}.</p>
          <BotonEnlace href="/candidato/postulaciones" className="mt-5">Ver mis postulaciones</BotonEnlace>
        </div>
      );
    } else {
      const comp = c ? completitud(s.perfil, c) : null;
      contenido = (
        <div className="space-y-5">
          <div className="rounded-2xl bg-gris-50 p-5 text-sm ring-1 ring-gris-200">
            <p className="font-semibold text-navy">{s.perfil.nombre} {s.perfil.apellidos}</p>
            <p className="text-gris-600">{s.correo}{s.perfil.telefono && ` · ${s.perfil.telefono}`}</p>
            {c?.carrera && <p className="text-gris-600">{c.carrera}{c.universidad && ` · ${c.universidad}`}</p>}
            {comp && comp.porcentaje < 100 && (
              <p className="mt-2">Su perfil está al {comp.porcentaje}%. <Link href={`/candidato/perfil`}>Completarlo</Link> ayuda a que el reclutador le conozca mejor.</p>
            )}
          </div>
          <FormularioPostulacion
            vacante={{ id: v.id!, titulo: v.titulo! }}
            cv={c?.cv_path ? { nombre: c.cv_nombre, fecha: c.cv_actualizado_at ? formatearFechaCorta(c.cv_actualizado_at) : null } : null}
            pideTelefono={!s.perfil.telefono && !s.perfil.whatsapp}
          />
        </div>
      );
    }
  }

  return (
    <div className="bg-gris-50">
      <div className="contenedor max-w-3xl py-8 sm:py-12">
        <Link href={`/vacantes/${slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-navy-600"><ArrowLeft aria-hidden className="size-4" /> Volver a la vacante</Link>
        <p className="eyebrow mt-5">Postulación · {etiquetaTipo[v.tipo!]}</p>
        <h1 className="mt-2 text-2xl sm:text-3xl">{v.titulo}</h1>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gris-600">
          <span className="flex items-center gap-1.5"><MapPin aria-hidden className="size-4 text-azul" />{v.ciudad} · {etiquetaModalidad[v.modalidad!]}</span>
          <span className="flex items-center gap-1.5"><Wallet aria-hidden className="size-4 text-azul" />{formatearApoyo({ apoyo_min: v.apoyo_min, apoyo_max: v.apoyo_max, apoyo_a_convenir: !!v.apoyo_a_convenir, tipo: v.tipo! })}</span>
        </p>
        <div className="mt-8">{contenido}</div>
      </div>
    </div>
  );
}
