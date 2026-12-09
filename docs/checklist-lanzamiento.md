# Checklist de lanzamiento — maslowcg.com

Marque cada punto al completarlo. **Las cuentas y llaves las crea usted**; las llaves se pegan solo en `.env.local`, en Netlify → Environment variables y en GitHub → Secrets (nunca en el código ni en el chat). El paso a paso de las cuentas gratuitas está en [guia-cuentas-gratis.md](guia-cuentas-gratis.md).

---

## A. Pendientes de contenido (antes de publicar)

Todo lo marcado **PENDIENTE** se ve en el sitio con una etiqueta gris. Búsquelo con `grep -rn PENDIENTE src` y resuélvalo:

- [ ] Razón social y RFC (`src/content/legal.ts`).
- [ ] Buzón **privacidad@maslowcg.com** creado y atendido (aviso de privacidad y solicitudes ARCO).
- [ ] **Revisión legal** del aviso de privacidad y de los términos (abogado). Confirmar también la política de retención: aviso a los 24 meses sin actividad y eliminación 30 días después.
- [ ] Teléfono y horario de contacto (`src/content/sitio.ts`, `/contacto`).
- [ ] Correos de **Javier López** y **Daniel** (variables `EQUIPO_CORREO_JAVIER` y `EQUIPO_CORREO_DANIEL`, no en el código).
- [ ] Logotipos de clientes y universidades con permiso (`/clientes`).
- [ ] Fotos 2026 de Bienestar y fecha/enlace del distintivo (`/bienestar`). **No modificar el distintivo Bienestar 2026.**
- [ ] Datos faltantes de cada servicio (`src/content/servicios.ts`, campo `pendiente`).
- [ ] Buzón que recibe cotizaciones (`CORREO_AVISOS_INTERNOS`).
- [ ] Exportación de la base de datos del portal anterior y tabla **categoría vieja → área** (`scripts/importar-vacantes.ts`, `CATEGORIAS`).
- [ ] ¿Se migran los candidatos del portal anterior? (hoy: no).

## B. Cuentas y servicios (todo en plan gratuito)

Detalle en [guia-cuentas-gratis.md](guia-cuentas-gratis.md), secciones 1 a 7.

- [ ] Rama `claude/bold-bardeen-vf7yhq` unida a `main` (Netlify publica `main`).
- [ ] **Supabase** Free (región East US). Anotar Project URL, *Publishable key*, *Secret key* y cadena *Session pooler*.
- [ ] **Resend** Free: dominio `maslowcg.com` verificado (registros en subdominios `send` y `resend._domainkey`, no tocan el correo actual). API key con *Sending access*.
- [ ] **Cloudflare Turnstile**: widget con el dominio de Netlify (y después `maslowcg.com`, `www.maslowcg.com`).
- [ ] **Netlify** Free: proyecto importado de `peke-producciones/maslowcg`, rama `main`.
- [ ] Analítica: GA4 **o** Plausible (una) **[PENDIENTE]**. GA4 es gratis.
- [ ] *(Opcional)* Google OAuth para "Continuar con Google".

## C. Base de datos (Supabase)

- [ ] GitHub → Secrets: `SUPABASE_DB_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CRON_SECRET`, `RESPALDO_CLAVE` (y `EQUIPO_CORREO_JAVIER`, `EQUIPO_CORREO_DANIEL`). Variable: `SITIO_URL`.
- [ ] GitHub → Actions → **Preparar sitio** → `base-de-datos` (aplica `supabase/migrations`). Con la CLI también se puede: `supabase db push --remote="CADENA_SESSION_POOLER"`.
- [ ] Verificar que existan los buckets `cvs`, `fotos` (privados) y `publico` (Storage).
- [ ] Correr la verificación de seguridad contra un entorno de prueba (nunca contra producción: crea usuarios de prueba): `npm run test:rls`.

### Auth (Supabase → Authentication)

- [ ] **URL Configuration** → Site URL: la dirección de Netlify (`https://<nombre>.netlify.app`); al cambiar de dominio, `https://maslowcg.com`. Redirect URLs: `https://<nombre>.netlify.app/**`, `https://*--<nombre>.netlify.app/**` (vistas previas), `http://localhost:3000/**` y, al cambiar de dominio, `https://maslowcg.com/**` y `https://www.maslowcg.com/**`.
- [ ] **Sign In / Providers → Email**: confirmación de correo **activada**, OTP de **6 dígitos**, expiración 3600 s.
- [ ] **Email Templates**: copiar asunto y contenido de `supabase/templates/` (`confirmacion.html` → Confirm signup, `recuperacion.html` → Reset password, `invitacion.html` → Invite user, `cambio-correo.html` → Change email). Los asuntos están en `supabase/config.jsonc` → `auth.email.template`. Deben conservar `{{ .Token }}`.
- [ ] **SMTP**: usar Resend (host `smtp.resend.com`, puerto 465, usuario `resend`, contraseña = API key de Resend, remitente `vacantes@maslowcg.com`). Sin esto Supabase limita a pocos correos por hora.
- [ ] **Rate limits** de correo acordes al SMTP (Resend gratis: 100 correos al día).
- [ ] *(Opcional)* Google: pegar Client ID y Secret en Providers → Google y poner `NEXT_PUBLIC_GOOGLE_LOGIN=true`.

## D. Netlify

- [ ] Variables de entorno según `.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `CORREO_REMITENTE`, `CORREO_AVISOS_INTERNOS`, `CRON_SECRET` (el mismo de GitHub), `EQUIPO_CORREO_JAVIER`, `EQUIPO_CORREO_DANIEL`, `NEXT_PUBLIC_GA_ID` o `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`. Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) **solo en el contexto Production**.
- [ ] `NEXT_PUBLIC_SITE_URL` **solo** cuando se use maslowcg.com (mientras tanto, Netlify da la dirección). **No** definir `EQUIPO_PASSWORD_LOCAL`.
- [ ] Mientras el sitio viva en `*.netlify.app` no se indexa (robots bloquea todo) y las estadísticas incluyen datos DEMO. Con `NEXT_PUBLIC_SITE_URL=https://maslowcg.com` en producción, sí se indexa.
- [ ] *Branch deploys*: **All**; *Deploy Previews*: activado (gratis). Cada publicación de `main` cuesta 15 de los 300 créditos mensuales: agrupar cambios.
- [ ] Netlify → **Logs → Functions** → `tarea-programada`: corre cada hora (solo en producción).
- [ ] Domains (al aprobar): agregar `maslowcg.com` y `www.maslowcg.com`.

## E. Datos iniciales

- [ ] Invitar al equipo: GitHub → Actions → **Preparar sitio** → `equipo` (o `npm run equipo:crear` con las llaves en `.env.local`).

- [ ] Cada persona abre su invitación, crea su contraseña y entra a `/portal`.
- [ ] Importar vacantes (primero simular, revisar la lista de "Revisar antes de publicar" y las categorías sin área):

```bash
npm run vacantes:importar -- importaciones/vacantes.csv --simular
```

```bash
npm run vacantes:importar -- importaciones/vacantes.csv
```

- [ ] Las reclutadoras revisan los borradores y publican (máximo 20 a la vez).
- [ ] Borrar las vacantes de ejemplo: GitHub → Actions → **Preparar sitio** → `borrar-demo`.

- [ ] Revisar textos editables y ajustes en Portal → Contenido (límite, aprobación, retención).
- [ ] Borrar el archivo de exportación de la computadora cuando ya no se necesite.

## F. DNS (cambio de WordPress a Netlify)

El dominio y el correo siguen en Bluehost; solo cambian los registros del sitio. Detalle en [guia-cuentas-gratis.md](guia-cuentas-gratis.md), sección 9.

- [ ] Antes: anotar **todos** los registros DNS actuales. **Conservar MX, SPF, DKIM, DMARC** del correo de Maslow y los de Resend.
- [ ] Bajar el TTL a 300 s un día antes.
- [ ] Apuntar `@` (registro A) y `www` (CNAME a `<nombre>.netlify.app`) según indique Netlify → Domain management.
- [ ] Verificar HTTPS activo en ambos (Netlify emite el certificado solo).
- [ ] Netlify: `NEXT_PUBLIC_SITE_URL=https://maslowcg.com` y volver a publicar. GitHub: variable `SITIO_URL=https://maslowcg.com`. Supabase: Site URL y Redirect URLs. Turnstile: agregar los dominios.
- [ ] Probar que el correo corporativo sigue recibiendo y enviando.

## G. Verificación después del cambio

- [ ] Redirecciones 301 (abrir cada una):
  - `/jobfinderportal-master/job_details.php?id=…` (un id real) → vacante correspondiente.
  - `/jobfinderportal-master/job_listing.php` → `/vacantes`.
  - `/capacitacion`, `/coaching`, `/administracion-de-practicantes` → `/servicios/…`.
  - Artículos viejos → `/blog/…`; `/wp-admin`, `/wp-login.php` → `/portal`.
  - Los QR impresos.
- [ ] Flujo real completo con una cuenta de prueba: registro con código → postular con CV → la reclutadora recibe el correo → mover etapa → correo al candidato → eliminar la cuenta de prueba.
- [ ] Formulario de contacto: llega la cotización al buzón y el acuse al remitente.
- [ ] `https://maslowcg.com/robots.txt` permite el sitio y bloquea `/portal`, `/candidato`, `/cuenta`, `/api`.
- [ ] **Google Search Console**: verificar dominio, enviar `https://maslowcg.com/sitemap.xml`, solicitar indexación de `/vacantes`.
- [ ] **Prueba de resultados enriquecidos** de Google en 2–3 vacantes (JobPosting válido, sin advertencias críticas).
- [ ] Vista previa al compartir en WhatsApp, LinkedIn y Facebook (imagen Open Graph de la vacante).
- [ ] Analítica: aparecen visitas; en Portal → Estadísticas aparecen vistas y postulaciones.
- [ ] Al día siguiente: la tarea corrió (Netlify → Logs → Functions → `tarea-programada`, y GitHub → Actions → *Tarea programada* en verde).

## H. Calidad (ya verificado en desarrollo; repetir en producción)

- [ ] `npm run test:e2e` en verde (local: 53 pruebas, incluye axe WCAG 2.1 AA en escritorio y móvil).
- [ ] Lighthouse móvil ≥ 90 en Rendimiento, Accesibilidad, Buenas prácticas y SEO. Medición local (build de producción): inicio 93/100/100/100 · vacantes 95/100/100/100 · contacto 95/100/100/100 · servicios 95/100/100/100 · detalle de vacante 96/100/100 (SEO 100 en vacantes reales; las DEMO se marcan *noindex* a propósito).
- [ ] Revisión manual con lector de pantalla (VoiceOver o NVDA) del registro y la postulación.
- [ ] Revisión en iPhone y Android reales (formularios, subir CV desde el teléfono, barra fija de "Postularme").

## I. Operación

- [ ] Respaldos: GitHub → Actions → *Respaldo semanal* en verde cada domingo (cifrado, 30 días). Descargar uno al mes y guardarlo fuera de GitHub. Los PDF de CV no se respaldan: si se necesitara, Supabase Pro los incluye.
- [ ] Revisar una vez al mes el consumo: Netlify (créditos, 300/mes) y Supabase → Usage (500 MB de base, 1 GB de archivos).
- [ ] Si GitHub avisa que desactivó una tarea programada (60 días sin cambios en el repositorio), reactivarla en Actions → *Enable workflow*.
- [ ] Revisar mensualmente la bitácora y los usuarios activos del portal (desactivar a quien ya no esté).
- [ ] Rotar `CRON_SECRET` y las llaves si alguien con acceso deja el equipo.
- [ ] Dar de baja WordPress y el portal anterior (después de 30 días sin incidencias), conservando un respaldo.
