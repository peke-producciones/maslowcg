"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { ingresar, nuevaContrasena, recuperar, reenviarCodigo, registrar, verificarCodigo } from "@/app/(sitio)/cuenta/acciones";
import { Turnstile } from "@/components/formularios/turnstile";
import { Aviso } from "@/components/ui/aviso";
import { Boton } from "@/components/ui/boton";
import { Campo, Casilla } from "@/components/ui/campo";
import { crearClienteNavegador } from "@/lib/supabase/navegador";
import type { EstadoFormulario } from "@/lib/formularios";

function CampoContrasena({ etiqueta = "Contraseña", name = "contrasena", error, nueva, ayuda }: { etiqueta?: string; name?: string; error?: string; nueva?: boolean; ayuda?: string }) {
  const [ver, setVer] = useState(false);
  return (
    <div className="relative">
      <Campo etiqueta={etiqueta} name={name} type={ver ? "text" : "password"} required error={error} ayuda={ayuda}
        autoComplete={nueva ? "new-password" : "current-password"} className="[&_input]:pr-12" />
      <button type="button" onClick={() => setVer((v) => !v)} className="absolute right-1 top-7 inline-flex size-10 items-center justify-center rounded-lg text-gris-500 hover:text-navy"
        aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={ver}>
        {ver ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
      </button>
    </div>
  );
}

function BotonGoogle({ siguiente }: { siguiente: string }) {
  const entrar = async () => {
    await crearClienteNavegador().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/confirmar?next=${encodeURIComponent(siguiente)}` },
    });
  };
  return (
    <>
      <Boton variante="contorno" className="w-full" onClick={entrar}>
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.5 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.8a4.2 4.2 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.6-3.9 2.6-6.5Z" /><path d="M12 21c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H3.9v2.3A9 9 0 0 0 12 21Z" /><path d="M6.9 13.7a5.4 5.4 0 0 1 0-3.4V8H3.9a9 9 0 0 0 0 8l3-2.3Z" /><path d="M12 6.6c1.3 0 2.5.5 3.5 1.4l2.6-2.6A9 9 0 0 0 3.9 8l3 2.3c.7-2.1 2.7-3.7 5.1-3.7Z" /></svg>
        Continuar con Google
      </Boton>
      <p className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-gris-500"><span className="h-px flex-1 bg-gris-200" />o con su correo<span className="h-px flex-1 bg-gris-200" /></p>
    </>
  );
}

/** Paso para escribir el código de 6 dígitos enviado por correo. */
export function FormCodigo({ correo, tipo, siguiente, mensajeInicial }: { correo: string; tipo: "email" | "recovery"; siguiente?: string; mensajeInicial?: string }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(verificarCodigo, {});
  const [reenvio, reenviar, reenviando] = useActionState<EstadoFormulario, FormData>(reenviarCodigo, {});
  const aviso = reenvio.mensaje ?? estado.mensaje ?? mensajeInicial;
  return (
    <div className="space-y-5">
      <div className="flex gap-3 rounded-xl bg-cian-50 p-4 text-sm text-navy">
        <MailCheck aria-hidden className="size-6 shrink-0 text-azul" />
        <p>Enviamos un código de 6 dígitos a <strong className="break-all">{correo}</strong>. Revise también la carpeta de correo no deseado.</p>
      </div>
      {aviso && <Aviso tipo={reenvio.ok ? "exito" : estado.mensaje ? "error" : "info"}>{aviso}</Aviso>}
      <form action={accion} className="space-y-5" noValidate>
        <input type="hidden" name="correo" value={correo} />
        <input type="hidden" name="tipo" value={tipo} />
        {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
        <Campo etiqueta="Código de verificación" name="codigo" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
          required autoFocus error={estado.errores?.codigo ?? estado.errores?.correo} className="[&_input]:text-center [&_input]:text-2xl [&_input]:tracking-[0.5em]" />
        <Boton type="submit" tamano="lg" className="w-full" disabled={enviando}>{enviando ? "Verificando…" : "Verificar código"}</Boton>
      </form>
      <form action={reenviar} className="text-center text-sm">
        <input type="hidden" name="correo" value={correo} />
        <input type="hidden" name="tipo" value={tipo} />
        <button type="submit" disabled={reenviando} className="font-semibold text-azul-700 underline underline-offset-2 disabled:opacity-60">
          {reenviando ? "Enviando…" : "No me llegó: enviar otro código"}
        </button>
      </form>
    </div>
  );
}

export function FormIngresar({ siguiente, google }: { siguiente: string; google: boolean }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(ingresar, {});
  if (estado.paso === "codigo" && estado.correo) return <FormCodigo correo={estado.correo} tipo="email" siguiente={siguiente} mensajeInicial={estado.mensaje} />;
  const e = estado.errores ?? {};
  return (
    <>
      {google && <BotonGoogle siguiente={siguiente} />}
      <form action={accion} className="space-y-5" noValidate>
        {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
        <input type="hidden" name="siguiente" value={siguiente} />
        <Campo etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" inputMode="email" required defaultValue={estado.valores?.correo} error={e.correo} />
        <CampoContrasena error={e.contrasena} />
        <p className="-mt-2 text-right text-sm"><Link href="/cuenta/recuperar">Olvidé mi contraseña</Link></p>
        <Boton type="submit" tamano="lg" className="w-full" disabled={enviando}>{enviando ? "Entrando…" : "Iniciar sesión"}</Boton>
      </form>
    </>
  );
}

export function FormRegistro({ siguiente, google }: { siguiente: string; google: boolean }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(registrar, {});
  if (estado.paso === "codigo" && estado.correo) return <FormCodigo correo={estado.correo} tipo="email" siguiente={siguiente} />;
  const e = estado.errores ?? {};
  const v = estado.valores ?? {};
  return (
    <>
      {google && <BotonGoogle siguiente={siguiente} />}
      <form action={accion} className="space-y-5" noValidate>
        {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
        <input type="hidden" name="siguiente" value={siguiente} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Nombre(s)" name="nombre" autoComplete="given-name" required defaultValue={v.nombre} error={e.nombre} />
          <Campo etiqueta="Apellidos" name="apellidos" autoComplete="family-name" required defaultValue={v.apellidos} error={e.apellidos} />
        </div>
        <Campo etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" inputMode="email" required defaultValue={v.correo} error={e.correo} />
        <CampoContrasena nueva error={e.contrasena} ayuda="Mínimo 8 caracteres, con letras y números." />
        <Casilla name="consentimiento" required defaultChecked={v.consentimiento === "on"} error={e.consentimiento}
          etiqueta={<>Acepto el <Link href="/aviso-de-privacidad" target="_blank">aviso de privacidad</Link> y los <Link href="/terminos" target="_blank">términos y condiciones</Link>.</>} />
        <Turnstile />
        <Boton type="submit" tamano="lg" className="w-full" disabled={enviando}>{enviando ? "Creando cuenta…" : "Crear cuenta"}</Boton>
      </form>
    </>
  );
}

export function FormRecuperar() {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(recuperar, {});
  if (estado.paso === "codigo" && estado.correo) return <FormCodigo correo={estado.correo} tipo="recovery" mensajeInicial="Si existe una cuenta con ese correo, recibirá un código para crear una contraseña nueva." />;
  return (
    <form action={accion} className="space-y-5" noValidate>
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <Campo etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" inputMode="email" required defaultValue={estado.valores?.correo} error={estado.errores?.correo} />
      <Turnstile />
      <Boton type="submit" tamano="lg" className="w-full" disabled={enviando}>{enviando ? "Enviando…" : "Enviar código"}</Boton>
    </form>
  );
}

export function FormNuevaContrasena() {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(nuevaContrasena, {});
  const e = estado.errores ?? {};
  return (
    <form action={accion} className="space-y-5" noValidate>
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <CampoContrasena etiqueta="Contraseña nueva" nueva error={e.contrasena} ayuda="Mínimo 8 caracteres, con letras y números." />
      <CampoContrasena etiqueta="Confirme la contraseña" name="confirmar" nueva error={e.confirmar} />
      <Boton type="submit" tamano="lg" className="w-full" disabled={enviando}>{enviando ? "Guardando…" : "Guardar contraseña"}</Boton>
    </form>
  );
}
