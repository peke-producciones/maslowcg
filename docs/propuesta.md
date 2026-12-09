# Propuesta técnica y funcional — Nuevo maslowcg.com con bolsa de empleo

> Paso 2 del rediseño. Daniel indicó (9-dic-2026) avanzar con todo y resolver las dudas después. Todo lo que depende de una respuesta está marcado **[PENDIENTE]** y se concentra en la sección 11.

---

## 1. Resumen

Un solo sitio en `maslowcg.com`, con un solo diseño y un solo inicio de sesión, que reemplaza tres cosas:

| Hoy | Mañana |
|---|---|
| WordPress (Impreza + WPBakery + Slider Revolution) | Sitio institucional en Next.js con contenido editable desde el portal |
| Portal PHP "INIXIO" en `/jobfinderportal-master/` | Bolsa de empleo en `/vacantes` y panel de candidato en `/candidato` |
| "Portal Maslow" en `http://54.172.2.211/` | Portal interno en `/portal` para reclutadoras y administradores |

---

## 2. Arquitectura

```
 Candidato / Empresa (celular o escritorio)
            │ HTTPS
            ▼
 ┌─────────────────────────── Netlify ─────────────────────────────┐
 │  Next.js 16 (App Router, TypeScript, Tailwind CSS 4)            │
 │  · Páginas públicas pre-generadas (ISR, se refrescan solas)     │
 │  · Panel de candidato y portal Maslow (render en servidor)      │
 │  · Server Actions con validación (Zod) y anti-bots (Turnstile)  │
 │  · proxy.ts: sesión y redirecciones 301 de URLs viejas          │
 └───────────────┬───────────────────────────────┬─────────────────┘
                 │                               │
                 ▼                               ▼
 ┌──────────── Supabase ─────────────┐   ┌──────── Resend ────────┐
 │ Postgres + Row Level Security     │   │ Correos transaccionales│
 │ Auth (correo/contraseña, Google)  │   │ y de autenticación     │
 │ Storage privado: CV y fotos       │   └────────────────────────┘
 │ Storage público: imágenes del blog│
 └───────────────────────────────────┘   GA4 o Plausible  [PENDIENTE]
```

### Decisiones y por qué

| Decisión | Motivo |
|---|---|
| **Next.js 16 + Tailwind 4** (su preferencia) | SEO, rendimiento en celular, despliegue sencillo. |
| **Netlify + Supabase en planes gratuitos** | Requisito: operar sin costo. Netlify permite uso comercial en su plan gratuito; las vistas previas por rama no consumen créditos. Los CV se suben directo del navegador a Supabase para no rebasar el límite de tamaño de las funciones gratuitas. |
| **Modelo de caché clásico** (sin *Cache Components*) | La app tiene mucha sesión y cookies; el modelo clásico es más predecible. Las páginas públicas usan ISR (se regeneran cada pocos minutos y al publicar). |
| **Supabase** (su preferencia) | Postgres, autenticación, almacenamiento privado y RLS en un solo servicio. |
| **Portal propio como CMS** | Usted edita textos del sitio y artículos del blog desde `/portal/contenido`, con el mismo usuario. Evita otra cuenta y otro costo (Sanity, Contentful…). |
| **Rate limiting en Postgres** | Evita contratar Upstash/Redis. Suficiente para el volumen de Maslow. |
| **Analítica propia + GA4/Plausible** | El dashboard de reclutamiento (vistas, conversión, UTM) se calcula con eventos guardados en la base de datos, así que funciona aunque se bloqueen las cookies. GA4 o Plausible queda como complemento. |
| **Montserrat auto-hospedada** | Sin llamadas a Google Fonts: más rápido y sin cookies de terceros. |
| **Correos con "modo simulado"** | Sin llave de Resend, los correos se guardan en la bitácora en lugar de enviarse. Permite probar todo antes de tener cuentas. |

---

## 3. Mapa del sitio

### Sitio institucional
| Ruta | Contenido |
|---|---|
| `/` | Hero con doble llamada ("Busco prácticas o empleo" / "Busco talento"), servicios, vacantes recientes, cifras, franja Bienestar 2026, testimonios, blog, contacto |
| `/nosotros` | Quiénes somos, historia, vínculo universidad–empresa, equipo **[PENDIENTE: ¿sección de equipo?]** |
| `/filosofia` | "Inmejorable servicio", valores (Respeto, Equidad, Confiabilidad) y los 6 pilares |
| `/servicios` | Portafolio de servicios |
| `/servicios/reclutamiento` | Reclutamiento y selección **[texto nuevo, PENDIENTE de validar]** |
| `/servicios/administracion-de-practicantes` | Programa de practicantes y servicio social (TopBecarios **[PENDIENTE]**) |
| `/servicios/capacitacion` | Catálogo de cursos por categoría |
| `/servicios/coaching` | Coaching y consultoría |
| `/clientes` | Testimonios y logotipos de clientes y aliados **[PENDIENTE: permisos]** |
| `/bienestar` | Empresa Promotora de Bienestar 2026: distintivo + galería **[fotos PENDIENTES]** |
| `/blog`, `/blog/[slug]` | Artículos (se migran los 3 actuales) |
| `/contacto` | Formulario de cotización, datos, mapa |
| `/aviso-de-privacidad` | Aviso integral (clientes y candidatos) **[PENDIENTE: datos fiscales y revisión legal]** |
| `/terminos` | Términos y condiciones de uso de la bolsa de empleo |

### Bolsa de empleo (público)
| Ruta | Contenido |
|---|---|
| `/vacantes` | Listado con búsqueda y filtros (área, ciudad, modalidad, tipo, apoyo) |
| `/vacantes/[slug]` | Detalle, botón Postularme, compartir, WhatsApp del reclutador, JobPosting |
| `/vacantes/[slug]/opengraph-image` | Imagen para redes generada automáticamente |

### Cuenta y panel del candidato
`/cuenta/ingresar` · `/cuenta/registro` · `/cuenta/recuperar` · `/cuenta/nueva-contrasena`
`/candidato` (resumen) · `/candidato/perfil` · `/candidato/postulaciones` · `/candidato/favoritos` · `/candidato/alertas` · `/candidato/privacidad` (descargar datos / borrar cuenta)

### Portal Maslow (reclutadoras y administradores)
| Ruta | Rol |
|---|---|
| `/portal` | Inicio: pendientes, vacantes activas, postulaciones nuevas |
| `/portal/vacantes`, `/nueva`, `/[id]` | Crear, editar, duplicar, pausar, cerrar, archivar, vista previa |
| `/portal/vacantes/[id]/pipeline` | Kanban/tabla por etapa, CV, notas, etiquetas, correos |
| `/portal/candidatos`, `/[id]` | Base de candidatos con búsqueda y filtros |
| `/portal/estadisticas` | Dashboard con filtros por fecha y exportación CSV/Excel |
| `/portal/cotizaciones` | Solicitudes del formulario de contacto |
| `/portal/plantillas` | Plantillas de correo |
| `/portal/contenido` | Textos del sitio y blog (Administrador) |
| `/portal/usuarios` | Alta y roles del equipo (Administrador) |
| `/portal/bitacora` | Quién hizo qué (Administrador) |

El menú "Portal Maslow" se reemplaza por **"Acceso Maslow"** → `/portal`. **[PENDIENTE: confirmar qué hay en la IP 54.172.2.211.]**

---

## 4. Roles y cuentas del equipo

| Persona | Rol | Correo |
|---|---|---|
| Javier López — Director General (CEO) | **Administrador** | **[PENDIENTE]** |
| Daniel — Marketing digital | **Administrador** | **[PENDIENTE]** (no se guarda en el repo público) |
| Lic. Georgina Flores | **Reclutadora** | georgina.flores＠maslowcg.com · WhatsApp 813 705 9585 |
| Lizbeth Martínez | **Reclutadora** | lizbeth＠maslowcg.com · WhatsApp 811 741 9284 |

- Las cuentas se crean con el script `npm run equipo:crear`, que **envía una invitación por correo** para que cada quien defina su contraseña. Nunca se guardan contraseñas en el código.
- Mientras un correo esté pendiente, la persona aparece en `config/equipo.ts` con `correo: null` y el script la omite con un aviso.

| Permiso | Candidato | Reclutadora | Administrador |
|---|:-:|:-:|:-:|
| Ver vacantes publicadas | ✓ | ✓ | ✓ |
| Su perfil, CV y postulaciones | ✓ (solo lo suyo) | — | — |
| Crear y editar vacantes | — | Las suyas | Todas |
| Ver datos internos (cliente real, notas) | — | De sus vacantes | Todas |
| Pipeline y CV de postulantes | — | De sus vacantes | Todas |
| Base de candidatos (búsqueda) | — | ✓ | ✓ |
| Estadísticas | — | Sus vacantes | Todas |
| Contenido, usuarios, bitácora | — | — | ✓ |

---

## 5. Modelo de datos (Postgres)

```
auth.users ─1:1─ perfiles (rol: candidato | reclutador | admin)
                    │
                    ├─1:1─ candidatos (carrera, universidad, idiomas, CV…)
                    │          ├── favoritos ──────────── vacantes
                    │          ├── alertas
                    │          └── postulaciones ─┬─ historial_etapas
                    │                             ├─ notas_postulacion   (interno)
                    │                             └─ etiquetas_postulacion (interno)
                    │
                    └─(reclutador)── vacantes ─1:1─ vacantes_privado (interno)
                                        │
                                        └── eventos (vistas, postulaciones, UTM)
areas · plantillas_correo · correos · contactos · articulos · contenido_sitio · bitacora · rate_limits
```

| Tabla | Campos clave | Notas |
|---|---|---|
| `perfiles` | `id`, `rol`, `nombre`, `apellidos`, `correo`, `telefono`, `whatsapp`, `puesto`, `activo` | Se crea sola al registrarse (rol candidato). Solo un admin cambia roles. |
| `candidatos` | `carrera`, `nivel_estudios`, `semestre`, `universidad`, `idiomas` (lista), `habilidades`, `busca` (prácticas/servicio social/empleo), `modalidades`, `ciudad`, `estado`, `linkedin`, `foto_path`, `cv_path`, `cv_actualizado_at`, `consentimiento_at`, `consentimiento_version`, `ultima_actividad_at` | `ultima_actividad_at` alimenta la retención de 24 meses. |
| `areas` | `nombre`, `slug`, `orden` | 14 áreas depuradas de las 16 actuales. |
| `vacantes` | `slug`, `titulo`, `area_id`, `tipo`, `modalidad`, `ciudad`, `estado`, `horario`, `apoyo_min`, `apoyo_max`, `apoyo_a_convenir`, `descripcion_empresa` (genérica), `resumen`, `actividades`, `requisitos`, `prestaciones`, `reclutador_id`, `estatus`, `publicada_at`, `cerrada_at`, `vence_at`, `legacy_id` | **Nunca** contiene el nombre del cliente. `legacy_id` = id del portal viejo para la redirección 301. |
| `vacantes_privado` | `empresa_cliente`, `contacto_nombre`, `contacto_correo`, `contacto_telefono`, `notas`, `fecha_objetivo` | Tabla aparte: RLS impide cualquier lectura pública. |
| `postulaciones` | `vacante_id`, `candidato_id`, `etapa`, `mensaje`, `cv_path` (copia al postular), `fuente`/`utm_*`, `consentimiento_at` | Única por candidato y vacante. |
| `historial_etapas` | `de`, `a`, `autor_id`, `fecha` | Para "tiempo de cobertura" y auditoría. |
| `notas_postulacion`, `etiquetas_postulacion` | texto, autor | Solo staff. |
| `favoritos`, `alertas` | áreas, ciudades, tipos, modalidades, frecuencia | Alertas semanales o diarias. |
| `plantillas_correo`, `correos` | asunto y cuerpo con `{{nombre}}`, `{{vacante}}`… / registro de envíos | |
| `eventos` | `tipo` (vista_vacante, postulacion_iniciada, postulacion_enviada), `vacante_id`, `fuente`, `utm_*`, `visitante` (hash anónimo) | Sin IP ni datos personales. |
| `contactos` | solicitudes de cotización | |
| `articulos`, `contenido_sitio` | blog en Markdown / textos editables | |
| `bitacora` | `actor_id`, `accion`, `entidad`, `entidad_id`, `detalle` | Se llena con *triggers*; nadie puede editarla. |

**Etapas del pipeline:** Recibida → En revisión → Entrevista → Finalista → Contratado / Descartado.
El candidato ve: Recibida, En revisión, Entrevista, Finalista y **Cerrada** (Contratado y Descartado se muestran como "Proceso concluido"; el aviso al candidato se manda con plantilla).

**Estatus de una vacante:** Borrador → (En aprobación **[PENDIENTE: ¿Javier aprueba?]**) → Publicada ⇄ Pausada → Cerrada → Archivada. Solo "Publicada" es visible al público. Una vacante cerrada responde con una página "Esta vacante ya no está disponible" y sugiere vacantes similares (así no se rompen QR ni enlaces compartidos).

**Seguridad en la base de datos**
- RLS activado en **todas** las tablas. Funciones `es_staff()` y `es_admin()` leen el rol desde `perfiles`.
- Bucket `cvs` privado: ruta `{id_candidato}/…pdf`. El candidato lee y escribe solo su carpeta; staff solo lectura. Descargas con **URL firmada de 10 minutos** generada en el servidor.
- Bucket `fotos` privado (mismo esquema). Bucket `publico` para imágenes del blog.
- Límite de 5 MB y tipo `application/pdf` validado en el navegador, en el servidor (incluye revisar la firma `%PDF`) y en la configuración del bucket.
- Rate limiting por IP y por correo en registro, login, recuperación, postulación y contacto.

---

## 6. Flujos principales

### Candidato (meta: menos de 3 minutos desde el celular)
```
Instagram/WhatsApp ─► /vacantes/practicante-de-contabilidad-monterrey?utm_source=instagram
   └─► [Postularme] ─► ¿tiene sesión?
          ├─ No ─► Registro rápido (nombre, correo, contraseña, acepto aviso) ─┐
          └─ Sí ──────────────────────────────────────────────────────────────┤
   ◄──────────────────────────────────────────────────────────────────────────┘
   Paso 1: datos mínimos (teléfono, carrera, universidad, ciudad)
   Paso 2: subir CV (PDF ≤ 5 MB) — si ya tiene, se usa el guardado
   Paso 3: confirmar + consentimiento de envío de datos ─► "¡Postulación enviada!"
   └─► Correo de confirmación · estado visible en /candidato/postulaciones
```

### Reclutadora (meta: publicar en menos de 5 minutos)
```
/portal ─► [Nueva vacante] o [Duplicar] una anterior
   └─► Formulario en 3 bloques: Puesto · Condiciones · Datos internos (cliente real)
        └─► [Vista previa] (se ve tal como en público, sin datos internos)
             └─► [Publicar] ─► aparece en /vacantes (ISR) + alerta a candidatos que coinciden
/portal/vacantes/[id]/pipeline
   └─► Ver CV (URL firmada) · mover de etapa · nota · etiqueta · enviar correo de plantilla
```

### Administrador
Además de lo anterior: usuarios y roles, contenido del sitio y blog, bitácora y estadísticas globales.

---

## 7. Wireframes de baja fidelidad (celular primero)

**Inicio**
```
┌──────────────────────────────┐
│ [logo MASLOW]          [≡]   │
├──────────────────────────────┤
│ ⬡ patrón de panal (líneas)   │
│ Talento joven para           │
│ organizaciones que crecen    │
│ [Busco prácticas o empleo]   │  ← cian
│ [Busco talento / cotizar]    │  ← contorno blanco
├──────────────────────────────┤
│ Vacantes recientes      Ver →│
│ ┌──────────────────────────┐ │
│ │ Practicante de Contab.   │ │
│ │ Monterrey · Presencial   │ │
│ │ $8,000 mensuales         │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Portafolio de servicios (4)  │
├──────────────────────────────┤
│ [Distintivo FW 2026] Empresa │
│ Promotora de Bienestar 2026  │
│ [galería 2026 — PENDIENTE]   │
├──────────────────────────────┤
│ Cifras · Testimonios · Blog  │
│ Contacto / Cotización        │
└──────────────────────────────┘
```

**Listado de vacantes**
```
┌──────────────────────────────┐
│ 🔍 Puesto, carrera o palabra │
│ [Filtros (3)]   Ordenar ▾    │ → panel inferior con área, ciudad,
│ 12 vacantes                  │   modalidad, tipo, apoyo mín–máx
│ ┌──────────────────────────┐ │
│ │ PRÁCTICAS         ♡      │ │
│ │ Practicante de Derecho   │ │
│ │ Empresa del sector aero. │ │
│ │ ⌖ Apodaca · Presencial   │ │
│ │ $10,000/mes · hace 3 días│ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

**Detalle de vacante**
```
┌──────────────────────────────┐
│ ← Vacantes                   │
│ PRÁCTICAS · Legal            │
│ Practicante de Derecho       │
│ Empresa importante del sector│
│ ⌖ Apodaca, N.L. ⏱ L–V 9–14 h │
│ $ 10,000 mensuales           │
│ Actividades · Perfil ·       │
│ Prestaciones                 │
│ Reclutadora: Lic. Georgina F.│
│ Compartir: [WA] [in] [⧉]     │
├──────────────────────────────┤
│ [ Postularme ] [WhatsApp]    │ ← barra fija inferior
└──────────────────────────────┘
```

**Perfil de candidato**
```
┌──────────────────────────────┐
│ Hola, Ana          70% ▓▓▓░  │
│ [Perfil] [Postulaciones] [♡] │
│ CV: cv-ana.pdf  [Reemplazar] │
│ Datos · Estudios · Idiomas · │
│ Habilidades · Disponibilidad │
│ Mis postulaciones:           │
│ • Practicante Contab. ● En   │
│   revisión                   │
└──────────────────────────────┘
```

**Dashboard (escritorio)**
```
┌ Portal ─┬───────────────────────────────────────────────┐
│ Inicio  │ Rango: [01/11/2026 – 30/11/2026]  [Exportar]   │
│ Vacantes│ [Activas 14] [Postulaciones 236] [Conv. 7.8%]  │
│ Candid. │ [Tiempo prom. cobertura 18 días]               │
│ Estadís.│ Vistas vs postulaciones por vacante (barras)   │
│ Cotiz.  │ Postulaciones por área │ por ciudad │ por univ.│
│ Conten. │ Fuente de tráfico (IG, FB, LinkedIn, WA, dir.) │
│ Usuarios│ Activas/cerradas por reclutadora (tabla)       │
└─────────┴───────────────────────────────────────────────┘
```

---

## 8. SEO, rendimiento, accesibilidad y analítica

- **SEO:** metadatos por página, Open Graph, `sitemap.xml` dinámico (incluye vacantes publicadas), `robots.txt`, URLs amigables, datos estructurados `Organization`, `JobPosting` (con `hiringOrganization` = Maslow, nunca el cliente), `BreadcrumbList` y `Article`.
- **Rendimiento:** sin video pesado en el inicio; imágenes optimizadas con `next/image` (AVIF/WebP); fuentes locales; JavaScript mínimo en páginas públicas. Meta: Lighthouse ≥ 90 en móvil.
- **Accesibilidad (WCAG 2.1 AA):** contraste verificado (el cian `#1CBBF9` **no** se usa para texto sobre blanco: no alcanza 4.5:1; se usa en fondos, bordes, íconos y sobre navy), foco visible, navegación con teclado, etiquetas en formularios, mensajes de error asociados, `alt` en todas las imágenes.
- **Analítica:** eventos `vista_vacante`, `postulacion_iniciada` y `postulacion_enviada` guardados en la base de datos (para el dashboard) y enviados a GA4 o Plausible si se configura **[PENDIENTE: elegir]**. UTM reconocidos: instagram, facebook, linkedin, whatsapp, tiktok y directo.

---

## 9. Costos mensuales

> **Requisito: 0 USD/mes.** Límites aproximados a diciembre de 2026; verifíquelos en cada servicio, pueden cambiar.

| Servicio | Plan | Costo | Límite relevante | Para qué |
|---|---|---|---|---|
| **Netlify** | Free | 0 | 300 créditos/mes; cada publicación de producción cuesta 15 (vistas previas gratis) | Hospedaje del sitio. |
| **Supabase** | Free | 0 | 500 MB de base, 1 GB de archivos (≈ 2,000–5,000 CV), 50,000 usuarios activos/mes; se pausa tras ~7 días sin actividad (la tarea diaria lo evita); sin respaldos (se cubren con GitHub Actions) | Base de datos, usuarios y CV. |
| **Resend** | Free | 0 | 3,000 correos/mes, 100/día, 1 dominio | Correos de confirmación, alertas y avisos. |
| **Cloudflare Turnstile** | Free | 0 | — | Anti-bots en formularios. |
| **GitHub Actions** | Free (repo público) | 0 | Las tareas programadas se desactivan tras 60 días sin cambios en el repo (se reactivan con un clic) | Tarea diaria de respaldo, respaldo semanal cifrado, preparar el sitio. |
| **GA4** | Free | 0 | — | Analítica web **[PENDIENTE: confirmar GA4 o Plausible, que es de pago]**. |
| **Dominio y correo** | Se quedan en Bluehost | Sin cambio | — | Solo se cambian los registros DNS del sitio. |
| **Total** | | **0 USD/mes** | | |

**Cuándo convendría pagar** (no antes): si se rebasan 100 correos al día (Resend Pro ~20 USD), si los CV pasan de ~1 GB o se quieren respaldos diarios de archivos (Supabase Pro ~25 USD), o si se publican más de ~15 cambios al mes (Netlify Pro). Ningún cambio de plan requiere tocar el código.

Cuando el sitio nuevo esté en producción se podría cancelar el hospedaje web de Bluehost, **siempre y cuando** el dominio y el correo `@maslowcg.com` no dependan de él **[PENDIENTE: proveedor de correo]**.

---

## 10. Cuentas que usted debe crear (yo no creo cuentas ni manejo contraseñas)

Paso a paso, con la ubicación exacta de cada llave: [guia-cuentas-gratis.md](guia-cuentas-gratis.md).

| # | Cuenta | Dónde | Qué se copia / dónde se pega |
|---|---|---|---|
| 1 | **Supabase** | supabase.com → New project (región *East US*), plan Free | Project URL, *Publishable key* (`sb_publishable_…`), *Secret key* (`sb_secret_…`) y cadena *Session pooler* → Netlify y GitHub Secrets |
| 2 | **Resend** | resend.com → Domains → `maslowcg.com` (registros DNS en Bluehost, en subdominios: no afectan el correo) | `RESEND_API_KEY` → Netlify; también como contraseña SMTP en Supabase → Auth → SMTP |
| 3 | **Netlify** | netlify.com → Sign up with GitHub → importar `peke-producciones/maslowcg` (rama `main`), plan Free | Pegar las variables en Project configuration → Environment variables |
| 4 | **Cloudflare Turnstile** | dash.cloudflare.com → Turnstile → Add widget (no requiere mover el DNS) | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` → Netlify (solo Production) |
| 5 | **GitHub** (ya existe) | Repositorio → Settings → Secrets and variables → Actions | `SUPABASE_DB_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CRON_SECRET`, `RESPALDO_CLAVE`; variable `SITIO_URL` |
| 6 | **GA4** | analytics.google.com | `NEXT_PUBLIC_GA_ID` → Netlify |
| 7 | *(Opcional)* **Google OAuth** | console.cloud.google.com → Credenciales → ID de cliente OAuth | Se pega en Supabase → Auth → Providers → Google (no en el código) |

Las llaves van **solo** en `.env.local` (en su computadora, ignorado por Git), en las variables de entorno de Netlify y en los secretos de GitHub. La lista completa y comentada está en `.env.example`.

---

## 11. Pendientes (no bloquean la construcción)

| # | Pendiente | Qué se hizo mientras tanto |
|---|---|---|
| P1 | Exportación de la BD del portal y hoja de vacantes | Importador listo (`npm run vacantes:importar`); el sitio usa vacantes de ejemplo marcadas "DEMO". |
| P2 | ¿Migrar candidatos existentes? | No se migran hasta decidir. |
| P3 | ¿Qué es `54.172.2.211`? | Se reemplaza por "Acceso Maslow" → `/portal`. |
| P4 | ¿INIXIO desaparece? | No se usa en ninguna parte del sitio nuevo. |
| P5 | Proveedor de correo y acceso DNS | Checklist de lanzamiento incluye conservar registros MX. |
| P6 | Testimonios y logos de clientes | Se muestran los 6 testimonios actuales; logos marcados pendientes. |
| P7 | Cifras, dirección, teléfono, TopBecarios | Se usan los datos actuales del sitio. |
| P8 | Federico de las Casas / sección de equipo | Artículos migrados con su autoría; sin sección de equipo. |
| P9 | Razón social, RFC, domicilio fiscal, correo ARCO, revisión legal | Aviso y términos redactados con esos campos marcados **[PENDIENTE]**. |
| P10 | Correos de Javier y Daniel | `src/config/equipo.ts` los toma de `EQUIPO_CORREO_JAVIER` / `EQUIPO_CORREO_DANIEL`; mientras no existan, el script los omite. |
| P11 | ¿Javier aprueba vacantes? ¿Tope de 20? ¿Apoyo obligatorio? | Estatus "En aprobación" disponible pero desactivado; tope configurable (20); apoyo opcional con "A convenir". |
| P12 | URLs de los QR impresos | Se redirigen **todas** las URLs viejas del portal. |
| P13 | Presupuesto | Plan de la sección 9. |
| P14 | GA4 o Plausible; Google login | Ambos implementados y apagados hasta tener llaves. |
| P15 | Repositorio público | Recomendado hacerlo privado. Nada sensible se sube. |
| P16 | Logo vectorial | Se recortan los PNG recibidos. |
| P17 | Fotos 2026 de Bienestar | Galería con espacios marcados "Foto pendiente". |
