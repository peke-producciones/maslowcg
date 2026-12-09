import { useId } from "react";
import { cn } from "@/lib/cn";

const control =
  "block w-full rounded-xl border border-gris-300 bg-white px-3.5 py-2.5 text-[0.95rem] text-gris-800 placeholder:text-gris-400 shadow-xs transition-colors hover:border-gris-400 focus:border-azul focus:outline-none focus-visible:outline-3 focus-visible:outline-azul focus-visible:outline-offset-0 aria-[invalid=true]:border-error disabled:bg-gris-50";

type Base = { etiqueta: string; ayuda?: string; error?: string; opcional?: boolean; className?: string };

function Envoltura({ id, etiqueta, ayuda, error, opcional, className, children }: Base & { id: string; children: React.ReactNode }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold text-gris-800">
        {etiqueta}
        {opcional && <span className="ml-1 font-normal text-gris-500">(opcional)</span>}
      </label>
      {children}
      {ayuda && !error && <p id={`${id}-ayuda`} className="text-xs text-gris-500">{ayuda}</p>}
      {error && <p id={`${id}-error`} className="text-sm font-medium text-error" role="alert">{error}</p>}
    </div>
  );
}

function aria(id: string, ayuda?: string, error?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined,
  } as const;
}

export function Campo({ etiqueta, ayuda, error, opcional, className, id: idProp, ...props }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Envoltura {...{ id, etiqueta, ayuda, error, opcional, className }}>
      <input id={id} className={control} {...aria(id, ayuda, error)} {...props} />
    </Envoltura>
  );
}

export function AreaTexto({ etiqueta, ayuda, error, opcional, className, id: idProp, ...props }: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Envoltura {...{ id, etiqueta, ayuda, error, opcional, className }}>
      <textarea id={id} className={cn(control, "min-h-28")} {...aria(id, ayuda, error)} {...props} />
    </Envoltura>
  );
}

export function Selector({ etiqueta, ayuda, error, opcional, className, id: idProp, children, ...props }: Base & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Envoltura {...{ id, etiqueta, ayuda, error, opcional, className }}>
      <select id={id} className={cn(control, "appearance-auto pr-8")} {...aria(id, ayuda, error)} {...props}>
        {children}
      </select>
    </Envoltura>
  );
}

export function Casilla({ etiqueta, error, className, id: idProp, ...props }: { etiqueta: React.ReactNode; error?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 rounded border-gris-400 accent-navy"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        <label htmlFor={id} className="text-sm leading-snug text-gris-700">{etiqueta}</label>
      </div>
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-medium text-error" role="alert">{error}</p>}
    </div>
  );
}

/** Grupo de opciones múltiples (casillas) con leyenda accesible. */
export function GrupoOpciones({ leyenda, nombre, opciones, seleccion = [], tipo = "checkbox", error, ayuda }: {
  leyenda: string; nombre: string; opciones: { valor: string; etiqueta: string }[];
  seleccion?: string[]; tipo?: "checkbox" | "radio"; error?: string; ayuda?: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-gris-800">{leyenda}</legend>
      {ayuda && <p className="text-xs text-gris-500">{ayuda}</p>}
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <label key={o.valor} className="relative cursor-pointer">
            <input type={tipo} name={nombre} value={o.valor} defaultChecked={seleccion.includes(o.valor)} className="peer sr-only" />
            <span className="inline-flex min-h-10 items-center rounded-full border border-gris-300 bg-white px-4 text-sm text-gris-700 transition-colors peer-checked:border-navy peer-checked:bg-navy peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-azul peer-focus-visible:outline-offset-2 hover:border-gris-400">
              {o.etiqueta}
            </span>
          </label>
        ))}
      </div>
      {error && <p className="text-sm font-medium text-error" role="alert">{error}</p>}
    </fieldset>
  );
}
