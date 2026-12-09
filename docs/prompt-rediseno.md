# Prompt para Claude Code — Rediseño de maslowcg.com con bolsa de empleo integrada

Copia todo lo que está debajo de la línea y pégalo como primer mensaje en una sesión nueva de Claude Code, abierta en una carpeta vacía donde quieras el proyecto (por ejemplo `Desktop\Daniel\maslowcg-web`).

---

Eres el desarrollador principal de la nueva web de **Maslow Consulting Group** (Monterrey, N.L.), una consultora de Recursos Humanos: reclutamiento, administración de practicantes, capacitación y coaching/consultoría. Tu objetivo es entregar un sitio **en producción, funcional y con acabado profesional** que sustituya a https://maslowcg.com e integre una **bolsa de empleo tipo Indeed** en el mismo dominio y con el mismo diseño.

## 1. Situación actual (revísala tú mismo antes de proponer nada)
- **Sitio institucional:** WordPress 7.2 con el tema Impreza, WPBakery, Slider Revolution y Contact Form 7, alojado en Bluehost. Es una sola página con anclas (Inicio, Nosotros, Filosofía, Servicios, Artículos, Contacto), 3 páginas de servicio (`/administracion-de-practicantes/`, `/capacitacion`, `/coaching/`), 3 artículos de blog, logos de clientes, un formulario "Solicita una cotización" y un aviso de privacidad.
- **Bolsa de vacantes:** es una app PHP aparte en `https://maslowcg.com/jobfinderportal-master/` (plantilla "jobfinderportal" que todavía dice "INIXIO" en el título). Tiene `job_listing.php`, `job_details.php?id=N`, registro, login y filtros. Se ve y se siente como otro sitio.
- **Menú "Portal Maslow":** apunta a una IP sin HTTPS (`http://54.172.2.211/`). Hay que eliminarlo o integrarlo.
- **Ventana emergente "Certificación Wellbeing360 + V-PARTNER – Oct 2025":** usa 6 fotos (`reconocimiento1..6.jpg`) que hay que **cambiar por las de 2026**. Te las voy a pasar. Maslow es **Empresa Promotora de Bienestar 2026** (Factor Wellbeing 360 · Tecmilenio, Instituto de Bienestar Integral) y existe un distintivo oficial en PNG.
- Recorre ambos sitios con el navegador. Haz un inventario de páginas, textos, imágenes, formularios y vacantes vigentes, y guárdalo en `docs/inventario.md` antes de diseñar.

## 2. Lo que hay que construir

### A. Sitio institucional rediseñado
- Inicio, Nosotros, Filosofía y valores, Servicios (una página por servicio), Clientes/aliados, Blog (migra los artículos actuales), Contacto/cotización, Aviso de privacidad y Términos.
- **Filosofía:** "Inmejorable servicio". **Valores:** Respeto, Equidad y Confiabilidad.
- Sección o franja **"Empresa Promotora de Bienestar 2026"** con el distintivo oficial (sin alterarlo) y una galería con las fotos de 2026, en lugar del popup actual.
- Llamadas claras a los dos públicos: **"Busco prácticas o empleo"** (candidatos) y **"Busco talento / cotizar"** (empresas).

### B. Bolsa de empleo integrada (mismo dominio, mismo diseño, p. ej. `/vacantes`)
**Candidatos (registro con correo y contraseña; Google opcional):**
- Perfil: datos personales, carrera, semestre, universidad, idiomas, habilidades, disponibilidad (prácticas, servicio social o empleo; presencial, híbrido o remoto), ciudad y foto opcional.
- Subir y reemplazar el **CV en PDF** (máx. 5 MB, con validación de tipo y tamaño). El almacenamiento debe ser privado: solo el candidato y Maslow pueden verlo.
- Buscar vacantes con filtros (área, ciudad, modalidad, tipo: prácticas / servicio social / empleo, rango de apoyo económico) y búsqueda por texto.
- Postularse con un clic (con el perfil y el CV guardados), ver el estado de cada postulación (recibida, en revisión, entrevista, finalista, cerrada), guardar vacantes favoritas y recibir alertas por correo de vacantes nuevas de su interés.
- Descargar o borrar su cuenta y sus datos (derechos ARCO).

**Vacantes públicas:**
- Página por vacante con URL amigable (`/vacantes/practicante-de-derecho-tapachula`), título, ubicación, modalidad, horario, apoyo económico, actividades, perfil, prestaciones, reclutador y fecha de publicación.
- **Nunca se muestra el nombre de la empresa cliente:** se usa una descripción genérica ("Empresa importante del sector aeronáutico").
- Botón de compartir (WhatsApp, LinkedIn, copiar enlace), datos estructurados **JobPosting** (schema.org) para Google for Jobs, y una imagen Open Graph automática por vacante.
- Opción de contacto directo por WhatsApp con el reclutador asignado.

**Portal de Maslow (reclutadores y administradores):**
- Roles: **Administrador** (todo, incluidos usuarios y ajustes) y **Reclutador** (sus vacantes y candidatos).
- Crear, editar, duplicar, pausar, cerrar y archivar vacantes, con vista previa antes de publicar. Al cerrar, la vacante deja de verse en público pero conserva su historial.
- Campos internos que nunca se publican: empresa cliente real, contacto del cliente, notas y fecha objetivo.
- **Pipeline por vacante** (kanban o tabla): ver CV, perfil, notas internas, mover de etapa, etiquetar y enviar correo al candidato desde plantillas.
- Base de candidatos con búsqueda y filtros, para encontrar perfiles para vacantes nuevas.
- **Estadísticas (dashboard):**
  - Vistas y postulaciones por vacante y su tasa de conversión.
  - Tiempo promedio de cobertura.
  - Postulaciones por área, ciudad y universidad.
  - Vacantes activas y cerradas por reclutador.
  - Fuente de tráfico (UTM: Instagram, Facebook, LinkedIn, WhatsApp, directo).
  - Exportación a CSV/Excel y filtros por rango de fechas.
- Bitácora de acciones (quién creó, editó o cerró qué).

### C. Migración
- Importa las vacantes vigentes del portal actual y las que te pase en una hoja de cálculo.
- Mantén redirecciones 301 de las URLs viejas (`/jobfinderportal-master/job_details.php?id=N` → la vacante nueva, y las páginas de WordPress → sus equivalentes), para que no se rompan los QR de los flyers ya publicados.

## 3. Diseño
- **Colores de marca:** navy `#002857`, noche `#001938`, cian `#1CBBF9`, azul `#1B93FC`, blanco, plateado, gris y negro. Nada de amarillos ni de acentos fuera de esta paleta (el morado solo dentro del distintivo de Bienestar).
- Tipografía **Montserrat**. Motivo visual: hexágonos/panal de líneas finas.
- Estilo corporativo moderno, limpio y con mucho aire, a la altura de un portal como Indeed o LinkedIn Jobs pero con identidad Maslow. Mobile-first: la mayoría de los candidatos entran desde el celular por Instagram o WhatsApp.
- Todo en **español de México**. Accesibilidad **WCAG 2.1 AA**: contraste, foco visible, textos alternativos y formularios con etiquetas.
- Pídeme los logos (versión navy y versión plateada sobre navy), el distintivo FW 2026 y las fotos de 2026 cuando los necesites.

## 4. Requisitos técnicos
- Propón la arquitectura y **espera mi visto bueno antes de construir**. Mi preferencia inicial, salvo que tengas una razón mejor, es:
  - **Next.js** (App Router, TypeScript) + **Tailwind**.
  - **Supabase**: Postgres, Auth, Storage privado para los CV y Row Level Security por rol.
  - Correos con **Resend** y despliegue en **Vercel**, conectando el dominio maslowcg.com (hoy en Bluehost).
  - Un CMS ligero, o el propio panel de administración, para que yo pueda editar textos del sitio y artículos del blog sin programar.
- Explica en términos simples los costos mensuales estimados de cada servicio y qué cuentas tengo que crear yo. **Tú no creas cuentas ni metes contraseñas**: me pides que lo haga y me dices exactamente dónde pegar cada llave (en `.env.local` y en las variables de entorno de Vercel, nunca en el código).
- **Seguridad:**
  - RLS en todas las tablas: un candidato solo ve lo suyo y un reclutador solo lo de su rol.
  - Enlaces firmados y con expiración para descargar los CV.
  - Rate limiting y protección anti-bots (hCaptcha o Turnstile) en registro, login y postulación.
  - Validación en el servidor.
- **Privacidad (LFPDPPP, México):**
  - Aviso de privacidad actualizado para candidatos (CV y datos personales).
  - Consentimiento explícito al registrarse y al postularse.
  - Borrado de cuenta y política de retención de CV (p. ej., 24 meses sin actividad).
- **Rendimiento y SEO:** Lighthouse ≥ 90 en Performance, SEO y Accessibility (móvil); sitemap, robots, metadatos por página y Open Graph.
- **Analítica:** Google Analytics 4 o Plausible, con eventos de "vista de vacante", "postulación iniciada" y "postulación enviada".

## 5. Forma de trabajo
1. **Inventario y diagnóstico** del sitio y el portal actuales → `docs/inventario.md`.
2. **Propuesta:** arquitectura, mapa del sitio, modelo de datos (tablas y roles), flujos de candidato y reclutador, y wireframes de baja fidelidad de las pantallas clave → `docs/propuesta.md`. **Pausa para mi aprobación.**
3. **Sistema de diseño** (colores, tipografía, componentes) y maqueta en alta fidelidad de Inicio, Listado de vacantes, Detalle de vacante, Perfil de candidato y Dashboard. **Pausa para mi aprobación.**
4. **Construcción por fases**, con una demo funcionando en un enlace de preview de Vercel al terminar cada una:
   - Fase 1: sitio institucional + listado y detalle de vacantes públicas.
   - Fase 2: cuentas de candidato, perfil, CV y postulación.
   - Fase 3: portal de Maslow (vacantes, pipeline, correos).
   - Fase 4: estadísticas, migración y redirecciones.
5. **Pruebas:** pruebas automáticas de los flujos críticos (registro, postular, crear vacante, permisos por rol) con Playwright, más una revisión manual en celular y escritorio. Corrige todo antes de decir que una fase está lista.
6. **Lanzamiento:**
   - Checklist de salida (DNS, HTTPS, redirecciones, correo, respaldo de la base de datos).
   - Un **manual corto en español** para reclutadores (cómo publicar una vacante, revisar candidatos y ver estadísticas).
   - Un README técnico.

## 6. Definición de "terminado"
- Un candidato puede registrarse, completar su perfil, subir su CV y postularse desde el celular en menos de 3 minutos.
- Un reclutador puede publicar una vacante en menos de 5 minutos, ver quién se postuló, descargar CVs y mover candidatos de etapa.
- El dashboard muestra datos reales con filtros por fecha y se puede exportar.
- Ninguna vacante pública muestra el nombre del cliente.
- Las URLs viejas redirigen correctamente; el sitio carga con HTTPS en maslowcg.com y pasa los umbrales de Lighthouse.
- No quedan textos de plantilla (como "INIXIO"), enlaces rotos ni la IP antigua.

Empieza por el paso 1 y hazme las preguntas que necesites, todas juntas en un solo mensaje, antes del paso 2.
