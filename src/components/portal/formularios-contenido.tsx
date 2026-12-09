"use client";

import { useActionState } from "react";
import { guardarAjustes, guardarArticulo, guardarTextos } from "@/app/portal/contenido/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Casilla } from "@/components/ui/campo";
import type { EstadoFormulario } from "@/lib/formularios";

export function FormularioTextos({ textos }: { textos: { clave: string; etiqueta: string; valor: string; largo: boolean }[] }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarTextos, {});
  return (
    <form action={accion} className="space-y-4">
      {textos.map((t) => t.largo
        ? <AreaTexto key={t.clave} etiqueta={t.etiqueta} name={t.clave} rows={3} defaultValue={t.valor} />
        : <Campo key={t.clave} etiqueta={t.etiqueta} name={t.clave} defaultValue={t.valor} />)}
      {estado.mensaje && <Aviso tipo={estado.ok ? "exito" : "error"}>{estado.mensaje}</Aviso>}
      <Boton type="submit" disabled={enviando}>{enviando ? "Guardando…" : "Guardar textos"}</Boton>
    </form>
  );
}

export function FormularioAjustes({ limite, aprobacion, retencion }: { limite: number; aprobacion: boolean; retencion: number }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarAjustes, {});
  return (
    <form action={accion} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Máximo de vacantes publicadas" name="limite_vacantes_activas" type="number" min={1} max={100} defaultValue={limite} />
        <Campo etiqueta="Retención de datos de candidatos inactivos (meses)" name="retencion_meses" type="number" min={6} max={60} defaultValue={retencion} />
      </div>
      <Casilla etiqueta="Las vacantes de reclutadoras requieren aprobación de un administrador antes de publicarse" name="requiere_aprobacion" defaultChecked={aprobacion} />
      {estado.mensaje && <Aviso tipo={estado.ok ? "exito" : "error"}>{estado.mensaje}</Aviso>}
      <Boton type="submit" variante="contorno" disabled={enviando}>Guardar ajustes</Boton>
    </form>
  );
}

export function FormularioArticulo({ a }: { a?: Record<string, string | boolean | null> }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarArticulo, {});
  const v = { ...(a ?? {}), ...(estado.valores ?? {}) } as Record<string, string | boolean | null>;
  const e = estado.errores ?? {};
  const t = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : "");
  return (
    <form action={accion} className="space-y-4">
      {a?.id && <input type="hidden" name="id" value={String(a.id)} />}
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <Campo etiqueta="Título" name="titulo" defaultValue={t("titulo")} error={e.titulo} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo etiqueta="Dirección (slug)" name="slug" opcional defaultValue={t("slug")} ayuda="Se genera del título si lo deja vacío." />
        <Campo etiqueta="Categoría" name="categoria" opcional defaultValue={t("categoria")} />
        <Campo etiqueta="Autor" name="autor" opcional defaultValue={t("autor")} />
      </div>
      <Campo etiqueta="Cargo del autor" name="autor_cargo" opcional defaultValue={t("autor_cargo")} />
      <AreaTexto etiqueta="Resumen" name="resumen" rows={2} maxLength={300} opcional defaultValue={t("resumen")} />
      <AreaTexto etiqueta="Contenido (Markdown)" name="contenido" rows={16} defaultValue={t("contenido")} error={e.contenido}
        ayuda="## Subtítulo, **negritas**, *cursivas*, listas con - y enlaces [texto](https://…)." className="[&_textarea]:font-mono [&_textarea]:text-sm" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Imagen principal" name="imagen" type="file" accept="image/jpeg,image/png,image/webp" opcional error={e.imagen} ayuda="JPG, PNG o WebP, máximo 3 MB." />
        <Campo etiqueta="Descripción de la imagen (texto alternativo)" name="imagen_alt" opcional defaultValue={t("imagen_alt")} />
      </div>
      <Casilla etiqueta="Publicado (visible en el blog)" name="publicado" defaultChecked={Boolean(v.publicado)} />
      <Boton type="submit" disabled={enviando}>{enviando ? "Guardando…" : "Guardar artículo"}</Boton>
    </form>
  );
}
