"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { erroresDe, textoOpcional, type EstadoFormulario } from "@/lib/formularios";
import { mencionaCliente, refrescarVacantesPublicas } from "@/lib/portal";
import { requerirStaff } from "@/lib/sesion";
import { slugificar } from "@/lib/slug";
import type { Database } from "@/lib/database.types";

type Estatus = Database["public"]["Enums"]["estatus_vacante"];

const entero = (msg: string) => z.string().trim().optional().transform((v) => (v ? Number(v.replace(/[^\d]/g, "")) : null))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v < 1_000_000), msg);

const esquema = z.object({
  id: z.string().optional().transform((v) => (v && z.uuid().safeParse(v).success ? v : null)),
  titulo: z.string().trim().min(4, "Mínimo 4 caracteres").max(120, "Máximo 120 caracteres"),
  area_id: z.string().optional().transform((v) => (v ? Number(v) : null)),
  tipo: z.enum(["practicas", "servicio_social", "empleo"], { error: "Elija el tipo" }),
  modalidad: z.enum(["presencial", "hibrido", "remoto"], { error: "Elija la modalidad" }),
  ciudad: z.string().trim().min(2, "Escriba la ciudad").max(80),
  estado: z.string().trim().min(2).max(60),
  horario: textoOpcional(160),
  apoyo_min: entero("Monto no válido"),
  apoyo_max: entero("Monto no válido"),
  apoyo_a_convenir: z.string().optional().transform((v) => v === "on"),
  descripcion_empresa: z.string().trim().min(5, "Describa el tipo de empresa sin su nombre").max(160),
  resumen: textoOpcional(600),
  actividades: textoOpcional(3000),
  requisitos: textoOpcional(3000),
  prestaciones: textoOpcional(2000),
  carreras: z.string().optional().transform((v) => [...new Set((v ?? "").split(/[,;\n]/).map((x) => x.trim()).filter(Boolean))].slice(0, 15)),
  vacantes_disponibles: z.string().optional().transform((v) => Math.max(1, Math.min(99, Number(v) || 1))),
  vence_at: z.string().optional().transform((v) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null)),
  reclutador_id: z.string().optional().transform((v) => (v && z.uuid().safeParse(v).success ? v : null)),
  // Datos internos
  empresa_cliente: textoOpcional(160),
  contacto_nombre: textoOpcional(120),
  contacto_correo: z.string().trim().max(160).optional().transform((v) => v || null).refine((v) => !v || z.email().safeParse(v).success, "Correo no válido"),
  contacto_telefono: textoOpcional(30),
  notas: textoOpcional(4000),
  fecha_objetivo: z.string().optional().transform((v) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null)),
}).refine((d) => d.apoyo_min === null || d.apoyo_max === null || d.apoyo_max >= d.apoyo_min, { message: "El máximo debe ser mayor o igual al mínimo", path: ["apoyo_max"] });

const CAMPOS = ["titulo", "area_id", "tipo", "modalidad", "ciudad", "estado", "horario", "apoyo_min", "apoyo_max", "apoyo_a_convenir", "descripcion_empresa",
  "resumen", "actividades", "requisitos", "prestaciones", "carreras", "vacantes_disponibles", "vence_at", "reclutador_id",
  "empresa_cliente", "contacto_nombre", "contacto_correo", "contacto_telefono", "notas", "fecha_objetivo"];

export async function guardarVacante(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirStaff();
  const esAdmin = s.perfil.rol === "admin";
  const valores = Object.fromEntries(CAMPOS.map((c) => [c, String(fd.get(c) ?? "")]));
  const r = esquema.safeParse(Object.fromEntries(fd));
  if (!r.success) return { errores: erroresDe(r.error), mensaje: "Revise los campos marcados.", valores };
  const d = r.data;
  const accion = fd.get("accion") === "publicar" ? "publicar" : "guardar";

  if (mencionaCliente(d.empresa_cliente, d.titulo, d.descripcion_empresa, d.resumen, d.actividades, d.requisitos, d.prestaciones)) {
    return { mensaje: `El texto público menciona a “${d.empresa_cliente}”. Por confidencialidad, describa la empresa sin su nombre.`, errores: { descripcion_empresa: "Sin el nombre del cliente" }, valores };
  }

  const { data: actual } = d.id ? await s.sb.from("vacantes").select("id, slug, estatus, reclutador_id").eq("id", d.id).maybeSingle() : { data: null };
  if (d.id && !actual) return { mensaje: "La vacante no existe o no tiene permiso para editarla.", valores };

  let estatus: Estatus = actual?.estatus ?? "borrador";
  if (accion === "publicar") {
    const { data: aj } = await s.sb.from("ajustes").select("valor").eq("clave", "requiere_aprobacion").maybeSingle();
    estatus = aj?.valor === true && !esAdmin ? "en_aprobacion" : "publicada";
  }

  const publico = {
    titulo: d.titulo, area_id: d.area_id, tipo: d.tipo, modalidad: d.modalidad, ciudad: d.ciudad, estado: d.estado, horario: d.horario,
    apoyo_min: d.apoyo_a_convenir ? null : d.apoyo_min, apoyo_max: d.apoyo_a_convenir ? null : (d.apoyo_max ?? d.apoyo_min), apoyo_a_convenir: d.apoyo_a_convenir,
    descripcion_empresa: d.descripcion_empresa, resumen: d.resumen, actividades: d.actividades, requisitos: d.requisitos,
    prestaciones: d.prestaciones, carreras: d.carreras, vacantes_disponibles: d.vacantes_disponibles, vence_at: d.vence_at, estatus,
    reclutador_id: esAdmin ? (d.reclutador_id ?? actual?.reclutador_id ?? s.id) : (actual?.reclutador_id ?? s.id),
  };

  let id = d.id;
  let slug = actual?.slug ?? null;
  if (id) {
    const { error } = await s.sb.from("vacantes").update(publico).eq("id", id);
    if (error) return { mensaje: mensajeError(error), valores };
  } else {
    const base = slugificar(d.titulo, d.ciudad).slice(0, 80).replace(/-+$/, "");
    const { data: parecidos } = await s.sb.from("vacantes").select("slug").like("slug", `${base}%`);
    const usados = new Set((parecidos ?? []).map((p) => p.slug));
    slug = base;
    for (let n = 2; usados.has(slug); n++) slug = `${base}-${n}`;
    const { data, error } = await s.sb.from("vacantes").insert({ ...publico, slug, creada_por: s.id }).select("id").single();
    if (error) return { mensaje: mensajeError(error), valores };
    id = data.id;
  }

  const privado = {
    vacante_id: id!, empresa_cliente: d.empresa_cliente, contacto_nombre: d.contacto_nombre, contacto_correo: d.contacto_correo,
    contacto_telefono: d.contacto_telefono, notas: d.notas, fecha_objetivo: d.fecha_objetivo,
  };
  const { error: errPriv } = await s.sb.from("vacantes_privado").upsert(privado);
  if (errPriv) console.error("[vacante:privado]", errPriv.message);

  refrescarVacantesPublicas(slug);
  revalidatePath("/portal", "layout");
  redirect(`/portal/vacantes/${id}?aviso=${estatus === "publicada" && accion === "publicar" ? "publicada" : estatus === "en_aprobacion" ? "aprobacion" : "guardada"}`);
}

function mensajeError(e: { code?: string; message: string }) {
  if (e.code === "P0001") return e.message;
  if (e.code === "42501") return "No tiene permiso para modificar esta vacante.";
  console.error("[vacante]", e.code, e.message);
  return "No pudimos guardar la vacante. Intente de nuevo.";
}

/** Cambios de estatus y otras acciones rápidas desde la ficha de la vacante. */
export async function accionVacante(fd: FormData) {
  const s = await requerirStaff();
  const id = String(fd.get("id") ?? "");
  if (!z.uuid().safeParse(id).success) return;
  const accion = String(fd.get("accion"));
  const { data: v } = await s.sb.from("vacantes").select("*, vacantes_privado(*)").eq("id", id).maybeSingle();
  if (!v) redirect("/portal/vacantes");

  const destino: Record<string, Estatus> = { pausar: "pausada", cerrar: "cerrada", archivar: "archivada", reactivar: "publicada", aprobar: "publicada", borrador: "borrador" };
  let aviso = "guardada";
  if (accion in destino) {
    if (accion === "aprobar" && s.perfil.rol !== "admin") redirect(`/portal/vacantes/${id}?aviso=solo-admin`);
    const { error } = await s.sb.from("vacantes").update({ estatus: destino[accion] }).eq("id", id);
    if (error) redirect(`/portal/vacantes/${id}?error=${encodeURIComponent(mensajeError(error))}`);
    aviso = accion;
  } else if (accion === "duplicar") {
    const { id: _id, slug: _s, busqueda: _b, created_at: _c, updated_at: _u, publicada_at: _p, cerrada_at: _ce, legacy_id: _l, vacantes_privado: priv, ...resto } = v;
    void _id; void _s; void _b; void _c; void _u; void _p; void _ce; void _l;
    const base = slugificar(v.titulo, v.ciudad, "copia").slice(0, 80).replace(/-+$/, "");
    const slug = `${base}-${Date.now().toString(36)}`;
    const { data: nueva, error } = await s.sb.from("vacantes").insert({
      ...resto, titulo: `${v.titulo}`.slice(0, 120), slug, estatus: "borrador", es_demo: false, creada_por: s.id,
      reclutador_id: s.perfil.rol === "admin" ? v.reclutador_id : s.id,
    }).select("id").single();
    if (error) redirect(`/portal/vacantes/${id}?error=${encodeURIComponent(mensajeError(error))}`);
    if (priv) {
      const { vacante_id: _v, updated_at: _pu, ...datos } = priv;
      void _v; void _pu;
      await s.sb.from("vacantes_privado").insert({ ...datos, vacante_id: nueva.id });
    }
    revalidatePath("/portal", "layout");
    redirect(`/portal/vacantes/${nueva.id}/editar?aviso=duplicada`);
  } else if (accion === "eliminar") {
    if (s.perfil.rol !== "admin") redirect(`/portal/vacantes/${id}?aviso=solo-admin`);
    const { count } = await s.sb.from("postulaciones").select("id", { count: "exact", head: true }).eq("vacante_id", id);
    if (count) redirect(`/portal/vacantes/${id}?error=${encodeURIComponent("Tiene postulaciones: archívela en lugar de eliminarla.")}`);
    await s.sb.from("vacantes").delete().eq("id", id);
    refrescarVacantesPublicas(v.slug);
    redirect("/portal/vacantes?aviso=eliminada");
  }
  refrescarVacantesPublicas(v.slug);
  revalidatePath("/portal", "layout");
  redirect(`/portal/vacantes/${id}?aviso=${aviso}`);
}
