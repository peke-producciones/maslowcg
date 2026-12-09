import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { FormularioCv } from "@/components/candidato/formulario-cv";
import { FormularioPerfil } from "@/components/candidato/formulario-perfil";
import { TarjetaPanel } from "@/components/candidato/tarjeta-panel";
import { leerIdiomas } from "@/lib/datos/candidato";
import { formatearFecha } from "@/lib/formato";
import { requerirCandidato } from "@/lib/sesion";

export const metadata: Metadata = { title: "Mi perfil y CV" };

export default async function Perfil() {
  const s = await requerirCandidato("/candidato/perfil");
  const { data: c } = await s.sb.from("candidatos").select("*").eq("id", s.id).single();
  if (!c) throw new Error("Perfil de candidato no encontrado");
  const p = s.perfil;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl">Mi perfil y CV</h1>
      <TarjetaPanel titulo="Currículum (CV)" descripcion="Se envía con cada postulación. Puede reemplazarlo cuando quiera; las postulaciones ya enviadas conservan el CV con el que se enviaron.">
        {c.cv_path && (
          <p className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-gris-50 p-3 text-sm">
            <FileText aria-hidden className="size-5 text-azul" />
            <a href="/candidato/cv" target="_blank" rel="noopener" className="font-semibold">{c.cv_nombre ?? "CV.pdf"}</a>
            {c.cv_actualizado_at && <span className="text-gris-500">· actualizado el {formatearFecha(c.cv_actualizado_at)}</span>}
          </p>
        )}
        <FormularioCv tieneCv={Boolean(c.cv_path)} />
      </TarjetaPanel>
      <TarjetaPanel titulo="Información del perfil" descripcion={<>Correo de la cuenta: <strong>{s.correo}</strong></>}>
        <FormularioPerfil d={{
          nombre: p.nombre, apellidos: p.apellidos, telefono: p.telefono ?? "", whatsapp: p.whatsapp ?? "",
          fecha_nacimiento: c.fecha_nacimiento ?? "", nivel_estudios: c.nivel_estudios ?? "", carrera: c.carrera ?? "",
          universidad: c.universidad ?? "", semestre: c.semestre ? String(c.semestre) : "", ciudad: c.ciudad ?? "", estado: c.estado ?? "",
          linkedin_url: c.linkedin_url ?? "", presentacion: c.presentacion ?? "", habilidades: c.habilidades.join(", "),
          idiomas: leerIdiomas(c.idiomas), busca: c.busca, modalidades: c.modalidades,
        }} />
      </TarjetaPanel>
    </div>
  );
}
