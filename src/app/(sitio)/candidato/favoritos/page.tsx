import type { Metadata } from "next";
import { TarjetaPanel } from "@/components/candidato/tarjeta-panel";
import { BotonFavorito } from "@/components/vacantes/boton-favorito";
import { TarjetaVacante } from "@/components/vacantes/tarjeta-vacante";
import { BotonEnlace } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { requerirCandidato } from "@/lib/sesion";

export const metadata: Metadata = { title: "Vacantes guardadas" };

export default async function Favoritos() {
  const s = await requerirCandidato("/candidato/favoritos");
  const { data } = await s.sb.from("favoritos")
    .select("vacante_id, vacantes(id, slug, titulo, tipo, modalidad, ciudad, estado, apoyo_min, apoyo_max, apoyo_a_convenir, descripcion_empresa, resumen, publicada_at, estatus, es_demo, areas(nombre, slug))")
    .eq("candidato_id", s.id).order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl">Vacantes guardadas</h1>
      {!data?.length ? (
        <TarjetaPanel><div className="text-center"><p className="text-gris-600">Guarde vacantes con el botón “Guardar” para revisarlas después.</p><BotonEnlace href="/vacantes" className="mt-4">Ver vacantes</BotonEnlace></div></TarjetaPanel>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {data.map(({ vacantes: v }) => v && (
            <li key={v.id} className="relative">
              {v.estatus === "publicada" ? (
                <TarjetaVacante v={{ ...v, area_nombre: v.areas?.nombre ?? null, area_slug: v.areas?.slug ?? null }} encabezado="h2" />
              ) : (
                <div className="rounded-2xl bg-white p-5 opacity-80 ring-1 ring-gris-200">
                  <Insignia tono="gris">Ya no disponible</Insignia>
                  <h2 className="mt-2 text-lg">{v.titulo}</h2>
                </div>
              )}
              <div className="absolute right-3 top-3 z-10"><BotonFavorito vacanteId={v.id} inicial compacto /></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
