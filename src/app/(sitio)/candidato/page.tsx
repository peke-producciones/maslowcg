import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleCheck, CircleDashed } from "lucide-react";
import { InsigniaEtapa } from "@/components/candidato/insignia-etapa";
import { TarjetaPanel } from "@/components/candidato/tarjeta-panel";
import { Aviso } from "@/components/ui/aviso";
import { BotonEnlace } from "@/components/ui/boton";
import { completitud } from "@/lib/datos/candidato";
import { formatearFechaCorta } from "@/lib/formato";
import { requerirCandidato } from "@/lib/sesion";

export const metadata: Metadata = { title: "Resumen" };

const avisos: Record<string, string> = { contrasena: "Su contraseña se actualizó correctamente." };

export default async function Resumen({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const s = await requerirCandidato();
  const { aviso } = await searchParams;
  const [{ data: c }, { data: postulaciones }, { count: guardadas }] = await Promise.all([
    s.sb.from("candidatos").select("*").eq("id", s.id).single(),
    s.sb.from("postulaciones").select("id, etapa, created_at, vacantes(slug, titulo, ciudad)").eq("candidato_id", s.id).order("created_at", { ascending: false }).limit(5),
    s.sb.from("favoritos").select("vacante_id", { count: "exact", head: true }).eq("candidato_id", s.id),
  ]);
  const comp = c ? completitud(s.perfil, c) : { porcentaje: 0, faltantes: [], listoParaPostular: false };

  return (
    <div className="space-y-6">
      {aviso && avisos[aviso] && <Aviso tipo="exito">{avisos[aviso]}</Aviso>}
      <div>
        <h1 className="text-2xl sm:text-3xl">Hola, {s.perfil.nombre || "bienvenido(a)"}</h1>
        <p className="mt-1 text-gris-600">Aquí puede dar seguimiento a sus postulaciones y mantener su perfil al día.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TarjetaPanel titulo="Su perfil" descripcion={comp.porcentaje === 100 ? "Su perfil está completo." : "Un perfil completo aumenta sus posibilidades."}>
          <div className="flex items-center gap-4">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-gris-100" role="progressbar" aria-valuenow={comp.porcentaje} aria-valuemin={0} aria-valuemax={100} aria-label="Perfil completado">
              <div className="h-full rounded-full bg-azul" style={{ width: `${comp.porcentaje}%` }} />
            </div>
            <span className="font-bold text-navy">{comp.porcentaje}%</span>
          </div>
          {comp.faltantes.length > 0 && (
            <ul className="mt-4 space-y-1.5 text-sm">
              {comp.faltantes.slice(0, 4).map((f) => <li key={f} className="flex items-center gap-2 text-gris-700"><CircleDashed aria-hidden className="size-4 text-gris-400" />{f}</li>)}
            </ul>
          )}
          {comp.porcentaje === 100 && <p className="mt-4 flex items-center gap-2 text-sm text-exito"><CircleCheck aria-hidden className="size-4" />Listo para postularse con un clic</p>}
          <BotonEnlace href="/candidato/perfil" variante={comp.porcentaje === 100 ? "contorno" : "primario"} className="mt-5">
            {comp.porcentaje === 100 ? "Editar perfil" : "Completar perfil"}
          </BotonEnlace>
        </TarjetaPanel>

        <TarjetaPanel titulo="Accesos rápidos">
          <ul className="divide-y divide-gris-200">
            {[
              { href: "/vacantes", t: "Buscar vacantes" },
              { href: "/candidato/favoritos", t: `Vacantes guardadas (${guardadas ?? 0})` },
              { href: "/candidato/alertas", t: "Alertas por correo" },
            ].map((x) => (
              <li key={x.href}><Link href={x.href} className="flex min-h-12 items-center justify-between font-semibold text-navy no-underline hover:text-azul-700">{x.t}<ArrowRight aria-hidden className="size-4" /></Link></li>
            ))}
          </ul>
        </TarjetaPanel>
      </div>

      <TarjetaPanel titulo="Postulaciones recientes" accion={postulaciones?.length ? <Link href="/candidato/postulaciones" className="text-sm font-semibold">Ver todas</Link> : undefined}>
        {postulaciones?.length ? (
          <ul className="divide-y divide-gris-200">
            {postulaciones.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  {p.vacantes ? <Link href={`/vacantes/${p.vacantes.slug}`} className="font-semibold text-navy">{p.vacantes.titulo}</Link> : <span className="font-semibold">Vacante</span>}
                  <p className="text-sm text-gris-500">{p.vacantes?.ciudad} · {formatearFechaCorta(p.created_at)}</p>
                </div>
                <InsigniaEtapa etapa={p.etapa} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center">
            <p className="text-gris-600">Aún no se ha postulado a ninguna vacante.</p>
            <BotonEnlace href="/vacantes" className="mt-4">Ver vacantes</BotonEnlace>
          </div>
        )}
      </TarjetaPanel>
    </div>
  );
}
