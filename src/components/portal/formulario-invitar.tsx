"use client";

import { useActionState } from "react";
import { invitarUsuario } from "@/app/portal/usuarios/acciones";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { Campo, Selector } from "@/components/ui/campo";
import type { EstadoFormulario } from "@/lib/formularios";

export function FormularioInvitar() {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(invitarUsuario, {});
  const e = estado.errores ?? {};
  return (
    <form action={accion} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre" name="nombre" error={e.nombre} />
        <Campo etiqueta="Apellidos" name="apellidos" />
        <Campo etiqueta="Correo" name="correo" type="email" error={e.correo} />
        <Selector etiqueta="Rol" name="rol" defaultValue="reclutador">
          <option value="reclutador">Reclutador(a)</option>
          <option value="admin">Administrador(a)</option>
        </Selector>
        <Campo etiqueta="Puesto" name="puesto" opcional />
        <Campo etiqueta="WhatsApp" name="whatsapp" type="tel" opcional ayuda="Se muestra a candidatos en sus vacantes." />
      </div>
      {estado.mensaje && <Aviso tipo={estado.ok ? "exito" : "error"}>{estado.mensaje}</Aviso>}
      <Boton type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Enviar invitación"}</Boton>
    </form>
  );
}
