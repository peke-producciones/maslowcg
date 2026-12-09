/**
 * Crea (o actualiza) las cuentas del equipo de Maslow en Supabase.
 *
 *   npm run equipo:crear            → producción: envía invitación por correo
 *   npm run equipo:crear -- --local → desarrollo: crea cuentas con contraseña temporal
 *
 * Requiere NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY en .env.local.
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";

async function main() {
  const { equipo } = await import("../src/config/equipo");
  const local = process.argv.includes("--local");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  if (!url || !secret) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY");
  if (!local && /127\.0\.0\.1|localhost/.test(url)) {
    console.log("ℹ️  Supabase local detectado: use --local para crear cuentas con contraseña temporal.");
  }
  const password = process.env.EQUIPO_PASSWORD_LOCAL;
  if (local && !password) throw new Error("Defina EQUIPO_PASSWORD_LOCAL en .env.local");

  const sb = createClient(url, secret, { auth: { persistSession: false } });
  const { data: lista, error: errLista } = await sb.auth.admin.listUsers({ perPage: 1000 });
  if (errLista) throw errLista;

  for (const m of equipo) {
    let correo = m.correo;
    if (!correo) {
      if (!local) {
        console.log(`⏳ ${m.nombre} ${m.apellidos}: correo PENDIENTE, se omite.`);
        continue;
      }
      correo = `${m.clave}@ejemplo.test`;
    }
    let usuario = lista.users.find((u) => u.email?.toLowerCase() === correo!.toLowerCase());

    if (!usuario) {
      const meta = { nombre: m.nombre, apellidos: m.apellidos };
      if (local) {
        const { data, error } = await sb.auth.admin.createUser({
          email: correo, password, email_confirm: true, user_metadata: meta,
        });
        if (error) throw error;
        usuario = data.user;
      } else {
        const { data, error } = await sb.auth.admin.inviteUserByEmail(correo, {
          data: meta, redirectTo: `${sitio}/cuenta/nueva-contrasena`,
        });
        if (error) throw error;
        usuario = data.user;
      }
      console.log(`✅ Cuenta creada: ${m.nombre} ${m.apellidos} <${correo}>${local ? "" : " (invitación enviada)"}`);
    } else {
      console.log(`↻ Ya existía: ${m.nombre} ${m.apellidos} <${correo}>`);
      if (local) {
        // En local se fija la contraseña temporal para poder entrar sin correo de invitación.
        const { error } = await sb.auth.admin.updateUserById(usuario.id, { password, email_confirm: true });
        if (error) throw error;
      }
    }

    const nombreCompleto = m.titulo ? `${m.titulo} ${m.nombre}` : m.nombre;
    const { error: errPerfil } = await sb.from("perfiles").update({
      rol: m.rol, nombre: nombreCompleto, apellidos: m.apellidos, puesto: m.puesto, whatsapp: m.whatsapp, activo: true,
    }).eq("id", usuario.id);
    if (errPerfil) throw errPerfil;
    // El equipo no necesita ficha de candidato.
    await sb.from("candidatos").delete().eq("id", usuario.id);
  }
  console.log("Listo.");
}

main().catch((e) => {
  console.error("❌", e.message ?? e);
  process.exit(1);
});
