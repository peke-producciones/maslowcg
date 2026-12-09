/**
 * Pruebas de permisos (Row Level Security) contra Supabase LOCAL.
 *   npm run test:rls
 * Crea usuarios de prueba, verifica qué puede ver y hacer cada rol, y los borra al final.
 */
import { config } from "dotenv";
config({ path: ".env.local", quiet: true });
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/database.types";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const PUB = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const SECRET = process.env.SUPABASE_SECRET_KEY!;
const PASS = process.env.EQUIPO_PASSWORD_LOCAL!;
if (!/127\.0\.0\.1|localhost/.test(URL)) throw new Error("Estas pruebas solo corren contra Supabase local.");

type SB = SupabaseClient<Database>;
const admin: SB = createClient<Database>(URL, SECRET, { auth: { persistSession: false } });
let fallas = 0;
let total = 0;

function ok(cond: unknown, msg: string) {
  total++;
  if (cond) console.log(`  ✓ ${msg}`);
  else { fallas++; console.log(`  ✗ ${msg}`); }
}

async function sesion(correo: string, password = PASS): Promise<SB> {
  const c = createClient<Database>(URL, PUB, { auth: { persistSession: false } });
  const { error } = await c.auth.signInWithPassword({ email: correo, password });
  if (error) throw new Error(`No se pudo iniciar sesión como ${correo}: ${error.message}`);
  return c;
}

async function crearCandidato(correo: string) {
  const { data, error } = await admin.auth.admin.createUser({
    email: correo, password: PASS, email_confirm: true,
    user_metadata: { nombre: "Prueba", apellidos: correo.split("@")[0], consentimiento_version: "test" },
  });
  if (error) throw error;
  return data.user.id;
}

const pdf = new Blob(["%PDF-1.4\n%prueba\n"], { type: "application/pdf" });

async function main() {
  const sufijo = Date.now();
  const correoA = `rls-a-${sufijo}@ejemplo.test`;
  const correoB = `rls-b-${sufijo}@ejemplo.test`;
  const idA = await crearCandidato(correoA);
  const idB = await crearCandidato(correoB);

  const { data: perfiles } = await admin.from("perfiles").select("id, correo, rol").in("rol", ["reclutador", "admin"]);
  const lizbeth = perfiles!.find((p) => p.correo === "lizbeth@maslowcg.com")!;
  const georgina = perfiles!.find((p) => p.correo === "georgina.flores@maslowcg.com")!;
  const javier = perfiles!.find((p) => p.correo === "javier@ejemplo.test")!;

  // Todas las vacantes (para verificar a quién pertenece cada fila); las de prueba se toman de las publicadas.
  const { data: vacs } = await admin.from("vacantes").select("id, reclutador_id, titulo, estatus");
  const vacLiz = vacs!.find((v) => v.reclutador_id === lizbeth.id && v.estatus === "publicada")!;
  const vacGeo = vacs!.find((v) => v.reclutador_id === georgina.id && v.estatus === "publicada")!;

  // Vacante en borrador (no debe ser visible al público)
  const { data: borrador } = await admin.from("vacantes").insert({
    slug: `borrador-rls-${sufijo}`, titulo: "Vacante borrador RLS", tipo: "practicas", ciudad: "Monterrey",
    estatus: "borrador", reclutador_id: lizbeth.id,
  }).select("id").single();

  try {
    console.log("\nAnónimo");
    const anon: SB = createClient<Database>(URL, PUB, { auth: { persistSession: false } });
    const { data: vAnon } = await anon.from("vacantes").select("id, estatus");
    ok(vAnon && vAnon.length > 0 && vAnon.every((v) => v.estatus === "publicada"), "solo ve vacantes publicadas");
    ok(!vAnon?.some((v) => v.id === borrador!.id), "no ve borradores");
    const { data: privAnon } = await anon.from("vacantes_privado").select("*");
    ok((privAnon ?? []).length === 0, "no ve datos internos de vacantes (cliente real)");
    const { data: perfAnon } = await anon.from("perfiles").select("*");
    ok((perfAnon ?? []).length === 0, "no ve perfiles");
    const { data: candAnon } = await anon.from("candidatos").select("*");
    ok((candAnon ?? []).length === 0, "no ve candidatos");
    const { data: pubView, error: errView } = await anon.from("vacantes_publicas").select("*").limit(1);
    ok(!errView && pubView && pubView.length === 1, "lee la vista pública de vacantes");
    ok(pubView && !Object.keys(pubView[0]).some((k) => /cliente|contacto_|notas|fecha_objetivo/.test(k)), "la vista pública no trae campos internos");
    const { error: errRL } = await anon.rpc("consumir_rate_limit", { p_clave: "x", p_maximo: 1, p_ventana_segundos: 60 });
    ok(errRL, "no puede ejecutar el rate limiting");
    const { error: errInsAnon } = await anon.from("postulaciones").insert({ vacante_id: vacLiz.id, candidato_id: idA });
    ok(errInsAnon, "no puede postularse sin sesión");

    console.log("\nCandidato A");
    const a = await sesion(correoA);
    const { data: candA } = await a.from("candidatos").select("id");
    ok(candA?.length === 1 && candA[0].id === idA, "solo ve su propia ficha de candidato");
    const { error: errRol } = await a.from("perfiles").update({ rol: "admin" } as never).eq("id", idA);
    ok(errRol, "no puede cambiarse el rol a admin");
    const { data: perfilA } = await admin.from("perfiles").select("rol").eq("id", idA).single();
    ok(perfilA?.rol === "candidato", "su rol sigue siendo candidato");
    const { error: errUpd } = await a.from("candidatos").update({ carrera: "Derecho" }).eq("id", idA);
    ok(!errUpd, "puede editar su perfil");
    const { data: updB } = await a.from("candidatos").update({ carrera: "Hackeo" }).eq("id", idB).select();
    ok((updB ?? []).length === 0, "no puede editar el perfil de otro candidato");

    const { error: errUp } = await a.storage.from("cvs").upload(`${idA}/cv-prueba.pdf`, pdf, { contentType: "application/pdf", upsert: true });
    ok(!errUp, "sube su CV a su carpeta");
    const { error: errUpOtro } = await a.storage.from("cvs").upload(`${idB}/cv-intruso.pdf`, pdf, { contentType: "application/pdf" });
    ok(errUpOtro, "no puede subir archivos a la carpeta de otro");
    const { error: errTxt } = await a.storage.from("cvs").upload(`${idA}/malicioso.html`, new Blob(["<script>"], { type: "text/html" }), { contentType: "text/html" });
    ok(errTxt, "el bucket rechaza archivos que no son PDF");

    const { error: errPost } = await a.from("postulaciones").insert({ vacante_id: vacLiz.id, candidato_id: idA, cv_path: `${idA}/cv-prueba.pdf` });
    ok(!errPost, "se postula a una vacante publicada");
    const { error: errPostBorr } = await a.from("postulaciones").insert({ vacante_id: borrador!.id, candidato_id: idA });
    ok(errPostBorr, "no puede postularse a un borrador");
    const { error: errPostOtro } = await a.from("postulaciones").insert({ vacante_id: vacGeo.id, candidato_id: idB });
    ok(errPostOtro, "no puede postular a otra persona");
    const { data: postA } = await a.from("postulaciones").select("id, etapa");
    ok(postA?.length === 1, "ve sus postulaciones");
    const { data: etapaA } = await a.from("postulaciones").update({ etapa: "finalista" }).eq("id", postA![0].id).select();
    ok((etapaA ?? []).length === 0, "no puede cambiar su propia etapa");
    const { data: privA } = await a.from("vacantes_privado").select("*");
    ok((privA ?? []).length === 0, "no ve datos internos de vacantes");
    const { data: notasA } = await a.from("notas_postulacion").select("*");
    ok((notasA ?? []).length === 0, "no ve notas internas");
    const { data: bitA } = await a.from("bitacora").select("*");
    ok((bitA ?? []).length === 0, "no ve la bitácora");

    console.log("\nCandidato B");
    const b = await sesion(correoB);
    await b.from("postulaciones").insert({ vacante_id: vacGeo.id, candidato_id: idB });
    const { data: postBveA } = await b.from("postulaciones").select("candidato_id");
    ok(postBveA?.every((p) => p.candidato_id === idB), "no ve postulaciones de otros");
    const { data: dlB } = await b.storage.from("cvs").download(`${idA}/cv-prueba.pdf`);
    ok(!dlB, "no puede descargar el CV de otro candidato");
    const { data: candBveA } = await b.from("candidatos").select("id").eq("id", idA);
    ok((candBveA ?? []).length === 0, "no ve la ficha de otro candidato");

    console.log("\nReclutadora (Lizbeth)");
    const liz = await sesion("lizbeth@maslowcg.com");
    const { data: postLiz } = await liz.from("postulaciones").select("id, vacante_id");
    ok(postLiz && postLiz.length >= 1 && postLiz.every((p) => vacs!.find((v) => v.id === p.vacante_id)?.reclutador_id === lizbeth.id), "solo ve postulaciones de sus vacantes");
    const { data: etapaLiz } = await liz.from("postulaciones").update({ etapa: "en_revision" }).eq("vacante_id", vacLiz.id).eq("candidato_id", idA).select();
    ok((etapaLiz ?? []).length === 1, "mueve de etapa a candidatos de su vacante");
    const { data: hist } = await admin.from("historial_etapas").select("de, a").eq("postulacion_id", postA![0].id).order("id");
    ok(hist?.length === 2 && hist[1].a === "en_revision", "el cambio de etapa queda en el historial");
    const { data: etapaGeo } = await liz.from("postulaciones").update({ etapa: "descartado" }).eq("vacante_id", vacGeo.id).eq("candidato_id", idB).select();
    ok((etapaGeo ?? []).length === 0, "no mueve candidatos de vacantes de otra reclutadora");
    const { data: privLiz } = await liz.from("vacantes_privado").select("vacante_id");
    ok(privLiz && privLiz.length > 0 && privLiz.every((p) => vacs!.find((v) => v.id === p.vacante_id)?.reclutador_id === lizbeth.id || p.vacante_id === borrador!.id), "ve datos internos solo de sus vacantes");
    const { data: candLiz } = await liz.from("candidatos").select("id").in("id", [idA, idB]);
    ok(candLiz?.length === 2, "consulta la base de candidatos");
    const { data: cvLiz } = await liz.storage.from("cvs").createSignedUrl(`${idA}/cv-prueba.pdf`, 60);
    ok(cvLiz?.signedUrl, "genera enlace firmado para ver un CV");
    const { error: errNota } = await liz.from("notas_postulacion").insert({ postulacion_id: postA![0].id, texto: "Buen perfil", autor_id: lizbeth.id });
    ok(!errNota, "agrega notas a postulaciones de su vacante");
    const { error: errVacOtra } = await liz.from("vacantes").insert({ slug: `rls-otra-${sufijo}`, titulo: "Vacante ajena", tipo: "empleo", ciudad: "Monterrey", reclutador_id: georgina.id });
    ok(errVacOtra, "no crea vacantes a nombre de otra reclutadora");
    const { error: errVacPropia } = await liz.from("vacantes").insert({ slug: `rls-propia-${sufijo}`, titulo: "Vacante propia", tipo: "empleo", ciudad: "Monterrey", reclutador_id: lizbeth.id });
    ok(!errVacPropia, "crea vacantes propias");
    const { data: updGeoVac } = await liz.from("vacantes").update({ titulo: "Cambio indebido" }).eq("id", vacGeo.id).select();
    ok((updGeoVac ?? []).length === 0, "no edita vacantes de otra reclutadora");
    const { data: bitLiz } = await liz.from("bitacora").select("*");
    ok((bitLiz ?? []).length === 0, "no ve la bitácora (solo admin)");
    const { data: ajLiz } = await liz.from("ajustes").update({ valor: 99 }).eq("clave", "limite_vacantes_activas").select();
    ok((ajLiz ?? []).length === 0, "no cambia ajustes");
    const { error: errPostStaff } = await liz.from("postulaciones").insert({ vacante_id: vacLiz.id, candidato_id: lizbeth.id });
    ok(errPostStaff, "el staff no puede postularse como candidato");

    console.log("\nAdministrador (Javier)");
    const jav = await sesion(javier.correo);
    const { data: postJav } = await jav.from("postulaciones").select("id");
    ok((postJav ?? []).length >= 2, "ve todas las postulaciones");
    const { data: privJav } = await jav.from("vacantes_privado").select("vacante_id");
    ok((privJav ?? []).length >= vacs!.length, "ve datos internos de todas las vacantes");
    const { data: bitJav } = await jav.from("bitacora").select("accion, entidad");
    ok(bitJav && bitJav.some((x) => x.entidad === "postulaciones" && x.accion === "etapa:en_revision"), "ve la bitácora con el cambio de etapa");
    const { data: updAny } = await jav.from("vacantes").update({ horario: "Horario actualizado por admin" }).eq("id", vacGeo.id).select();
    ok((updAny ?? []).length === 1, "edita cualquier vacante");
  } finally {
    await admin.from("vacantes").delete().or(`slug.eq.borrador-rls-${sufijo},slug.eq.rls-propia-${sufijo},slug.eq.rls-otra-${sufijo}`);
    await admin.storage.from("cvs").remove([`${idA}/cv-prueba.pdf`]);
    await admin.auth.admin.deleteUser(idA);
    await admin.auth.admin.deleteUser(idB);
  }

  console.log(`\n${total - fallas}/${total} pruebas correctas.`);
  if (fallas) process.exit(1);
}

main().catch((e) => { console.error("❌", e); process.exit(1); });
