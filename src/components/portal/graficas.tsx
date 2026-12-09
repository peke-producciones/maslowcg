"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";

const numero = new Intl.NumberFormat("es-MX");
const fechaCorta = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", timeZone: "UTC" });
const fmtFecha = (iso: string) => fechaCorta.format(new Date(`${iso}T00:00:00Z`)).replace(".", "");

/** Ticks "limpios" para el eje Y (0, 5, 10… / 0, 20, 40…). */
function ticksY(max: number) {
  if (max <= 0) return [0, 1];
  const paso0 = max / 4;
  const mag = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((p) => p >= paso0 && Number.isInteger(p)) ?? Math.ceil(paso0);
  const tope = Math.ceil(max / paso) * paso;
  return Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso);
}

type Punto = { f: string; v: number };

/**
 * Serie de tiempo de una sola medida: línea de 2 px con lavado al 10 %, retícula tenue,
 * cruz que sigue al puntero (o a las flechas del teclado) y tabla equivalente.
 */
export function SerieTiempo({ titulo, puntos, agrupacion, unidad }: { titulo: string; puntos: Punto[]; agrupacion: "dia" | "semana"; unidad: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(640);
  const [activo, setActivo] = useState<number | null>(null);
  const idTabla = useId();
  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setAncho(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const alto = 220, m = { arriba: 12, derecha: 12, abajo: 28, izquierda: 40 };
  const w = ancho - m.izquierda - m.derecha, h = alto - m.arriba - m.abajo;
  const max = Math.max(0, ...puntos.map((p) => p.v));
  const ticks = ticksY(max);
  const tope = ticks[ticks.length - 1];
  const x = (i: number) => m.izquierda + (puntos.length <= 1 ? w / 2 : (i / (puntos.length - 1)) * w);
  const y = (v: number) => m.arriba + h - (v / tope) * h;
  const linea = puntos.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  const area = puntos.length ? `${linea}L${x(puntos.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z` : "";
  const nEtiquetas = Math.max(2, Math.min(6, Math.floor(w / 90)));
  const cadaX = Math.max(1, Math.ceil(puntos.length / nEtiquetas));
  const total = puntos.reduce((s, p) => s + p.v, 0);
  const ultimo = puntos.length - 1;

  const mover = (clientX: number) => {
    const r = caja.current?.getBoundingClientRect();
    if (!r || !puntos.length) return;
    const rel = (clientX - r.left - m.izquierda) / w;
    setActivo(Math.max(0, Math.min(ultimo, Math.round(rel * ultimo))));
  };
  const etiquetaPunto = (p: Punto) => (agrupacion === "semana" ? `Semana del ${fmtFecha(p.f)}` : fmtFecha(p.f));
  const a = activo !== null ? puntos[activo] : null;

  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-bold text-navy">{titulo}</span>
        <span className="text-sm text-gris-600">{numero.format(total)} en el periodo · por {agrupacion === "semana" ? "semana" : "día"}</span>
      </figcaption>
      <div
        ref={caja}
        className="relative touch-pan-y rounded-lg outline-offset-2"
        tabIndex={0}
        role="img"
        aria-label={`${titulo}: ${numero.format(total)} en total. Use las flechas para recorrer los valores; la tabla está debajo.`}
        aria-describedby={idTabla}
        onPointerMove={(e) => mover(e.clientX)}
        onPointerDown={(e) => mover(e.clientX)}
        onPointerLeave={() => setActivo(null)}
        onBlur={() => setActivo(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); setActivo((i) => Math.min(ultimo, (i ?? -1) + 1)); }
          if (e.key === "ArrowLeft") { e.preventDefault(); setActivo((i) => Math.max(0, (i ?? ultimo + 1) - 1)); }
          if (e.key === "Escape") setActivo(null);
        }}
      >
        <svg width={ancho} height={alto} className="block max-w-full" aria-hidden>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.izquierda} x2={ancho - m.derecha} y1={y(t)} y2={y(t)} stroke="var(--color-gris-200)" strokeWidth={1} shapeRendering="crispEdges" />
              <text x={m.izquierda - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-gris-600 text-[11px] tabular-nums">{numero.format(t)}</text>
            </g>
          ))}
          {puntos.map((p, i) => (i % cadaX === 0 || i === ultimo) && (i === ultimo || ultimo - i >= cadaX / 2) ? (
            <text key={p.f} x={x(i)} y={alto - 8} textAnchor={i === 0 ? "start" : i === ultimo ? "end" : "middle"} className="fill-gris-600 text-[11px]">{fmtFecha(p.f)}</text>
          ) : null)}
          <path d={area} fill="var(--color-azul)" fillOpacity={0.1} />
          <path d={linea} fill="none" stroke="var(--color-azul)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {puntos.length > 0 && activo === null && (
            <circle cx={x(ultimo)} cy={y(puntos[ultimo].v)} r={4} fill="var(--color-azul)" stroke="white" strokeWidth={2} />
          )}
          {a && activo !== null && (
            <g>
              <line x1={x(activo)} x2={x(activo)} y1={m.arriba} y2={m.arriba + h} stroke="var(--color-gris-400)" strokeWidth={1} shapeRendering="crispEdges" />
              <circle cx={x(activo)} cy={y(a.v)} r={4} fill="var(--color-azul)" stroke="white" strokeWidth={2} />
            </g>
          )}
        </svg>
        {a && activo !== null && (
          <div
            className="pointer-events-none absolute top-1 z-10 rounded-lg bg-white px-3 py-2 text-sm shadow-elevada ring-1 ring-gris-200"
            style={x(activo) > ancho / 2 ? { right: ancho - x(activo) + 10 } : { left: x(activo) + 10 }}
          >
            <p className="text-base font-bold tabular-nums text-noche">{numero.format(a.v)} <span className="text-sm font-normal text-gris-600">{unidad}</span></p>
            <p className="text-xs text-gris-600">{etiquetaPunto(a)}</p>
          </div>
        )}
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-semibold text-navy-600">Ver como tabla</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-lg ring-1 ring-gris-200">
          <table id={idTabla} className="w-full text-left">
            <caption className="sr-only">{titulo}</caption>
            <thead className="sticky top-0 bg-gris-50 text-xs text-gris-600"><tr><th className="px-3 py-1.5">{agrupacion === "semana" ? "Semana del" : "Día"}</th><th className="px-3 py-1.5 text-right">{unidad}</th></tr></thead>
            <tbody className="divide-y divide-gris-100">
              {puntos.map((p) => <tr key={p.f}><td className="px-3 py-1">{fmtFecha(p.f)}</td><td className="px-3 py-1 text-right tabular-nums">{numero.format(p.v)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

export type FilaBarra = { nombre: string; valor: number; detalle: { etiqueta: string; valor: string }[] };

/**
 * Barras horizontales ordenadas (un solo tono): nombre, barra y cifra al final.
 * Al pasar el puntero o enfocar una fila aparece el detalle (vistas, conversión, contratados).
 */
export function Barras({ filas, unidad, vacio = "Sin datos en este periodo.", max: maxFilas = 8 }: { filas: FilaBarra[]; unidad: string; vacio?: string; max?: number }) {
  const [activa, setActiva] = useState<number | null>(null);
  const [todas, setTodas] = useState(false);
  if (!filas.length || filas.every((f) => f.valor === 0)) return <p className="py-6 text-sm text-gris-600">{vacio}</p>;
  const visibles = todas ? filas : filas.slice(0, maxFilas);
  const max = Math.max(...filas.map((f) => f.valor), 1);
  return (
    <div>
      <ul className="space-y-1" aria-label={`Cifras en ${unidad}`}>
        {visibles.map((f, i) => (
          <li
            key={f.nombre}
            tabIndex={0}
            className="relative grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-center gap-x-3 rounded-md px-1 py-1.5 outline-offset-0 hover:bg-gris-50 focus-visible:bg-gris-50 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]"
            onPointerEnter={() => setActiva(i)}
            onPointerLeave={() => setActiva(null)}
            onFocus={() => setActiva(i)}
            onBlur={() => setActiva(null)}
            aria-label={`${f.nombre}: ${numero.format(f.valor)} ${unidad}. ${f.detalle.map((d) => `${d.etiqueta}: ${d.valor}`).join(". ")}`}
          >
            <span className="truncate text-sm text-gris-700" title={f.nombre}>{f.nombre}</span>
            <span className="flex items-center gap-2" aria-hidden>
              <span
                className="h-3 rounded-r-[4px] bg-azul transition-[filter] group-hover:brightness-110"
                style={{ width: `calc(${(f.valor / max) * 100}% - ${(f.valor / max) * 3}rem)`, minWidth: f.valor > 0 ? 2 : 0, filter: activa === i ? "brightness(0.9)" : undefined }}
              />
              <span className="shrink-0 text-sm font-semibold tabular-nums text-noche">{numero.format(f.valor)}</span>
            </span>
            {activa === i && f.detalle.length > 0 && (
              <span className="pointer-events-none absolute right-1 top-full z-10 mt-1 rounded-lg bg-white px-3 py-2 text-sm shadow-elevada ring-1 ring-gris-200" aria-hidden>
                <span className="block font-semibold text-noche">{f.nombre}</span>
                {f.detalle.map((d) => (
                  <span key={d.etiqueta} className="flex justify-between gap-6 text-gris-600"><span>{d.etiqueta}</span><b className="tabular-nums text-noche">{d.valor}</b></span>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
      {filas.length > maxFilas && (
        <button type="button" onClick={() => setTodas((t) => !t)} className="mt-2 text-sm font-semibold text-navy-600 hover:underline">
          {todas ? "Ver menos" : `Ver las ${filas.length}`}
        </button>
      )}
    </div>
  );
}
