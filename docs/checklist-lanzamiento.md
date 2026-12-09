# Checklist de lanzamiento — maslowcg.com

Marque cada punto al completarlo. **Las cuentas y llaves las crea usted**; las llaves se pegan solo en `.env.local` y en Vercel → Settings → Environment Variables (nunca en el código ni en el chat).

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

## B. Cuentas y servicios

- [ ] **Supabase** (plan Pro, región cercana a Vercel, p. ej. East US). Anotar URL, *Publishable key* y *Secret key* (Project Settings → API Keys).
- [ ] **Resend**: dominio `maslowcg.com` verificado (registros SPF/DKIM que indique). Crear API key.
- [ ] **Cloudflare Turnstile**: sitio para `maslowcg.com` y `www.maslowcg.com`. Anotar llave de sitio y secreta.
- [ ] **Vercel** (plan Pro, por Cron y tiempos de función): importar `peke-producciones/maslowcg`.
- [ ] Analítica: GA4 **o** Plausible (una).
- [ ] *(Opcional)* Google OAuth para "Continuar con Google".
- [ ] Recomendado: volver **privado** el repositorio en GitHub.

## C. Base de datos (Supabase de producción)

- [ ] Vincular y aplicar migraciones (desde una computadora con la CLI de Supabase):

```bash
supabase link --project-ref SU_PROJECT_REF
```

```bash
supabase db push
```

- [ ] Verificar que existan los buckets `cvs`, `fotos` (privados) y `publico` (Storage).
- [ ] Correr la verificación de seguridad contra un entorno de prueba: `npm run test:rls`.

### Auth (Supabase → Authentication)

- [ ] **URL Configuration** → Site URL: `https://maslowcg.com`. Redirect URLs: `https://maslowcg.com/**` y `https://www.maslowcg.com/**` (más la URL de vista previa de Vercel si se usará).
- [ ] **Sign In / Providers → Email**: confirmación de correo **activada**, OTP de **6 dígitos**, expiración 3600 s.
- [ ] **Email Templates**: copiar asunto y contenido de `supabase/templates/` (`confirmacion.html` → Confirm signup, `recuperacion.html` → Reset password, `invitacion.html` → Invite user, `cambio-correo.html` → Change email). Los asuntos están en `supabase/config.jsonc` → `auth.email.template`. Deben conservar `{{ .Token }}`.
- [ ] **SMTP**: usar Resend (host `smtp.resend.com`, puerto 465, usuario `resend`, contraseña = API key de Resend, remitente `vacantes@maslowcg.com`). Sin esto Supabase limita a pocos correos por hora.
- [ ] **Rate limits** de correo acordes al SMTP.
- [ ] *(Opcional)* Google: pegar Client ID y Secret en Providers → Google y poner `NEXT_PUBLIC_GOOGLE_LOGIN=true`.

## D. Vercel

- [ ] Variables de entorno (Production y Preview) según `.env.example`:
  `NEXT_PUBLIC_SITE_URL=https://maslowcg.com`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `CORREO_REMITENTE`, `CORREO_AVISOS_INTERNOS`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_GA_ID` o `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `CRON_SECRET` (cadena aleatoria larga), `EQUIPO_CORREO_JAVIER`, `EQUIPO_CORREO_DANIEL`.
- [ ] **No** definir `EQUIPO_PASSWORD_LOCAL` en Vercel (solo desarrollo).
- [ ] Desplegar y revisar en la URL de vista previa (`*.vercel.app`): el sitio no se indexa fuera de producción (robots bloquea todo).
- [ ] Settings → Cron Jobs: aparece `/api/cron/diario` (diario 7:17 h Monterrey).
- [ ] Domains: agregar `maslowcg.com` y `www.maslowcg.com` (redirigir www → raíz).

## E. Datos iniciales

- [ ] Invitar al equipo (envía los correos de invitación):

```bash
npm run equipo:crear
```

- [ ] Cada persona abre su invitación, crea su contraseña y entra a `/portal`.
- [ ] Importar vacantes (primero simular, revisar la lista de "Revisar antes de publicar" y las categorías sin área):

```bash
npm run vacantes:importar -- importaciones/vacantes.csv --simular
```

```bash
npm run vacantes:importar -- importaciones/vacantes.csv
```

- [ ] Las reclutadoras revisan los borradores y publican (máximo 20 a la vez).
- [ ] Borrar las vacantes de ejemplo:

```bash
npm run vacantes:demo -- --borrar
```

- [ ] Revisar textos editables y ajustes en Portal → Contenido (límite, aprobación, retención).
- [ ] Borrar el archivo de exportación de la computadora cuando ya no se necesite.

## F. DNS (cambio de WordPress a Vercel)

- [ ] Antes: anotar **todos** los registros DNS actuales. **Conservar MX, SPF, DKIM y DMARC** del correo de Maslow.
- [ ] Bajar el TTL a 300 s un día antes.
- [ ] Apuntar `@` (A `76.76.21.21`) y `www` (CNAME `cname.vercel-dns.com`) según indique Vercel.
- [ ] Verificar HTTPS activo en ambos.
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
- [ ] Al día siguiente: la tarea diaria corrió (Vercel → Logs, buscar `[cron] diario`).

## H. Calidad (ya verificado en desarrollo; repetir en producción)

- [ ] `npm run test:e2e` en verde (local: 53 pruebas, incluye axe WCAG 2.1 AA en escritorio y móvil).
- [ ] Lighthouse móvil ≥ 90 en Rendimiento, Accesibilidad, Buenas prácticas y SEO. Medición local (build de producción): inicio 93/100/100/100 · vacantes 95/100/100/100 · contacto 95/100/100/100 · servicios 95/100/100/100 · detalle de vacante 96/100/100 (SEO 100 en vacantes reales; las DEMO se marcan *noindex* a propósito).
- [ ] Revisión manual con lector de pantalla (VoiceOver o NVDA) del registro y la postulación.
- [ ] Revisión en iPhone y Android reales (formularios, subir CV desde el teléfono, barra fija de "Postularme").

## I. Operación

- [ ] Respaldos: Supabase Pro incluye respaldos diarios; considerar Point-in-Time Recovery.
- [ ] Alertas de Vercel por errores 5xx.
- [ ] Revisar mensualmente la bitácora y los usuarios activos del portal (desactivar a quien ya no esté).
- [ ] Rotar `CRON_SECRET` y las llaves si alguien con acceso deja el equipo.
- [ ] Dar de baja WordPress y el portal anterior (después de 30 días sin incidencias), conservando un respaldo.
