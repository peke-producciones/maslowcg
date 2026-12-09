import "server-only";
import { env } from "@/lib/env";
import { borrarCuentaCandidato } from "@/lib/cuentas";
import { enviarCorreo, escaparHtml, plantillaCorreo } from "@/lib/correo";
import { etiquetaModalidad, etiquetaTipo } from "@/lib/formato";
import { refrescarVacantesPublicas } from "@/lib/portal";
import { crearClienteAdmin } from "@/lib/supabase/admin";

type Admin = ReturnType<typeof crearClienteAdmin>;
/** Hora límite de la corrida: el hospedaje gratuito corta las funciones a los ~10 s; lo pendiente sigue en la siguiente hora. */
export type Limite = number;
const sinTiempo = (limite?: Limite) => limite !== undefined && Date.now() > limite;
const DIA = 86400000;
const iso = (msAtras: number) => new Date(Date.now() - msAtras).toISOString();
const sinAcentos = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");

/** 1. Cierra las vacantes publicadas cuya vigencia ya pasó. */
export async function cerrarVencidas(sb: Admin) {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Monterrey" }).format(new Date());
  const { data } = await sb.from("vacantes").update({ estatus: "cerrada", cerrada_at: new Date().toISOString() })
    .eq("estatus", "publicada").lt("vence_at", hoy).select("slug");
  for (const v of data ?? []) refrescarVacantesPublicas(v.slug, "ruta");
  return data?.length ?? 0;
}

/** 2. Alertas de vacantes: diarias o semanales, solo con vacantes nuevas desde el último envío. */
export async function enviarAlertas(sb: Admin, hasta?: Limite, limite = 40) {
  const { data: alertas } = await sb.from("alertas")
    .select("id, nombre, texto, areas, ciudades, tipos, modalidades, frecuencia, ultima_enviada_at, created_at, candidato_id, perfiles:candidatos!inner(perfiles!inner(nombre, correo, activo))")
    .eq("activa", true)
    .or(`ultima_enviada_at.is.null,and(frecuencia.eq.diaria,ultima_enviada_at.lt.${iso(DIA - 3600000)}),and(frecuencia.eq.semanal,ultima_enviada_at.lt.${iso(7 * DIA - 3600000)})`)
    .order("ultima_enviada_at", { ascending: true, nullsFirst: true })
    .limit(limite);
  let enviadas = 0;
  for (const a of alertas ?? []) {
    if (sinTiempo(hasta)) break;
    const persona = a.perfiles?.perfiles;
    if (!persona?.correo || !persona.activo) continue;
    const desde = a.ultima_enviada_at ?? a.created_at;
    let q = sb.from("vacantes_publicas").select("slug, titulo, ciudad, tipo, modalidad, publicada_at")
      .gt("publicada_at", desde).order("publicada_at", { ascending: false }).limit(10);
    if (a.areas.length) q = q.in("area_id", a.areas);
    if (a.ciudades.length) q = q.in("ciudad", a.ciudades);
    if (a.tipos.length) q = q.in("tipo", a.tipos);
    if (a.modalidades.length) q = q.in("modalidad", a.modalidades);
    if (a.texto?.trim()) q = q.textSearch("busqueda", sinAcentos(a.texto.trim()), { type: "websearch", config: "spanish" });
    const { data: vacantes, error } = await q;
    if (error) { console.error("[alertas]", a.id, error.message); continue; }
    // Se marca aunque no haya vacantes: así la siguiente revisión parte de hoy.
    await sb.from("alertas").update({ ultima_enviada_at: new Date().toISOString() }).eq("id", a.id);
    if (!vacantes?.length) continue;
    const utm = "utm_source=alerta&utm_medium=email&utm_campaign=alertas";
    const lista = vacantes.map((v) =>
      `<li style="margin:0 0 12px"><a href="${env.siteUrl}/vacantes/${v.slug}?${utm}" style="color:#002857;font-weight:600">${escaparHtml(v.titulo!)}</a><br><span style="color:#5f6979;font-size:14px">${escaparHtml(v.ciudad!)} · ${etiquetaTipo[v.tipo!]} · ${etiquetaModalidad[v.modalidad!]}</span></li>`).join("");
    const n = vacantes.length;
    await enviarCorreo({
      para: persona.correo,
      asunto: n === 1 ? `Nueva vacante para usted: ${vacantes[0].titulo}` : `${n} vacantes nuevas para su alerta “${a.nombre}”`,
      html: plantillaCorreo({
        titulo: n === 1 ? "Hay una vacante nueva que coincide con su alerta" : `Hay ${n} vacantes nuevas que coinciden con su alerta`,
        cuerpoHtml: `<p style="margin:0 0 14px">Hola ${escaparHtml(persona.nombre)}:</p><ul style="padding-left:18px;margin:0 0 16px">${lista}</ul><p style="margin:0;color:#5f6979;font-size:13px">Recibe este correo porque creó la alerta “${escaparHtml(a.nombre)}”. Puede pausarla o eliminarla en <a href="${env.siteUrl}/candidato/alertas" style="color:#002857">Mis alertas</a>.</p>`,
        boton: { texto: "Ver todas las vacantes", url: `${env.siteUrl}/vacantes?${utm}` },
      }),
      texto: `Hola ${persona.nombre}:\n\n${vacantes.map((v) => `• ${v.titulo} (${v.ciudad}): ${env.siteUrl}/vacantes/${v.slug}`).join("\n")}\n\nAdministre sus alertas en ${env.siteUrl}/candidato/alertas`,
      tipo: "alerta",
    });
    enviadas++;
  }
  return enviadas;
}

/**
 * 3. Retención (aviso de privacidad, sección 6): tras N meses sin actividad se avisa por correo;
 * si en 30 días no inicia sesión, se elimina la cuenta con su CV. No aplica si tiene un proceso abierto.
 */
export async function aplicarRetencion(sb: Admin, hasta?: Limite, limite = 20) {
  const { data: aj } = await sb.from("ajustes").select("valor").eq("clave", "retencion_meses").maybeSingle();
  const meses = Math.max(6, Math.min(60, Number(aj?.valor) || 24));
  const corte = new Date(); corte.setMonth(corte.getMonth() - meses);
  let avisados = 0, eliminados = 0;

  const { data: inactivos } = await sb.from("candidatos")
    .select("id, perfiles!inner(nombre, correo, rol)")
    .eq("perfiles.rol", "candidato").is("aviso_retencion_at", null)
    .lt("ultima_actividad_at", corte.toISOString()).limit(limite);
  for (const c of inactivos ?? []) {
    if (sinTiempo(hasta)) break;
    const { data: enProceso } = await sb.rpc("candidato_en_proceso", { cid: c.id });
    if (enProceso || !c.perfiles.correo) continue;
    await enviarCorreo({
      para: c.perfiles.correo,
      asunto: "Su cuenta en Maslow se eliminará en 30 días",
      html: plantillaCorreo({
        titulo: "¿Sigue buscando oportunidades?",
        cuerpoHtml: `<p style="margin:0 0 14px">Hola ${escaparHtml(c.perfiles.nombre)}:</p><p style="margin:0 0 14px">Su cuenta en la bolsa de trabajo de Maslow Consulting Group no ha tenido actividad en ${meses} meses. Para proteger sus datos, la eliminaremos junto con su CV en 30 días.</p><p style="margin:0">Si desea conservarla, solo inicie sesión antes de esa fecha.</p>`,
        boton: { texto: "Iniciar sesión y conservar mi cuenta", url: `${env.siteUrl}/cuenta/ingresar?siguiente=/candidato` },
      }),
      texto: `Hola ${c.perfiles.nombre}: su cuenta no ha tenido actividad en ${meses} meses y se eliminará en 30 días. Para conservarla, inicie sesión: ${env.siteUrl}/cuenta/ingresar`,
      tipo: "sistema",
    });
    await sb.from("candidatos").update({ aviso_retencion_at: new Date().toISOString() }).eq("id", c.id);
    avisados++;
  }

  const { data: vencidos } = await sb.from("candidatos").select("id, ultima_actividad_at, aviso_retencion_at")
    .lt("aviso_retencion_at", iso(30 * DIA)).limit(limite);
  for (const c of vencidos ?? []) {
    if (sinTiempo(hasta)) break;
    if (c.ultima_actividad_at > c.aviso_retencion_at!) { // volvió a tener actividad (p. ej. se postuló)
      await sb.from("candidatos").update({ aviso_retencion_at: null }).eq("id", c.id);
      continue;
    }
    const { data: enProceso } = await sb.rpc("candidato_en_proceso", { cid: c.id });
    if (enProceso) continue;
    const r = await borrarCuentaCandidato(c.id);
    if (!r.ok) console.error("[retencion] no se pudo eliminar", c.id, r.error);
    if (r.ok) {
      eliminados++;
      await sb.from("bitacora").insert({ accion: "retencion", entidad: "candidatos", entidad_id: c.id, detalle: { motivo: `${meses} meses sin actividad` } });
    }
  }
  return { avisados, eliminados };
}

/** 4. Limpieza: límites de uso, correos de más de 18 meses y CVs subidos que nunca se usaron. */
export async function limpiar(sb: Admin) {
  await sb.from("rate_limits").delete().lt("ventana", iso(DIA));
  await sb.from("correos").delete().lt("created_at", iso(548 * DIA));
  const { data: huerfanos } = await sb.rpc("cvs_huerfanos", { p_limite: 200 });
  if (huerfanos?.length) await sb.storage.from("cvs").remove(huerfanos);
  return { cvs_borrados: huerfanos?.length ?? 0 };
}
