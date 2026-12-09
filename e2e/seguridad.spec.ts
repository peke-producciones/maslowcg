import { expect, test } from "@playwright/test";
import { borrarUsuario, crearCandidato, esLocal, ingresar } from "./ayuda";

test("sin sesión: áreas privadas redirigen a iniciar sesión", async ({ page }) => {
  for (const ruta of ["/candidato", "/portal", "/portal/estadisticas"]) {
    await page.goto(ruta);
    await expect(page).toHaveURL(/\/cuenta\/ingresar/);
  }
});

test("rutas de datos rechazan sin sesión", async ({ request }) => {
  for (const ruta of ["/portal/candidatos/exportar", "/portal/estadisticas/exportar", "/candidato/privacidad/exportar", "/candidato/cv"]) {
    const r = await request.get(ruta, { maxRedirects: 0 });
    expect([302, 303, 307, 401, 403]).toContain(r.status());
  }
  expect((await request.get("/api/cron/diario")).status()).toBe(401);
  expect((await request.get("/api/cron/diario", { headers: { authorization: "Bearer incorrecto" } })).status()).toBe(401);
});

test("un candidato no puede entrar al portal", async ({ page }) => {
  test.skip(!esLocal, "Crea cuentas: solo contra Supabase local");
  const c = await crearCandidato();
  try {
    await ingresar(page, c.correo, c.contrasena);
    await page.goto("/portal");
    await expect(page).not.toHaveURL(/\/portal/);
    const csv = await page.request.get("/portal/candidatos/exportar", { maxRedirects: 0 });
    expect(csv.status()).not.toBe(200);
  } finally {
    await borrarUsuario(c.id);
  }
});

test("el robots no indexa áreas privadas", async ({ request }) => {
  const t = await (await request.get("/robots.txt")).text();
  expect(t).toMatch(/Disallow: \/(portal|$)/m);
});
