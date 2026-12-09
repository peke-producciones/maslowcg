import type { Metadata } from "next";
import { cambiarUsuario } from "./acciones";
import { FormularioInvitar } from "@/components/portal/formulario-invitar";
import { Panel, TituloPortal } from "@/components/portal/titulo";
import { clasesBoton } from "@/components/ui/boton";
import { Insignia } from "@/components/ui/insignia";
import { formatearTelefono } from "@/lib/formato";
import { requerirAdmin } from "@/lib/sesion";

export const metadata: Metadata = { title: "Usuarios" };

export default async function Usuarios() {
  const s = await requerirAdmin("/portal/usuarios");
  const { data } = await s.sb.from("perfiles").select("id, nombre, apellidos, correo, rol, puesto, whatsapp, activo").in("rol", ["admin", "reclutador"]).order("nombre");
  return (
    <>
      <TituloPortal titulo="Usuarios del portal" descripcion="Administradores ven y gestionan todo; reclutadoras gestionan las vacantes que tienen asignadas." />
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gris-200">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-gris-50 text-xs uppercase tracking-wide text-gris-600"><tr><th className="px-4 py-3">Persona</th><th className="px-4 py-3">Rol</th><th className="px-4 py-3">WhatsApp</th><th className="px-4 py-3">Estado</th></tr></thead>
          <tbody className="divide-y divide-gris-200">
            {data?.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3"><p className="font-semibold text-navy">{u.nombre} {u.apellidos}</p><p className="text-xs text-gris-500">{u.correo}{u.puesto && ` · ${u.puesto}`}</p></td>
                <td className="px-4 py-3">
                  {u.id === s.id ? <Insignia tono="navy">{u.rol === "admin" ? "Administrador" : "Reclutador"} (usted)</Insignia> : (
                    <form action={cambiarUsuario} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={u.id} />
                      <label className="sr-only" htmlFor={`rol-${u.id}`}>Rol de {u.nombre}</label>
                      <select id={`rol-${u.id}`} name="rol" defaultValue={u.rol} className="h-9 rounded-lg border border-gris-300 px-2">
                        <option value="reclutador">Reclutador(a)</option><option value="admin">Administrador(a)</option>
                      </select>
                      <button name="accion" value="rol" className={clasesBoton("contorno", "sm")}>Cambiar</button>
                    </form>
                  )}
                </td>
                <td className="px-4 py-3 text-gris-700">{u.whatsapp ? formatearTelefono(u.whatsapp) : "—"}</td>
                <td className="px-4 py-3">
                  {u.id !== s.id ? (
                    <form action={cambiarUsuario}><input type="hidden" name="id" value={u.id} />
                      <button name="accion" value={u.activo ? "desactivar" : "activar"} className={clasesBoton(u.activo ? "fantasma" : "contorno", "sm")}>{u.activo ? "Desactivar acceso" : "Reactivar acceso"}</button>
                    </form>
                  ) : <Insignia tono="exito">Activo</Insignia>}
                  {!u.activo && <Insignia tono="gris" className="ml-2">Sin acceso</Insignia>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Panel titulo="Invitar a una persona del equipo" className="mt-6"><FormularioInvitar /></Panel>
    </>
  );
}
