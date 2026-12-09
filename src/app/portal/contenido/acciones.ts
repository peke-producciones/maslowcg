"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { textosEditables, type ClaveTexto } from "@/content/sitio";
import type { EstadoFormulario } from "@/lib/formularios";
import { requerirAdmin } from "@/lib/sesion";
import { slugificar } from "@/lib/slug";

export async function guardarTextos(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirAdmin();
  const filas = (Object.keys(textosEditables) as ClaveTexto[])
    .filter((k) => fd.has(k))
    .map((k) => ({ clave: k, valor: String(fd.get(k)).trim().slice(0, 2000) || textosEditables[k].valor, descripcion: textosEditables[k].etiqueta, actualizado_por: s.id }));
  const { error } = await s.sb.from("contenido_sitio").upsert(filas);
  if (error) return { mensaje: "No se pudieron guardar los textos." };
  updateTag("contenido");
  revalidatePath("/", "layout");
  return { ok: true, mensaje: "Textos actualizados en el sitio." };
}

export async function guardarAjustes(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirAdmin();
  const limite = Math.max(1, Math.min(100, Number(fd.get("limite_vacantes_activas")) || 20));
  const retencion = Math.max(6, Math.min(60, Number(fd.get("retencion_meses")) || 24));
  const aprob = fd.get("requiere_aprobacion") === "on";
  for (const [clave, valor] of [["limite_vacantes_activas", limite], ["requiere_aprobacion", aprob], ["retencion_meses", retencion]] as const) {
    const { error } = await s.sb.from("ajustes").update({ valor }).eq("clave", clave);
    if (error) return { mensaje: "No se pudieron guardar los ajustes." };
  }
  revalidatePath("/portal", "layout");
  return { ok: true, mensaje: "Ajustes guardados." };
}

const MAX_IMG = 3 * 1024 * 1024; // el hospedaje limita cada envío a ~4.5 MB

export async function guardarArticulo(_: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirAdmin();
  const r = z.object({
    id: z.string().optional().transform((v) => (v && z.uuid().safeParse(v).success ? v : null)),
    titulo: z.string().trim().min(5, "Mínimo 5 caracteres").max(160),
    slug: z.string().trim().optional(),
    resumen: z.string().trim().max(300).optional().transform((v) => v || null),
    contenido: z.string().trim().min(20, "Escriba el contenido").max(50000),
    autor: z.string().trim().max(80).optional().transform((v) => v || null),
    autor_cargo: z.string().trim().max(80).optional().transform((v) => v || null),
    categoria: z.string().trim().max(40).optional().transform((v) => v || null),
    imagen_alt: z.string().trim().max(200).optional().transform((v) => v || null),
    publicado: z.string().optional().transform((v) => v === "on"),
  }).safeParse(Object.fromEntries(fd));
  const valores = Object.fromEntries(["titulo", "slug", "resumen", "contenido", "autor", "autor_cargo", "categoria", "imagen_alt"].map((k) => [k, String(fd.get(k) ?? "")]));
  if (!r.success) return { errores: Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])), valores };
  const { id, slug: slugCrudo, ...d } = r.data;
  const slug = slugificar(slugCrudo || d.titulo);

  let imagen_url: string | undefined;
  const img = fd.get("imagen");
  if (img instanceof File && img.size > 0) {
    if (img.size > MAX_IMG || !["image/jpeg", "image/png", "image/webp"].includes(img.type)) return { errores: { imagen: "Imagen JPG, PNG o WebP de máximo 3 MB." }, valores };
    const ext = img.type.split("/")[1].replace("jpeg", "jpg");
    const ruta = `blog/${slug}-${Date.now()}.${ext}`;
    const { error } = await s.sb.storage.from("publico").upload(ruta, img, { contentType: img.type });
    if (error) return { mensaje: "No se pudo subir la imagen.", valores };
    imagen_url = s.sb.storage.from("publico").getPublicUrl(ruta).data.publicUrl;
  }

  const fila = { ...d, slug, ...(imagen_url ? { imagen_url } : {}), ...(d.publicado ? {} : {}) };
  const { data: previo } = id ? await s.sb.from("articulos").select("publicado_at, slug").eq("id", id).maybeSingle() : { data: null };
  const publicado_at = d.publicado ? previo?.publicado_at ?? new Date().toISOString() : previo?.publicado_at ?? null;
  const { data, error } = id
    ? await s.sb.from("articulos").update({ ...fila, publicado_at }).eq("id", id).select("id").single()
    : await s.sb.from("articulos").insert({ ...fila, publicado_at }).select("id").single();
  if (error) return { mensaje: error.code === "23505" ? "Ya existe un artículo con esa dirección (slug)." : "No se pudo guardar el artículo.", valores };

  updateTag("articulos");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  if (previo?.slug && previo.slug !== slug) revalidatePath(`/blog/${previo.slug}`);
  revalidatePath("/");
  redirect(`/portal/contenido/articulos/${data.id}?aviso=guardado`);
}

export async function eliminarArticulo(fd: FormData) {
  const s = await requerirAdmin();
  const id = String(fd.get("id") ?? "");
  if (!z.uuid().safeParse(id).success) return;
  await s.sb.from("articulos").delete().eq("id", id);
  updateTag("articulos");
  revalidatePath("/blog");
  redirect("/portal/contenido");
}
