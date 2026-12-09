# Guía: poner el sitio en línea gratis (Netlify + Supabase)

Esta guía es para dejar **maslowcg.com nuevo** funcionando para mostrarlo y usarlo **sin pagar nada**. No necesita instalar programas: todo se hace desde el navegador.

- **Usted crea las cuentas y copia las llaves.** Las llaves se pegan **solo** en los lugares que indica esta guía (Netlify y GitHub). **Nunca** en el código, en un correo ni en el chat.
- **Bluehost se queda** como está: ahí siguen el dominio `maslowcg.com` y el correo `@maslowcg.com`. Al final, cuando el sitio esté aprobado, solo se cambian dos registros DNS en Bluehost (sección 9).
- Tiempo aproximado: 1 a 2 horas la primera vez.

Ninguno de estos servicios pide tarjeta en su plan gratuito.

| Servicio | Para qué | Plan |
|---|---|---|
| **Netlify** | Publica el sitio (lo construye desde GitHub) | Gratis |
| **Supabase** | Base de datos, usuarios y CV | Gratis |
| **Resend** | Envía los correos (códigos, alertas, avisos) | Gratis (3,000 correos al mes, 100 al día) |
| **Cloudflare Turnstile** | Anti-bots en formularios | Gratis |
| **GitHub** | Ya lo tiene: guarda el código, corre la tarea diaria y el respaldo | Gratis |

Tenga a la mano un documento privado (o un gestor de contraseñas) para anotar temporalmente lo que se va copiando. Al terminar, bórrelo.

---

## 1. Unir el trabajo a la rama principal (`main`)

Netlify publica la rama `main`, y los botones de GitHub de esta guía solo aparecen cuando los archivos están en `main`.

1. Pida que se abra el *pull request* de la rama `claude/bold-bardeen-vf7yhq` hacia `main` (o ábralo usted en GitHub → **Pull requests → New**).
2. Revíselo y presione **Merge pull request**.

> A partir de aquí, cada vez que algo se une a `main`, Netlify publica el sitio. Los cambios en otras ramas generan **vistas previas gratis** para revisar antes de unir (ver sección 8).

---

## 2. Supabase (base de datos)

1. Entre a **supabase.com** → *Start your project* → regístrese (puede usar *Continue with GitHub*).
2. **New project**:
   - *Name*: `maslowcg`
   - *Database Password*: presione **Generate a password** y **anótela** (se usa en el paso 5).
   - *Region*: **East US (North Virginia)** (la más cercana a Monterrey entre las disponibles).
   - Plan: **Free**.
3. Espere 1–2 minutos a que termine de crearse. Luego anote:

| Qué | Dónde está en Supabase | Se llamará |
|---|---|---|
| Project URL (`https://xxxx.supabase.co`) | Project Settings → **Data API** | `SUPABASE_URL` |
| Publishable key (`sb_publishable_…`) | Project Settings → **API Keys** | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| Secret key (`sb_secret_…`) — presione *Reveal* | Project Settings → **API Keys** | `SUPABASE_SECRET_KEY` (**secreta**) |
| Cadena de conexión | Botón **Connect** (arriba) → pestaña *Connection string* → **Session pooler**. Cambie `[YOUR-PASSWORD]` por la contraseña del paso 2 | `SUPABASE_DB_URL` (**secreta**) |

---

## 3. Resend (correos)

1. Entre a **resend.com** → *Get started* → regístrese.
2. **Domains → Add domain** → escriba `maslowcg.com` → región *North Virginia (us-east-1)*.
3. Resend mostrará 3 o 4 registros DNS (tipo **MX** y **TXT**). Agréguelos en Bluehost:
   - Bluehost → **Domains** → `maslowcg.com` → **DNS** (Zone editor) → *Add record*.
   - Copie **exactamente** tipo, nombre (*Host*), valor y prioridad.
   - Estos registros van en subdominios (`send` y `resend._domainkey`): **no tocan** el correo actual de `@maslowcg.com`. No borre ni modifique ningún registro existente.
4. De regreso en Resend presione **Verify DNS records**. Puede tardar de minutos a unas horas.
5. **API Keys → Create API key** → *Permission*: **Sending access** → *Domain*: `maslowcg.com`. Anótela: `RESEND_API_KEY` (**secreta**).

---

## 4. Configurar Supabase (inicio de sesión y correos)

En su proyecto de Supabase:

1. **Authentication → Emails → SMTP Settings** → *Enable custom SMTP*:
   - *Sender email*: `vacantes@maslowcg.com` · *Sender name*: `Maslow Consulting Group`
   - *Host*: `smtp.resend.com` · *Port*: `465` · *Username*: `resend` · *Password*: su `RESEND_API_KEY`
   - Guardar. (Sin esto Supabase solo envía unos cuantos correos por hora.)
2. **Authentication → Emails → Templates**: para cada plantilla, copie el asunto y el contenido de los archivos de la carpeta `supabase/templates/` del repositorio:
   - *Confirm signup* ← `confirmacion.html`
   - *Invite user* ← `invitacion.html`
   - *Reset password* ← `recuperacion.html`
   - *Change email address* ← `cambio-correo.html`
   - Los asuntos están en `supabase/config.jsonc` (busque `"subject"`).
3. **Authentication → Sign In / Providers → Email**: *Confirm email* **activado**; *Email OTP Length* `6`; *Email OTP Expiration* `3600`.
4. **Authentication → URL Configuration**: déjelo para el paso 7 (aún no tiene la dirección de Netlify).

---

## 5. Secretos en GitHub y preparar la base de datos

En GitHub, en el repositorio **peke-producciones/maslowcg** → **Settings → Secrets and variables → Actions**.

**Pestaña *Secrets* → New repository secret** (uno por uno):

| Nombre | Valor |
|---|---|
| `SUPABASE_DB_URL` | La cadena *Session pooler* del paso 2 (con su contraseña) |
| `SUPABASE_URL` | Project URL de Supabase |
| `SUPABASE_SECRET_KEY` | Secret key de Supabase |
| `CRON_SECRET` | Una cadena aleatoria larga. Puede generarla en **1password.com/password-generator** (32+ caracteres, sin símbolos). Anótela: va también en Netlify |
| `RESPALDO_CLAVE` | Otra contraseña larga, **distinta**, para cifrar los respaldos. Guárdela en un lugar seguro: sin ella no se puede restaurar un respaldo |
| `EQUIPO_CORREO_JAVIER` | Correo de Javier López (cuando lo tenga) |
| `EQUIPO_CORREO_DANIEL` | Correo de Daniel (cuando lo tenga) |

Los secretos no se pueden volver a leer después de guardarse (solo reemplazar), y GitHub los oculta en los registros.

Luego, **preparar la base de datos**:

1. Pestaña **Actions** del repositorio → a la izquierda **Preparar sitio** → **Run workflow** → *¿Qué hacer?* = `base-de-datos` → **Run workflow**.
2. Espere la palomita verde (1–2 minutos). Si sale una X roja, abra la ejecución y revise el mensaje (normalmente es la contraseña dentro de `SUPABASE_DB_URL`).

---

## 6. Netlify (publicar el sitio)

1. Entre a **netlify.com** → *Sign up* → **Sign up with GitHub**. Plan **Free**.
2. **Add new project → Import an existing project → GitHub** → autorice el acceso → elija `peke-producciones/maslowcg`.
3. *Project name*: `maslowcg` (si está ocupado, otro parecido; la dirección será `https://<nombre>.netlify.app`).
4. *Branch to deploy*: **main**. El resto ya viene de `netlify.toml`: no lo cambie.
5. **Antes de presionar Deploy**, abra **Add environment variables** (o, si ya lo creó, **Project configuration → Environment variables → Add a variable**) y agregue:

| Variable | Valor | ¿Secreta? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL de Supabase | no |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key | no |
| `SUPABASE_SECRET_KEY` | Secret key | **sí** (marque *Contains secret values*) |
| `RESEND_API_KEY` | Llave de Resend | **sí** |
| `CORREO_REMITENTE` | `Maslow Consulting Group <vacantes@maslowcg.com>` | no |
| `CORREO_AVISOS_INTERNOS` | Buzón que recibe las cotizaciones (p. ej. `info@maslowcg.com`) | no |
| `CRON_SECRET` | El mismo valor que puso en GitHub | **sí** |
| `EQUIPO_CORREO_JAVIER`, `EQUIPO_CORREO_DANIEL` | Igual que en GitHub | no |

   **No** agregue `NEXT_PUBLIC_SITE_URL` todavía: mientras el sitio esté en `*.netlify.app`, Netlify da la dirección sola. **No** agregue `EQUIPO_PASSWORD_LOCAL` (solo es para desarrollo).

6. **Deploy**. La primera publicación tarda 3–5 minutos. Anote la dirección (`https://<nombre>.netlify.app`).

> Si agregó o cambió variables después de publicar: **Deploys → Trigger deploy → Deploy project** para que tomen efecto.

---

## 7. Conectar todo con la dirección de Netlify

1. **Supabase → Authentication → URL Configuration**:
   - *Site URL*: `https://<nombre>.netlify.app`
   - *Redirect URLs* → *Add URL* (una por una):
     - `https://<nombre>.netlify.app/**`
     - `https://*--<nombre>.netlify.app/**` (vistas previas de ramas)
     - `http://localhost:3000/**`
2. **GitHub → Settings → Secrets and variables → Actions → pestaña *Variables* → New repository variable**:
   - `SITIO_URL` = `https://<nombre>.netlify.app` (sin diagonal al final)
3. **Cloudflare Turnstile** (anti-bots):
   - **dash.cloudflare.com** → regístrese (gratis; **no** necesita mover el dominio a Cloudflare) → **Turnstile → Add widget**.
   - *Hostnames*: `<nombre>.netlify.app` (y después `maslowcg.com`). *Widget mode*: **Managed**.
   - Copie *Site Key* y *Secret Key* y agréguelas en **Netlify → Environment variables** como `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY` (secreta). Al agregarlas elija **Different value for each deploy context** y ponga el valor **solo en *Production*** (las vistas previas tienen otra dirección y Turnstile las rechazaría; sin llaves la verificación se omite ahí).
   - **Trigger deploy** para que tomen efecto.
4. **Invitar al equipo**: GitHub → Actions → **Preparar sitio** → `equipo`. Cada persona recibe un correo para crear su contraseña y entrar a `/portal`. Las personas sin correo configurado se omiten (aparecen como "PENDIENTE" en el registro de la ejecución).
5. **Vacantes de ejemplo** para la demostración: Actions → **Preparar sitio** → `vacantes-demo`. (Más adelante, `borrar-demo` las elimina.)

Listo: el sitio ya se puede mostrar en `https://<nombre>.netlify.app`. Mientras esté en esa dirección **no aparece en Google** (para no competir con el maslowcg.com actual).

---

## 8. Cómo se trabaja sin gastar

**Créditos de Netlify.** El plan gratuito da **300 créditos al mes**. Cada publicación de `main` (producción) cuesta **15 créditos**; las **vistas previas** de otras ramas y de *pull requests* **no cuestan**. Visitas, funciones y tráfico gastan muy poco a este volumen. Para no agotarlos:

- Junte varios cambios y únalos a `main` de una vez (por ejemplo, una vez a la semana). Máximo recomendable: unas 10 publicaciones al mes.
- Revise los cambios en la vista previa de la rama: `https://<rama>--<nombre>.netlify.app`. En Netlify → **Project configuration → Build & deploy → Branches and deploy contexts**, deje *Branch deploys* en **All** y *Deploy Previews* activado.
- Consumo actual: Netlify → **Usage & billing** (o *Team overview*). Si se agotan, el sitio se pausa hasta el siguiente mes, así que conviene vigilarlo.

**Tareas automáticas (ya configuradas en el código):**

- **Cada hora** (función programada de Netlify, solo en producción) y **cada día** (GitHub Actions, como respaldo): cierra vacantes vencidas, envía alertas de vacantes, aplica la retención de datos y limpia archivos sin uso. Estas llamadas, además, mantienen activo Supabase (el plan gratuito **se pausa tras ~7 días sin actividad**).
- **Cada domingo**: respaldo **cifrado** de la base de datos en GitHub → Actions → *Respaldo semanal* (se conserva 30 días). Incluye datos, no los PDF de CV.
- GitHub desactiva las tareas programadas si el repositorio pasa **60 días sin cambios**. Si ocurre, GitHub avisa por correo; se reactivan en Actions → *Tarea programada* → **Enable workflow**.

**Límites del plan gratuito de Supabase** (aprox.): 500 MB de base de datos, 1 GB de archivos (≈ 2,000–5,000 CV), 50,000 usuarios activos al mes. Uso actual: Supabase → **Usage**. Si algún día se acerca al límite, el siguiente paso es Supabase Pro (~25 USD/mes) y nada del código cambia.

**Si Supabase se llegara a pausar:** Supabase → su proyecto → **Restore project** (tarda unos minutos; no se pierden datos).

---

## 9. Cuando el sitio esté aprobado: usar maslowcg.com

Haga esto **solo** cuando decidan reemplazar el sitio actual de WordPress.

1. **Netlify → Domain management → Add a domain** → `maslowcg.com` → *Verify* → *Add domain*. Netlify le indicará los registros DNS (normalmente: registro **A** de `@` y **CNAME** de `www` hacia `<nombre>.netlify.app`). Netlify activa HTTPS solo.
2. **Bluehost → DNS**: primero **anote todos los registros actuales**. Cambie **solo** el registro A de `@` y el de `www` según indique Netlify. **No toque** los registros MX, SPF, DKIM, DMARC ni los de Resend: de ellos depende el correo.
3. **Netlify → Environment variables**: agregue `NEXT_PUBLIC_SITE_URL` = `https://maslowcg.com` y vuelva a publicar (*Trigger deploy*). Desde ese momento el sitio **sí** se indexa en Google.
4. **Supabase → URL Configuration**: *Site URL* `https://maslowcg.com`; agregue `https://maslowcg.com/**` y `https://www.maslowcg.com/**` a *Redirect URLs*.
5. **GitHub → Variables**: cambie `SITIO_URL` a `https://maslowcg.com`.
6. **Turnstile**: agregue `maslowcg.com` y `www.maslowcg.com` a los *Hostnames* del widget.
7. Siga la sección **G** de [checklist-lanzamiento.md](checklist-lanzamiento.md) para verificar redirecciones, Google Search Console, etc.

---

## Resumen: qué llave va dónde

| Llave | Netlify | GitHub (Secrets) | GitHub (Variables) | Supabase |
|---|:-:|:-:|:-:|:-:|
| Project URL de Supabase | `NEXT_PUBLIC_SUPABASE_URL` | `SUPABASE_URL` | | |
| Publishable key | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | | | |
| Secret key | `SUPABASE_SECRET_KEY` | `SUPABASE_SECRET_KEY` | | |
| Cadena Session pooler | | `SUPABASE_DB_URL` | | |
| Llave de Resend | `RESEND_API_KEY` | | | SMTP → Password |
| Cadena aleatoria de tareas | `CRON_SECRET` | `CRON_SECRET` | | |
| Contraseña de respaldos | | `RESPALDO_CLAVE` | | |
| Turnstile (sitio / secreta) | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` (solo *Production*) | | | |
| Dirección del sitio | `NEXT_PUBLIC_SITE_URL` (solo al usar maslowcg.com) | | `SITIO_URL` | URL Configuration |
| Correos de Javier y Daniel | `EQUIPO_CORREO_JAVIER`, `EQUIPO_CORREO_DANIEL` | los mismos | | |

Si alguien que tenía acceso deja el equipo: cambie `CRON_SECRET`, la *Secret key* de Supabase (*API Keys → Roll*), la llave de Resend y la contraseña de la base de datos, y actualícelas en Netlify y GitHub.
