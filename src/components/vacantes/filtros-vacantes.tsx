"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Boton } from "@/components/ui/boton";
import { etiquetaModalidad, etiquetaTipo } from "@/lib/formato";

type Props = { areas: { nombre: string; slug: string }[]; ciudades: string[]; total: number };

export function FiltrosVacantes({ areas, ciudades, total }: Props) {
  const router = useRouter();
  const sp = useSearchParams();
  const [pendiente, startTransition] = useTransition();
  const [panel, setPanel] = useState(false);
  const idPanel = useId();

  const activos = ["area", "ciudad", "tipo", "modalidad", "apoyo"].filter((k) => sp.get(k)).length;

  function aplicar(form: HTMLFormElement) {
    const datos = new FormData(form);
    const p = new URLSearchParams();
    for (const [k, v] of datos.entries()) if (typeof v === "string" && v.trim()) p.set(k, v.trim());
    setPanel(false);
    startTransition(() => router.push(`/vacantes${p.size ? `?${p}` : ""}`, { scroll: false }));
  }

  useEffect(() => {
    if (!panel) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPanel(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [panel]);

  const selectCls = "block w-full rounded-xl border border-gris-300 bg-white px-3 py-2.5 text-sm text-gris-800 focus:border-azul";

  return (
    <form
      role="search"
      aria-label="Buscar vacantes"
      onSubmit={(e) => { e.preventDefault(); aplicar(e.currentTarget); }}
      onChange={(e) => { if ((e.target as HTMLElement).tagName === "SELECT" && window.matchMedia("(min-width: 1024px)").matches) aplicar(e.currentTarget); }}
      className="space-y-3"
    >
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Puesto, carrera o palabra clave</span>
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-gris-400" />
          <input
            name="q"
            type="search"
            defaultValue={sp.get("q") ?? ""}
            placeholder="Puesto, carrera o palabra clave"
            className="h-12 w-full rounded-xl border border-gris-300 bg-white pl-11 pr-3 text-base text-gris-800 placeholder:text-gris-400 focus:border-azul"
          />
        </label>
        <Boton type="submit" tamano="lg" className="h-12 px-5" disabled={pendiente}>Buscar</Boton>
      </div>

      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button type="button" onClick={() => setPanel(true)} aria-expanded={panel} aria-controls={idPanel}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gris-300 bg-white px-4 text-sm font-semibold text-navy">
          <SlidersHorizontal aria-hidden className="size-4" /> Filtros{activos ? ` (${activos})` : ""}
        </button>
        <p className="text-sm text-gris-500" aria-live="polite">{pendiente ? "Buscando…" : `${total} ${total === 1 ? "vacante" : "vacantes"}`}</p>
      </div>

      <div
        id={idPanel}
        className={panel
          ? "fixed inset-0 z-50 flex flex-col bg-white p-4 lg:static lg:z-auto lg:p-0"
          : "hidden lg:block"}
        role={panel ? "dialog" : undefined}
        aria-modal={panel ? true : undefined}
        aria-label={panel ? "Filtros" : undefined}
      >
        {panel && (
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <p className="text-lg font-bold text-navy">Filtros</p>
            <button type="button" onClick={() => setPanel(false)} className="inline-flex size-11 items-center justify-center rounded-xl hover:bg-gris-100">
              <X aria-hidden className="size-6" /><span className="sr-only">Cerrar filtros</span>
            </button>
          </div>
        )}
        <div className="grid flex-1 content-start gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-6 lg:overflow-visible">
          <label className="space-y-1 text-sm font-semibold text-gris-700">Área
            <select name="area" defaultValue={sp.get("area") ?? ""} className={selectCls}>
              <option value="">Todas</option>
              {areas.map((a) => <option key={a.slug} value={a.slug}>{a.nombre}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold text-gris-700">Ciudad
            <select name="ciudad" defaultValue={sp.get("ciudad") ?? ""} className={selectCls}>
              <option value="">Todas</option>
              {ciudades.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold text-gris-700">Tipo
            <select name="tipo" defaultValue={sp.get("tipo") ?? ""} className={selectCls}>
              <option value="">Todos</option>
              {Object.entries(etiquetaTipo).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold text-gris-700">Modalidad
            <select name="modalidad" defaultValue={sp.get("modalidad") ?? ""} className={selectCls}>
              <option value="">Todas</option>
              {Object.entries(etiquetaModalidad).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold text-gris-700">Apoyo mínimo
            <select name="apoyo" defaultValue={sp.get("apoyo") ?? ""} className={selectCls}>
              <option value="">Cualquiera</option>
              {[5000, 7000, 8000, 10000, 12000, 15000].map((n) => <option key={n} value={n}>Desde ${n.toLocaleString("es-MX")}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold text-gris-700">Ordenar
            <select name="orden" defaultValue={sp.get("orden") ?? "recientes"} className={selectCls}>
              <option value="recientes">Más recientes</option>
              <option value="apoyo">Mayor apoyo</option>
            </select>
          </label>
        </div>
        {panel && (
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gris-200 pt-4 lg:hidden">
            <Boton variante="contorno" onClick={() => { setPanel(false); router.push("/vacantes"); }}>Limpiar</Boton>
            <Boton type="submit">Ver resultados</Boton>
          </div>
        )}
      </div>
      <div className="hidden items-center justify-between lg:flex">
        <p className="text-sm text-gris-500" aria-live="polite">{pendiente ? "Buscando…" : `${total} ${total === 1 ? "vacante encontrada" : "vacantes encontradas"}`}</p>
        {(activos > 0 || sp.get("q")) && (
          <button type="button" onClick={() => router.push("/vacantes")} className="text-sm font-semibold text-navy-600 underline">Limpiar filtros</button>
        )}
      </div>
    </form>
  );
}
