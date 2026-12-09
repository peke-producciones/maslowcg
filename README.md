# maslowcg.com

Sitio de Maslow Consulting Group (Monterrey) con bolsa de trabajo integrada y Portal Maslow para el equipo de reclutamiento.

- **Sitio público**: inicio, servicios, nosotros, clientes, Bienestar, blog, contacto/cotización, aviso de privacidad y términos.
- **Bolsa de trabajo** (`/vacantes`): búsqueda con filtros, detalle con datos estructurados `JobPosting`, compartir, guardar y postulación en un clic.
- **Cuenta de candidato** (`/candidato`): perfil, CV en PDF privado (máx. 5 MB), postulaciones con estatus, vacantes guardadas, alertas por correo y derechos ARCO (descargar o eliminar sus datos).
- **Portal Maslow** (`/portal`): vacantes con datos internos que nunca se publican, pipeline por etapas, notas, etiquetas, correos con plantillas, base de candidatos, cotizaciones, contenido del sitio, estadísticas con exportación CSV/Excel, usuarios y bitácora.

Documentos relacionados: [guía para ponerlo en línea gratis](docs/guia-cuentas-gratis.md) · [propuesta](docs/propuesta.md) · [manual para reclutadoras](docs/manual-reclutadoras.md) · [checklist de lanzamiento](docs/checklist-lanzamiento.md).

**Costo de operación: 0 USD/mes** (Netlify, Supabase, Resend y Turnstile en sus planes gratuitos; el dominio y el correo se quedan en Bluehost).

---

## Stack

| Pieza | Uso |
|---|---|
| **Next.js 16** (App Router, TypeScript) | Sitio y portal. `src/proxy.ts` reemplaza al antiguo middleware (refresca la sesión y protege rutas). Lea `node_modules/next/dist/docs/` antes de cambiar APIs: esta versión difiere de lo habitual (ver `AGENTS.md`). |
| **Tailwind CSS 4** | Tokens de marca en `src/app/globals.css` (`@theme`). Montserrat con `next/font`. |
| **Supabase** | Postgres con RLS, Auth (correo + código de 6 dígitos, Google opcional), Storage (`cvs` y `fotos` privados, `publico` para imágenes del blog). |
| **Resend** | Correos transaccionales (sin llave: modo "simulado", se registran en la tabla `correos`). |
| **Cloudflare Turnstile** | Anti-bots en contacto y registro (sin llaves se omite). |
| **Netlify** (gratis) | Hosting con `@netlify/plugin-nextjs` (`netlify.toml`), vistas previas por rama y función programada cada hora (`netlify/functions/`). |
| **GitHub Actions** | `.github/workflows/`: preparar el sitio (migraciones, equipo, vacantes demo), tarea diaria de respaldo y respaldo semanal cifrado de la base. |
| **Playwright + axe** | Pruebas de punta a punta y WCAG 2.1 AA (`e2e/`). |

## Estructura

```
src/
  app/
    (sitio)/            sitio público, cuentas (/cuenta) y panel del candidato (/candidato)
    portal/             Portal Maslow (staff)
    api/eventos         analítica propia (vistas y postulaciones; sin IP ni datos personales)
    api/cron/diario     tarea diaria: vencimientos, alertas, retención, limpieza
    auth/               confirmación de enlaces y cierre de sesión
    jobfinderportal-master/  redirecciones 301 del portal anterior
  components/           ui/, sitio/, vacantes/, candidato/, portal/, formularios/
  content/              textos fijos (servicios, legal, catálogos)
  config/equipo.ts      equipo con acceso al portal (correos pendientes vía env)
  lib/                  sesión, datos, correo, seguridad, CSV, estadísticas, tareas
supabase/
  migrations/           esquema, RLS, funciones (estadísticas, retención…)
  templates/            plantillas de correo de Auth (con {{ .Token }})
scripts/                equipo:crear, vacantes:demo, vacantes:importar, test:rls
e2e/                    pruebas Playwright
```

## Desarrollo local

Requisitos: Node 20+, Docker y la CLI de Supabase.

```bash
npm install
```

```bash
supabase start
```

Copie `.env.example` como `.env.local` y pegue la URL y las llaves que imprime `supabase start` (Publishable y Secret). Defina también `EQUIPO_PASSWORD_LOCAL` (contraseña temporal para las cuentas del equipo, solo local) y `CRON_SECRET`.

```bash
npm run equipo:crear -- --local
```

```bash
npm run vacantes:demo
```

```bash
npm run dev
```

- Sitio: http://localhost:3000 · Portal: http://localhost:3000/portal
- Correos de Auth (códigos, invitaciones): Mailpit en http://127.0.0.1:54324
- Tras cambiar migraciones: `supabase db reset` y `npm run db:tipos` (regenera `src/lib/database.types.ts`).

### Comandos

| Comando | Qué hace |
|---|---|
| `npm run typecheck` / `npm run lint` | TypeScript y ESLint |
| `npm run build` | Compilación de producción |
| `npm run test:e2e` | Pruebas Playwright (requiere Supabase local, cuentas locales y vacantes demo; levanta `npm start` si no está corriendo; corra `npm run build` antes) |
| `npm run test:rls` | Verifica las políticas de seguridad de la base de datos |
| `npm run equipo:crear` | Producción: invita por correo al equipo de `src/config/equipo.ts`. Con `-- --local`: crea las cuentas con contraseña temporal |
| `npm run vacantes:demo` | Carga 10 vacantes de ejemplo (`es_demo`, no indexadas). `-- --borrar` las elimina |
| `npm run vacantes:importar -- archivo.csv` | Importa la exportación del portal anterior. Use primero `--simular`; `--publicar` publica las activas respetando el límite |

## Variables de entorno

La lista comentada está en [`.env.example`](.env.example). Se pegan **solo** en `.env.local` (en su computadora; Git lo ignora) y en **Netlify → Project configuration → Environment variables** (las que usan los flujos de GitHub, en **GitHub → Settings → Secrets and variables → Actions**). Nunca en el código. Tabla completa de qué va dónde: [guía](docs/guia-cuentas-gratis.md#resumen-qué-llave-va-dónde).

| Variable | Dónde se obtiene | Pública |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://maslowcg.com`, solo al usar el dominio. Sin ella, Netlify da la dirección (`URL` / `DEPLOY_PRIME_URL`) | sí |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | sí |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → API Keys → Publishable (`sb_publishable_…`) | sí |
| `SUPABASE_SECRET_KEY` | Supabase → API Keys → Secret (`sb_secret_…`) | **no** |
| `RESEND_API_KEY`, `CORREO_REMITENTE` | Resend → API Keys (dominio verificado) | **no** |
| `CORREO_AVISOS_INTERNOS` | Buzón que recibe cotizaciones | no |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Cloudflare → Turnstile | sitio sí / secreta no |
| `NEXT_PUBLIC_GA_ID` o `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Analítica (una de las dos) | sí |
| `NEXT_PUBLIC_GOOGLE_LOGIN` | `true` cuando Google esté configurado en Supabase | sí |
| `CRON_SECRET` | Cadena aleatoria larga (p. ej. `openssl rand -hex 32`) | **no** |
| `EQUIPO_CORREO_JAVIER`, `EQUIPO_CORREO_DANIEL` | Correos del equipo (no se publican en el repo) | no |

## Seguridad y privacidad

- **RLS en todas las tablas**: el candidato solo ve lo suyo; el staff ve lo operativo. `vacantes_privado` (cliente, contacto, notas) solo la ve el staff y **nunca** se usa en páginas públicas. La vista `vacantes_publicas` expone únicamente campos públicos.
- **Nombre del cliente**: al guardar una vacante se bloquea si el texto público lo menciona; el importador lo reemplaza y deja la vacante en borrador.
- **CVs**: bucket privado, carpeta por usuario, validación de PDF por bytes mágicos y tamaño; el staff los abre con URL firmada y cada acceso queda en la bitácora.
- **Formularios**: validación con zod, honeypot, Turnstile y límites de uso por IP/usuario (`consumir_rate_limit`).
- **Bitácora**: cambios de vacantes, etapas, usuarios, contenido, accesos a CV y exportaciones.
- **ARCO**: el candidato descarga sus datos en JSON y puede eliminar su cuenta (borra CV, foto y datos en cascada).
- **Retención**: la tarea diaria avisa a los candidatos con N meses sin actividad (ajuste en Portal → Contenido, 24 por defecto) y elimina la cuenta 30 días después si no vuelven, salvo procesos de selección abiertos.
- El repositorio es **público**: nunca suba `.env*`, exportaciones (`*.csv`, `*.xlsx`), CVs ni datos personales. `.gitignore` ya los excluye.

## Analítica propia

`/api/eventos` registra `vista_vacante` (una por visitante cada 30 min), `postulacion_iniciada` y `postulacion_enviada`, con fuente normalizada a partir de UTM o referente (LinkedIn, Instagram, Facebook, WhatsApp, TikTok, Google, correo, otro, directo). La función SQL `estadisticas()` agrega todo para `/portal/estadisticas`.

## Tareas programadas

`/api/cron/diario` cierra vacantes vencidas, envía alertas, aplica la retención y limpia archivos y registros sin uso (CV huérfanos, límites de uso vencidos y bitácora de correos de más de 18 meses). Exige `Authorization: Bearer $CRON_SECRET`. Trabaja por lotes con un presupuesto de ~7 s para caber en el límite de las funciones gratuitas de Netlify; lo pendiente se completa en la siguiente llamada.

- `netlify/functions/tarea-programada.mts`: la llama **cada hora** (solo en el despliegue de producción).
- `.github/workflows/tarea-programada.yml`: la llama **diario** como respaldo y mantiene activo Supabase gratis (se pausa tras ~7 días sin actividad). Requiere la variable `SITIO_URL` y el secreto `CRON_SECRET`.
- `.github/workflows/respaldo.yml`: `pg_dump` semanal **cifrado** (AES-256, `RESPALDO_CLAVE`) como artefacto de 30 días.

Para probarla localmente:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/diario
```

## Despliegue (Netlify + Supabase gratis)

Paso a paso para quien no programa: [docs/guia-cuentas-gratis.md](docs/guia-cuentas-gratis.md). Verificación completa: [docs/checklist-lanzamiento.md](docs/checklist-lanzamiento.md).

- **Producción** = rama `main`. Cada publicación de producción cuesta 15 de los 300 créditos mensuales de Netlify: agrupe cambios.
- **Vistas previas** (gratis): cualquier otra rama en `https://<rama>--<sitio>.netlify.app` y cada *pull request*. Usan la URL propia en los enlaces de correo y no se indexan.
- Mientras producción viva en `*.netlify.app` tampoco se indexa (`robots.txt` bloquea todo) y las estadísticas incluyen datos DEMO; al definir `NEXT_PUBLIC_SITE_URL=https://maslowcg.com` pasa a modo producción completo (`next.config.ts`).
- **CV**: el navegador los sube directo a Supabase Storage (carpeta del usuario, protegida por RLS) y el servidor solo valida y registra la ruta (`src/lib/cv.ts`). Así no pasan por las funciones de Netlify, que aceptan cuerpos de ~6 MB.
- La base de datos se instala con GitHub → Actions → **Preparar sitio** → `base-de-datos` (o `supabase db push --remote="CADENA"`).

Probar localmente con el mismo motor de Netlify (opcional):

```bash
npx netlify-cli serve --offline --context branch-deploy
```
