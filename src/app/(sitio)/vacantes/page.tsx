import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EncabezadoPagina } from "@/components/sitio/encabezado-pagina";
import { FiltrosVacantes } from "@/components/vacantes/filtros-vacantes";
import { TarjetaVacante } from "@/components/vacantes/tarjeta-vacante";
import { BotonEnlace } from "@/components/ui/boton";
import { buscarVacantes, leerFiltros, opcionesFiltros, POR_PAGINA } from "@/lib/datos/vacantes";

export const metadata: Metadata = {
  title: "Vacantes: prácticas profesionales, servicio social y empleo",
  description: "Bolsa de empleo de Maslow Consulting Group: prácticas profesionales, servicio social y primer empleo en Monterrey y todo México. Postúlese en línea.",
  alternates: { canonical: "/vacantes" },
};

export default async function PaginaVacantes({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const filtros = leerFiltros(sp);
  const [{ vacantes, total }, opciones] = await Promise.all([buscarVacantes(filtros), opcionesFiltros()]);
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const pagina = Math.min(filtros.pagina ?? 1, paginas);

  const enlacePagina = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "pagina") p.set(k, v);
    if (n > 1) p.set("pagina", String(n));
    return `/vacantes${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <EncabezadoPagina eyebrow="Bolsa de empleo" titulo="Encuentre su siguiente oportunidad">
        Prácticas profesionales, servicio social y empleo en empresas líderes. Por confidencialidad, el nombre de la empresa se comparte durante el proceso.
      </EncabezadoPagina>
      <div className="contenedor py-8 sm:py-10">
        <div className="-mt-16 rounded-2xl bg-white p-4 shadow-elevada ring-1 ring-gris-200 sm:-mt-20 sm:p-5">
          <FiltrosVacantes areas={opciones.areas} ciudades={opciones.ciudades} total={total} />
        </div>

        <section aria-label="Resultados" className="mt-8">
          {vacantes.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {vacantes.map((v) => <li key={v.id}><TarjetaVacante v={v} encabezado="h2" /></li>)}
            </ul>
          ) : (
            <div className="rounded-2xl bg-gris-50 p-10 text-center ring-1 ring-gris-200">
              <h2 className="text-xl">No encontramos vacantes con esos filtros</h2>
              <p className="mt-2 text-gris-600">Pruebe con otra palabra o quite algún filtro. También puede crear una alerta para recibir vacantes nuevas por correo.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <BotonEnlace href="/vacantes" variante="contorno">Ver todas las vacantes</BotonEnlace>
                <BotonEnlace href="/candidato/alertas">Crear alerta</BotonEnlace>
              </div>
            </div>
          )}
        </section>

        {paginas > 1 && (
          <nav aria-label="Paginación" className="mt-10 flex items-center justify-center gap-2">
            {pagina > 1 && (
              <Link href={enlacePagina(pagina - 1)} className="inline-flex min-h-11 items-center gap-1 rounded-xl px-4 font-semibold text-navy ring-1 ring-gris-300 no-underline hover:bg-gris-50">
                <ChevronLeft aria-hidden className="size-4" /> Anterior
              </Link>
            )}
            <span className="px-3 text-sm text-gris-600">Página {pagina} de {paginas}</span>
            {pagina < paginas && (
              <Link href={enlacePagina(pagina + 1)} className="inline-flex min-h-11 items-center gap-1 rounded-xl px-4 font-semibold text-navy ring-1 ring-gris-300 no-underline hover:bg-gris-50">
                Siguiente <ChevronRight aria-hidden className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
