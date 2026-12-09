"use client";

import { useActionState } from "react";
import { eliminarCuenta } from "@/app/(sitio)/candidato/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { Campo } from "@/components/ui/campo";
import type { EstadoFormulario } from "@/lib/formularios";

export function FormularioEliminar() {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(eliminarCuenta, {});
  return (
    <form action={accion} className="space-y-4">
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <Campo etiqueta="Para confirmar, escriba ELIMINAR" name="confirmacion" autoComplete="off" error={estado.errores?.confirmacion} className="max-w-xs" />
      <Boton type="submit" variante="peligro" disabled={enviando}>{enviando ? "Eliminando…" : "Eliminar mi cuenta definitivamente"}</Boton>
    </form>
  );
}
