# Inventario y diagnóstico — maslowcg.com (diciembre 2026)

> Paso 1 del rediseño. Revisión hecha el 9 de diciembre de 2026 sobre el sitio publicado (HTML, API REST de WordPress, sitemaps de Yoast y navegador móvil emulado).
> **Nota:** este repositorio es público. Por regla de marca, este documento **no** incluye nombres de empresas cliente asociadas a vacantes.

---

## 1. Resumen ejecutivo

| Tema | Hallazgo | Gravedad |
|---|---|---|
| Vacantes | El portal actual **muestra el nombre de la empresa cliente** en cada vacante y carga sus logotipos desde un buscador externo (`imgs.search.brave.com`). | **Alta** (rompe la regla de marca) |
| Identidad | El portal usa la marca **"INIXIO"** (título, logotipo, Instagram `inixio.mx`, otra página de Facebook) y el pie "This template is made with ♥ by Colorlib". Se ve como otro sitio. | Alta |
| Menú | "Portal Maslow" apunta a `http://54.172.2.211/` (IP sin HTTPS). Desde aquí responde 403. | Alta |
| Aviso de privacidad | Es de 2019, cita la LFPDPPP de 2010, parece plantilla de un consultorio ("después de 60 días de no asistir a su consulta…") y no cubre CV ni candidatos. | **Alta** (legal) |
| Popup | La ventana "Certificación Wellbeing360 + V-PARTNER – Oct 2025" se abre al entrar y tapa todo el inicio en celular. Las fotos son de 2025. | Media |
| SEO | Sin meta descripciones. El sitemap indexa 8 páginas de plantilla ("Portfolio Item One…" con *lorem ipsum*), "Maintenance Page" y "Search Results Page". | Media |
| Rendimiento | La portada descarga **~22 MB** en celular (sobre todo el video `maslow.mp4`), con 43 peticiones. | Media |
| Accesibilidad | 8 de 14 imágenes de la portada no tienen texto alternativo. Formulario con textos en inglés ("Fill out this field", "Select an option"). | Media |
| Analítica | No se detectó Google Analytics, Tag Manager ni Meta Pixel. | Media |
| Seguridad | La API pública de WordPress (`/wp-json/wp/v2/users`) expone el usuario administrador. | Baja–media |
| `www` | `https://www.maslowcg.com/` no respondió desde este entorno, y el logotipo y el enlace a Capacitación apuntan a `www`. **Por verificar** en un navegador normal. | Por verificar |

---

## 2. Sitio institucional (WordPress)

### 2.1 Stack detectado
- WordPress 7.2 · tema **Impreza** · **WPBakery** · **Slider Revolution 6.7.18** · Yoast SEO (sitemaps) · Contact Form 7 (instalado, pero el formulario de la portada es el nativo de Impreza) · plugin de Bluehost.
- Servidor Apache (Bluehost). Favicon: `wp-content/uploads/2019/07/favicon.png`.
- Logotipos en uso: `uploads/2017/07/logo_white.png` y `uploads/2017/07/logo_maslow_transparent.png` (PNG 327×150, no hay SVG).
- Color primario del tema: `#002a55` (cercano al navy de marca `#002857`). Texto `#333`, fondos alternos `#f6f6f6`.

### 2.2 Mapa de URLs actuales (todas a redirigir)

| URL actual | Tipo | Contenido | Destino propuesto |
|---|---|---|---|
| `/` | Página (one-page) | Inicio con anclas | `/` |
| `/#home`, `/#projects`, `/#advantages`, `/#team`, `/#blog`, `/#contact` | Anclas | Inicio, Nosotros, Filosofía, Servicios, Artículos, Contacto | Se resuelven en el cliente (las anclas no llegan al servidor) |
| `/administracion-de-practicantes/` | Página | Servicio | `/servicios/administracion-de-practicantes` |
| `/capacitacion/` | Página | Servicio | `/servicios/capacitacion` |
| `/coaching/` | Página | Servicio | `/servicios/coaching` |
| `/aviso-de-privacidad/` | Página | Aviso | `/aviso-de-privacidad` |
| `/diseno-de-procesos/` | Entrada | Blog | `/blog/diseno-de-procesos` |
| `/organizacion-exitosa/` | Entrada | Blog | `/blog/organizacion-exitosa` |
| `/todo-proceso-de-cambio/` | Entrada | Blog | `/blog/todo-proceso-de-cambio` |
| `/category/uncategorized/`, `/author/…/` | Archivo | Plantilla | `/blog` |
| `/portfolio/portfolio-item-one/` … `-eight/` | Portafolio | **Plantilla con lorem ipsum** | `/` (410 o 301) |
| `/maintenance-page/`, `/search-results-page/` | Página | Plantilla | `/` |
| `/wp-admin/`, `/wp-login.php`, `/feed/` | Sistema | — | 410 / `/blog` |

### 2.3 Inicio — secciones y textos

**Navegación:** Inicio · Nosotros · Filosofía · Servicios · Artículos · Contacto · Portal Maslow (IP). Incluye buscador.
**Hero (Slider Revolution, con video de fondo `maslow.mp4`):** "Maslow Consulting Group — Óptimas Soluciones de Recursos Humanos" · botones "Servicios" y "Nosotros".

**Nosotros** (tutea al lector; el nuevo sitio lo pasará a "usted"):
> En Maslow entendemos que el desarrollo de los empleados y la mejora de los procesos es una ventaja competitiva y una necesidad estratégica en mundo empresarial actual.
> Desarrolla tu negocio desarrollando a tu gente. Déjanos ser socio estratégico de tu organización ayudándote a maximizar su recurso más importante: Tu personal.
> Ofrecemos un enfoque colaborativo evaluando junto contigo las necesidades de coaching y entrenamiento para definir una estrategia efectiva y justo a la medida para el logro de tus resultados.
> Así mismo, somos vínculo entre instituciones educativas, sus estudiantes y las empresas … facilitando la preparación, lanzamiento y gestión de programas de becarios a nivel nacional.

**Filosofía** (6 pilares; hoy **no** aparecen "Inmejorable servicio" ni los valores Respeto, Equidad y Confiabilidad):
1. Aliados estratégicos a largo plazo
2. Excelencia y vanguardia en nuestros servicios
3. Servicio postventa ("Customer Success Program")
4. Costos eficientes y efectivos
5. Compromiso con el bienestar de nuestro personal
6. Inclusión, responsabilidad social y ambiental

**Servicios:** introducción + 3 tarjetas con imagen y *hover* (Administración de practicantes, Capacitación, Coaching).

**Testimonios** ("Gente que confía en Maslow Consulting Group…", carrusel, 6 citas con enlace al sitio de cada empresa): Grupo Vigia, Grupo Motomex, Cárnicos del Noreste, ABTEC, NR Grupo Constructor, American Audio. **No hay sección de logotipos de clientes**; solo estos testimonios. (Son clientes institucionales con testimonio publicado, no clientes de vacantes.)

**Artículos recientes:** las 3 entradas de 2019.

**Contadores:** "30+ Cursos en competencias blandas y duras" · "6+ Beneficios en administración de becas para practicantes".

**Contacto — "Solicita una cotización":**
- Belisario Domínguez 2470, Piso 4, Col. Obispado, Monterrey, N.L., C.P. 64060 · Tel. 81 1642 3068 · info＠maslowcg.com
- Campos: Nombre · Correo electrónico* · Teléfono · Ciudad · Servicio (Capacitación / Administración de Practicantes / Coaching Empresarial) · Mensaje*. Sin captcha visible ni casilla de consentimiento de privacidad.

**Pie:** "© 2026 Maslow Consulting Group | Aviso de Privacidad". Redes en la página: Facebook (`/maslowconsulting`) y LinkedIn. **Faltan Instagram y TikTok.**

**Popup** "Certificación Wellbeing360 + V-PARTNER – Oct 2025": 6 imágenes `uploads/2026/06/reconocimiento1..6.jpg` (alt "Imagen 1…6"); la sexta es el cartel "Empresas promotoras de bienestar 2025". En la biblioteca de medios hay 15 variantes más (`reconocimiento*-1..5.jpg`) sin usar.

### 2.4 Páginas de servicio

**Administración de practicantes** — menciona el programa **TopBecarios**:
- Servicio integral: búsqueda, selección, administración y desarrollo de practicantes.
- TopBecarios: vínculo entre instituciones educativas y estudiantes; experiencia profesional; transición al mundo laboral; "semillero de talentos".
- Imágenes: `q16_web_millennials_…jpg` (foto de stock extranjera), `maslow_intern.png`, `maslow_intern_02.png`.

**Capacitación** — objetivo y oferta, con 4 pestañas de cursos:
- *Desarrollo Humano:* Liderazgo, Trabajo en equipo, Formación de instructores, Negociación, Time management, Comunicación, Inteligencia emocional, Servicio al cliente, Lenguaje corporal, Prevención y manejo de estrés.
- *Industria y Sistemas de Gestión:* APQP, "LATF 16949:2016" (*probable errata de IATF 16949*), IMDS, ISO 14001:2015, "ISO 12011" (*probable errata de ISO 19011*), ISO 9001:2015, GMP, PPAP, 8 Disciplinas.
- *Productividad y Mejora Continua:* Lean Manufacturing, DMAIC–Six Sigma, Kaizen, Core Tools, DOE, GD&T básico, Minitab, MSA, SPC, 5S, Kanban, Poka Yoke, TPM, 7 herramientas de calidad.
- *Microsoft Office:* Excel, PowerPoint y Word (básico, intermedio y avanzado).

**Coaching** — objetivo: transformar la organización desarrollando directivos y mandos medios. 3 pestañas:
- *Gerencial y directivo:* Lenguaje corporal, PNL, Liderazgo, Grupal.
- *Con Design Thinking:* Ontológico, Mentoring, Teambuilding.
- *Resultados:* resolución de conflictos, trabajo en equipo y empatía, productividad, liderazgo positivo, cambio de cultura organizacional.

Las 3 páginas no tienen llamada a la acción ni formulario de cotización.

### 2.5 Blog (3 artículos, autor: Federico de las Casas, "Operations Director")

| Slug | Fecha | Palabras | Título |
|---|---|---|---|
| `diseno-de-procesos` | 17-jul-2019 | ~1,300 | Diseño de procesos 101: Hazlos para seres humanos |
| `organizacion-exitosa` | 10-jul-2019 | ~820 | Los tres indispensables para una organización exitosa: Semilla correcta, terreno fértil y mucha atención. |
| `todo-proceso-de-cambio` | 03-jul-2019 | ~800 | Todo proceso de cambio, mejora o búsqueda del logro de una nueva meta se basa en estos siete pasos |

Todos están en la categoría "Sin categoría" (existen "Capacitación de personal", "Coaching" y "Recursos Humanos" sin uso) y sus imágenes destacadas son fotos de stock genéricas de 2015.

### 2.6 Aviso de privacidad (779 palabras, última edición 9-jul-2019)
- No identifica razón social, RFC ni domicilio completo del responsable, ni medios para ejercer derechos ARCO.
- Mezcla "tus/sus"; trae erratas ("PARAS", "Envió", "se entenderá?").
- Vigencia de datos copiada de otro giro ("60 días de no asistir a su consulta").
- Remite al artículo 37 de la LFPDPPP de 2010. **Ojo:** en marzo de 2025 se publicó una nueva Ley Federal de Protección de Datos Personales en Posesión de los Particulares, y las funciones del INAI pasaron a la Secretaría Anticorrupción y Buen Gobierno. El aviso nuevo debe redactarse sobre la ley vigente y **validarse con un abogado**.
- No cubre candidatos, CV, postulaciones, cookies ni analítica.
- No hay página de Términos y condiciones.

### 2.7 Biblioteca de medios (58 archivos)
- **Reutilizables:** logotipos (PNG), favicon, `reconocimiento*.jpg` (2025), íconos de servicio `*_maslow.png`, `*_hover.png`.
- **Descartables:** placeholders del tema (`us-placeholder-*`, `woocommerce-placeholder.png`), fotos de stock de 2015 (incluida una de ejecutivos en Bangkok), `maslow.mp4` (pesado; evaluar si se conserva comprimido).
- **Ningún archivo es SVG.** Los logotipos nuevos están en `assets/brand/` (PNG, ver sección 7).

### 2.8 Medición rápida (celular emulado, Pixel 7)

| Página | Carga | LCP | Peticiones | Peso | Imágenes sin `alt` |
|---|---|---|---|---|---|
| Inicio | 1.6 s | 1.0 s* | 43 | ~22 MB | 8 de 14 |
| Administración de practicantes | 0.8 s | 0.5 s | 31 | ~4 MB | 5 de 11 |

\*El LCP medido corresponde al popup, que se abre sobre todo lo demás. Medido desde un centro de datos con buena red; en 4G real será notablemente peor por el peso.

---

## 3. Bolsa de vacantes (`/jobfinderportal-master/`)

### 3.1 Lo que se pudo revisar
El servidor tiene una verificación anti-bots que bloquea el acceso automatizado a `index.php`, `job_listing.php`, `job_details.php`, `login.php` y `register.php` (responden 409). Solo se pudo leer **la portada** (`/jobfinderportal-master/`). **El listado completo, el detalle de cada vacante, el registro y el login quedan pendientes** (ver preguntas).

### 3.2 Portada del portal
- **Título:** "INIXIO | Bolsa de prácticas y empleos". Logotipos `assets/img/inixio.jpg` e `inixioblanco.png`. Plantilla "Job Finder" de Colorlib (pie "This template is made with ♥ by Colorlib").
- **Menú:** Inicio (`index.php`) · Vacantes (`job_listing.php`) · Nosotros (`about.php`) · Contacto (`contact.php`) · Registrarse · Iniciar sesión.
- **Buscador:** categoría + ubicación (GET a `job_listing.php?category=N&location=…`).
- **16 categorías:** Administración General · Atención al Cliente / Experiencia del Usuario · Cadena de suministros / Compras · Calidad / Mejora Continua · Contabilidad · Diseño / Comunicación Visual · Finanzas / Contabilidad / Tesorería · Ingeniería / Mantenimiento · IT/Software · Legal / Compliance · Logística / Supply Chain · Marketing / Comunicación / Lealtad · Operaciones / Servicio al Cliente · Planeación Estratégica / Proyectos · Recursos Humanos / Gestión Organizacional · Ventas. *(Hay duplicados y traslapes: "Contabilidad" y "Finanzas / Contabilidad / Tesorería"; "Cadena de suministros" y "Logística / Supply Chain".)*
- **10 ubicaciones**, varias mal capturadas (", Nuevo Leon, Mexico", ", Home Office", "Nuevo Leon" sin acento): Nuevo León, CDMX, Jalisco, Home Office, Apodaca, Escobedo, Monterrey, San Nicolás, San Pedro G.G., Santa Catarina.
- **Categorías destacadas con conteo:** Contabilidad (2), Administración General (1), Legal / Compliance (1), Finanzas / Contabilidad / Tesorería (1). Esto sugiere **~5 vacantes activas**.
- **Vacantes visibles en la portada (4):**

| ID | Puesto | Ubicación | Apoyo / sueldo | Tipo | Antigüedad |
|---|---|---|---|---|---|
| 134 | Practicante de Administración, Neg. Internacional, Legal | Apodaca, N.L. | $10,000 | `intern` | ~1 mes |
| 133 | Técnico en Servicio Esterilizadores Quirófano | CDMX | $18,000 | `full_time` | ~1 mes |
| 116 | Practicante de contabilidad | Nuevo León | $8,000 | `intern` | ~5 meses |
| 100 | Practicante de contabilidad | Santa Catarina, N.L. | $8,000 | `intern` | ~5 meses |

  Las cuatro muestran **nombre y logotipo del cliente** (omitidos aquí a propósito). El rango se ve como "$10,000 - $10,000" y el tipo aparece en inglés (`intern`, `full_time`). Hay vacantes de hace 5 meses que siguen publicadas.
- **IDs:** llegan al menos a 134. Los QR impresos pueden apuntar a cualquier `job_details.php?id=N` histórico.
- **Contenido institucional:** "¿Cómo funciona?" (Busca, Postúlate, Consigue el puesto), tres frases de "Javier Lopez, Director General" con foto (`IngJavier.jpg`), "Más de 1k talentos", "Desde 2019", y datos de contacto iguales a los del WordPress.
- **Redes del portal:** Instagram `inixio.mx` y otra página de Facebook. **No coinciden** con las oficiales de Maslow.
- **Sin** HTTPS forzado ni datos estructurados `JobPosting`, así que no aparece en Google for Jobs.

### 3.3 URLs del portal a redirigir

| URL actual | Destino propuesto |
|---|---|
| `/jobfinderportal-master/` y `/index.php` | `/vacantes` |
| `/jobfinderportal-master/job_listing.php` (con `?category=N&location=…`) | `/vacantes` con filtros equivalentes |
| `/jobfinderportal-master/job_details.php?id=N` | `/vacantes/<slug>` (tabla de equivalencias `id → slug`). Si la vacante ya cerró: página "Esta vacante ya no está disponible" con vacantes similares |
| `/jobfinderportal-master/register.php`, `login.php` | `/cuenta/registro`, `/cuenta/ingresar` |
| `/jobfinderportal-master/about.php`, `contact.php` | `/nosotros`, `/contacto` |

---

## 4. "Portal Maslow" (`http://54.172.2.211/`)
IP pública (aparentemente AWS) sin dominio ni HTTPS. Desde este entorno responde 403, así que no se pudo ver qué contiene. Hay que decidir si se elimina o se integra (ver preguntas).

---

## 5. Inventario de formularios

| Formulario | Ubicación | Campos | Problemas |
|---|---|---|---|
| Solicita una cotización | Inicio `#contact` | Nombre, Correo*, Teléfono, Ciudad, Servicio, Mensaje* | Sin consentimiento de privacidad ni anti-spam visible; mensajes de error en inglés; no se sabe a qué buzón llega |
| Buscador del sitio | Encabezado | Texto | Lleva a la página de plantilla "Search Results Page" |
| Buscador de vacantes | Portal | Categoría, ubicación | Sin texto libre, modalidad, tipo ni rango de apoyo |
| Registro / login candidatos | Portal | No se pudo revisar | — |

---

## 6. Lo que hay que conservar, corregir o desechar

**Conservar (adaptado a "usted" y a la nueva identidad):** textos de Nosotros, los 6 pilares de filosofía (más "Inmejorable servicio" y los 3 valores), catálogos de Capacitación y Coaching, programa TopBecarios, testimonios (con permiso vigente), los 3 artículos, datos de contacto, categorías de vacantes (depuradas) y los pasos de "¿Cómo funciona?".

**Corregir:** erratas (IATF 16949, ISO 19011, "5´S"), ubicaciones mal capturadas, tipos de vacante en inglés, rango de sueldo duplicado, aviso de privacidad.

**Desechar:** marca INIXIO y créditos de Colorlib, nombres y logotipos de clientes en vacantes, logotipos tomados de Brave, IP del "Portal Maslow", páginas de plantilla (portfolio, maintenance, search results), popup, fotos de stock genéricas.

---

## 7. Assets recibidos en el repositorio

| Archivo | Tamaño | Observaciones |
|---|---|---|
| `assets/brand/Azul Horizontal.png` / `Azul Vertical.png` | 2363×1182 / 1372×1355 | **Logo plateado dentro de un recuadro navy** (`#002857`) con marco claro. No es un logo recortado. |
| `assets/brand/Blanco Horizontal.png` / `Blanco Vertical.png` | 2363×1182 / 1372×1355 | **Logo navy dentro de un recuadro blanco**. Mismo caso. |
| `assets/brand/Negro Horizontal.png` / `Negro Vertical.png` | 6419×2994 / 1372×1355 | Versión en negro. |
| `assets/distintivo-fw2026/DISTINDIGIT3-FW2026.PNG` | 495×800, fondo transparente | Distintivo a usar (sin recuadro blanco). Las versiones 1 (146×200) y 2 (313×500) son tamaños menores. |
| `assets/distintivo-fw2026/Manual_Distintivo_Digital-FW2026.pdf` | 7 págs. | Reglas: respetar el área de seguridad, siempre a color, y no alterar colores, ángulo, tipografía, proporciones ni orden; no agregar contornos ni elementos. Colores del distintivo: Pantone 330 C, 266 C (`#753BBD`) y 265 C (`#9063CD`). |

**Implicación:** para el encabezado (fondo blanco) y el pie (fondo navy) hace falta el logo **sin recuadro**. Se pueden recortar los PNG actuales, pero lo ideal es el archivo vectorial original (SVG, AI o PDF).

---

## 8. Pendientes para completar este inventario
1. Listado completo y detalle de las vacantes vigentes del portal (bloqueado por la verificación anti-bots; requiere exportación de la base de datos o acceso indicado por Maslow).
2. Revisar registro y login del portal y qué datos de candidatos (y CV) existen hoy.
3. Confirmar qué es y si se usa `http://54.172.2.211/`.
4. Verificar por qué `https://www.maslowcg.com/` no respondió.
5. Saber a qué buzón llega hoy el formulario de cotización y qué proveedor de correo usa `@maslowcg.com` (para no romperlo al mover el DNS).
