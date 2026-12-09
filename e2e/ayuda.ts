import { config } from "dotenv";
config({ path: ".env.local" });
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SK = process.env.SUPABASE_SECRET_KEY ?? "";
export const esLocal = /127\.0\.0\.1|localhost/.test(SB_URL) && !!SK;
export const PW_EQUIPO = process.env.EQUIPO_PASSWORD_LOCAL ?? "";
export const MAILPIT = "http://127.0.0.1:54324";

const H = { apikey: SK, Authorization: `Bearer ${SK}`, "content-type": "application/json" };

/** Crea un candidato confirmado con la API de administración (solo Supabase local). */
export async function crearCandidato(nombre = "Prueba", apellidos = "E2E") {
  const correo = `e2e${Date.now()}${Math.floor(Math.random() * 1000)}@ejemplo.test`;
  const r = await fetch(`${SB_URL}/auth/v1/admin/users`, {
    method: "POST", headers: H,
    body: JSON.stringify({ email: correo, password: "clave1234", email_confirm: true, user_metadata: { nombre, apellidos } }),
  });
  const u = await r.json();
  if (!u.id) throw new Error(`No se creó el usuario: ${JSON.stringify(u)}`);
  return { id: u.id as string, correo, contrasena: "clave1234" };
}

export async function borrarUsuario(id: string) {
  await fetch(`${SB_URL}/auth/v1/admin/users/${id}`, { method: "DELETE", headers: H });
}

export async function rest<T = unknown>(ruta: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(`${SB_URL}/rest/v1/${ruta}`, { ...init, headers: { ...H, Prefer: "return=representation", ...(init.headers ?? {}) } });
  return r.json() as Promise<T>;
}

/** Código de 6 dígitos del último correo recibido en Mailpit. */
export async function codigoDeCorreo(correo: string) {
  for (let i = 0; i < 30; i++) {
    const r = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${correo}`)}`)).json();
    if (r.messages?.length) {
      const m = await (await fetch(`${MAILPIT}/api/v1/message/${r.messages[0].ID}`)).json();
      const c = String(m.Text || m.HTML).match(/\b(\d{6})\b/);
      if (c) return c[1];
    }
    await new Promise((res) => setTimeout(res, 500));
  }
  throw new Error("No llegó el código");
}

export async function ingresar(page: Page, correo: string, contrasena: string, siguiente = "") {
  await page.goto(`/cuenta/ingresar${siguiente ? `?siguiente=${encodeURIComponent(siguiente)}` : ""}`);
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill(contrasena);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/cuenta/ingresar"));
}

/** Revisión automática WCAG 2.1 A/AA con axe. */
export async function revisarAccesibilidad(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const graves = r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
  expect(graves, graves.join("\n")).toEqual([]);
}

export async function sinDesbordeHorizontal(page: Page) {
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(ancho, "la página se desborda horizontalmente").toBeLessThanOrEqual(0);
}

/** Primer enlace a una vacante en el listado público. */
export async function primeraVacante(page: Page) {
  await page.goto("/vacantes");
  const href = await page.locator('a[href^="/vacantes/"]').filter({ hasNotText: /^$/ }).first().getAttribute("href");
  if (!href) throw new Error("No hay vacantes publicadas (corra npm run vacantes:demo)");
  return href.split("?")[0];
}
