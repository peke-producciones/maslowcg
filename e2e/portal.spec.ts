import { expect, test } from "@playwright/test";
import { borrarUsuario, crearCandidato, esLocal, ingresar, PW_EQUIPO, rest, revisarAccesibilidad, sinDesbordeHorizontal } from "./ayuda";

// Cuentas locales creadas con: npm run equipo:crear -- --local
const RECLUTADORA = "georgina.flores@maslowcg.com";
const ADMIN = "javier@ejemplo.test";

test.skip(!esLocal || !PW_EQUIPO, "Usa las cuentas locales del equipo (EQUIPO_PASSWORD_LOCAL)");

test("reclutadora: vacante sin nombre del cliente, pipeline, nota, etiqueta y correo", async ({ page }) => {
  await ingresar(page, RECLUTADORA, PW_EQUIPO);
  await expect(page).toHaveURL(/\/portal$/);

  await page.goto("/portal/vacantes/nueva");
  const titulo = `Practicante E2E ${Date.now()}`;
  await page.getByLabel("Título del puesto").fill(titulo);
  await page.getByLabel("Área").selectOption({ index: 1 });
  await page.getByLabel("Ciudad").fill("Monterrey");
  await page.getByLabel("Resumen").fill("Apoyo en compras y proveedores para una empresa manufacturera.");
  await page.getByLabel("Actividades").fill("Cotizar con proveedores");
  await page.getByLabel("Perfil / requisitos").fill("Estudiante de Ingeniería Industrial");
  await page.getByLabel("Empresa cliente").fill("Aceros Zeta");
  await page.getByLabel("Descripción de la empresa (sin su nombre)").fill("Aceros Zeta, líder en acero.");
  await page.getByRole("button", { name: /Publicar/ }).click();
  await expect(page.getByText(/menciona a “Aceros Zeta”/)).toBeVisible();
  await expect(page.getByLabel("Título del puesto")).toHaveValue(titulo); // no se pierde lo capturado
  await page.getByLabel("Descripción de la empresa (sin su nombre)").fill("Empresa líder del sector acerero.");
  await page.getByRole("button", { name: /Publicar/ }).click();
  await page.waitForURL(/\/portal\/vacantes\/[0-9a-f-]{36}/);
  const vacanteId = new URL(page.url()).pathname.split("/").pop()!;

  const [{ slug }] = await rest<{ slug: string }[]>(`vacantes?id=eq.${vacanteId}&select=slug`);
  const publica = await (await page.request.get(`/vacantes/${slug}`)).text();
  expect(publica).toContain(titulo);
  expect(publica).not.toContain("Aceros Zeta");

  const cand = await crearCandidato("Carla", "Ensayo");
  try {
    const [post] = await rest<{ id: string }[]>("postulaciones", { method: "POST", body: JSON.stringify({ vacante_id: vacanteId, candidato_id: cand.id, fuente: "linkedin" }) });
    await page.goto(`/portal/postulaciones/${post.id}`);
    await revisarAccesibilidad(page);
    await page.getByLabel("Mover a etapa").first().selectOption("entrevista");
    await page.getByRole("button", { name: "Mover" }).first().click();
    await expect.poll(async () => (await rest<{ etapa: string }[]>(`postulaciones?id=eq.${post.id}&select=etapa`))[0].etapa).toBe("entrevista");
    await page.reload();
    await page.getByLabel("Nueva nota interna").fill("Buena comunicación.");
    await page.getByRole("button", { name: "Agregar nota" }).click();
    await expect(page.getByText("Buena comunicación.").last()).toBeVisible();
    await page.getByLabel("Nueva etiqueta").fill("inglés avanzado");
    await page.getByRole("button", { name: "Agregar", exact: true }).click();
    await expect(page.getByText("inglés avanzado").first()).toBeVisible();
    await page.getByRole("button", { name: "Enviar correo al candidato" }).click();
    await expect(page.getByText(/Correo (enviado|registrado)/)).toBeVisible();

    const csv = await page.request.get("/portal/candidatos/exportar");
    expect(await csv.text()).toContain("Carla");
  } finally {
    await borrarUsuario(cand.id);
  }

  await page.goto(`/portal/vacantes/${vacanteId}`);
  await page.getByRole("button", { name: "Pausar" }).first().click();
  await expect.poll(async () => (await page.request.get("/vacantes")).text().then((t) => t.includes(titulo))).toBe(false);
  await rest(`vacantes?id=eq.${vacanteId}`, { method: "DELETE" });
});

test("reclutadora no entra a usuarios ni bitácora; estadísticas cargan", async ({ page }) => {
  await ingresar(page, RECLUTADORA, PW_EQUIPO);
  await page.goto("/portal/usuarios");
  await expect(page).toHaveURL(/aviso=solo-admin/);
  await page.goto("/portal/estadisticas?periodo=90");
  await expect(page.getByRole("heading", { name: "Estadísticas" })).toBeVisible();
  await revisarAccesibilidad(page);
  const xlsx = await page.request.get("/portal/estadisticas/exportar?periodo=90&formato=xlsx");
  expect(xlsx.headers()["content-type"]).toContain("spreadsheetml");
});

test("administrador: usuarios y bitácora", async ({ page }) => {
  await ingresar(page, ADMIN, PW_EQUIPO);
  await page.goto("/portal/usuarios");
  await expect(page.getByRole("heading", { name: "Usuarios del portal" })).toBeVisible();
  await page.goto("/portal/bitacora");
  await expect(page.locator("tbody tr").first()).toBeVisible();
});

test.describe("portal en móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("sin desbordes", async ({ page }) => {
    await ingresar(page, RECLUTADORA, PW_EQUIPO);
    for (const ruta of ["/portal", "/portal/vacantes", "/portal/candidatos", "/portal/estadisticas", "/portal/vacantes/nueva"]) {
      await page.goto(ruta);
      await sinDesbordeHorizontal(page);
    }
  });
});
