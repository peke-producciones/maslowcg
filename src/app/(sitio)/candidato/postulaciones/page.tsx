import type { Metadata } from "next";
import Link from "next/link";
import { retirarPostulacion } from "../acciones";
import { InsigniaEtapa } from "@/components/candidato/insignia-etapa";
import { TarjetaPanel } from "@/components/candidato/tarjeta-panel";
import { BotonEnlace } from "@/components/ui/boton";
import { formatearFecha, ordenEtapas } from "@/lib/formato";
import { requerirCandidato } from "@/lib/sesion";

export const metadata: Metadata = { title: "Postulaciones" };

const pasos = ["recibida", "en_revision", "entrevista", "finalista"] as const;

export default async function Postulaciones() {
  const s = await requerirCandidato("/candidato/postulaciones");
  const { data } = await s.sb.from("postulaciones")
    .select("id, etapa, created_at, updated_at, vacantes(slug, titulo, ciudad, estatus)")
    .eq("candidato_id", s.id).order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl">Mis postulaciones</h1>
        <p className="mt-1 text-gris-600">El equipo de Maslow actualiza el estado de cada proceso. También le avisaremos por correo cuando haya novedades.</p>
      </div>
      {!data?.length ? (
        <TarjetaPanel><div className="text-center"><p className="text-gris-600">Aún no tiene postulaciones.</p><BotonEnlace href="/vacantes" className="mt-4">Ver vacantes</BotonEnlace></div></TarjetaPanel>
      ) : (
        <ul className="space-y-4">
          {data.map((p) => {
            const cerrada = p.etapa === "contratado" || p.etapa === "descartado";
            const idx = ordenEtapas.indexOf(p.etapa);
            return (
              <li key={p.id}>
                <TarjetaPanel>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg">{p.vacantes ? <Link href={`/vacantes/${p.vacantes.slug}`} className="text-navy">{p.vacantes.titulo}</Link> : "Vacante"}</h2>
                      <p className="text-sm text-gris-500">{p.vacantes?.ciudad} · Enviada el {formatearFecha(p.created_at)}</p>
                    </div>
                    <InsigniaEtapa etapa={p.etapa} />
                  </div>
                  {!cerrada && (
                    <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Avance del proceso">
                      {pasos.map((paso, i) => (
                        <li key={paso} className="space-y-1.5">
                          <div className={`h-1.5 rounded-full ${i <= idx ? "bg-azul" : "bg-gris-200"}`} />
                          <p className={`text-xs ${i <= idx ? "font-semibold text-navy" : "text-gris-500"}`}>
                            {["Recibida", "En revisión", "Entrevista", "Finalista"][i]}
                            {i === idx && <span className="sr-only"> (etapa actual)</span>}
                          </p>
                        </li>
                      ))}
                    </ol>
                  )}
                  {cerrada && p.etapa === "descartado" && (
                    <p className="mt-4 text-sm text-gris-600">Este proceso concluyó. Gracias por su interés: le invitamos a postularse a otras vacantes que coincidan con su perfil.</p>
                  )}
                  {p.etapa === "recibida" && (
                    <form action={retirarPostulacion} className="mt-4">
                      <input type="hidden" name="id" value={p.id} />
                      <button className="text-sm font-semibold text-gris-600 underline underline-offset-2 hover:text-error">Retirar postulación</button>
                    </form>
                  )}
                </TarjetaPanel>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
