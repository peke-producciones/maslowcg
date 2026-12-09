import { expect, test } from "@playwright/test";
import { primeraVacante, revisarAccesibilidad, sinDesbordeHorizontal } from "./ayuda";

const paginas = ["/", "/vacantes", "/servicios", "/servicios/reclutamiento", "/nosotros", "/clientes", "/bienestar", "/blog", "/contacto", "/aviso-de-privacidad", "/cuenta/ingresar", "/cuenta/registro"];

test.describe("Sitio público", () => {
  for (const ruta of paginas) {
    test(`${ruta} carga, es accesible y no se desborda`, async ({ page }) => {
      const errores: string[] = [];
      page.on("pageerror", (e) => errores.push(e.message));
      const r = await page.goto(ruta);
      expect(r?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
      await sinDesbordeHorizontal(page);
      await revisarAccesibilidad(page);
      expect(errores).toEqual([]);
    });
  }

  test("detalle de vacante: datos estructurados, compartir y botón de postular", async ({ page }) => {
    const ruta = await primeraVacante(page);
    await page.goto(ruta);
    await expect(page.getByRole("link", { name: /Postularme/ }).first()).toBeVisible();
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await revisarAccesibilidad(page);
    await sinDesbordeHorizontal(page);
  });

  test("filtros del listado se reflejan en la URL", async ({ page }) => {
    await page.goto("/vacantes");
    await page.getByRole("searchbox").first().fill("practicante");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/q=practicante/);
  });

  test("404 amable", async ({ page }) => {
    const r = await page.goto("/esta-pagina-no-existe");
    expect(r?.status()).toBe(404);
    await expect(page.getByRole("link", { name: /vacantes/i }).first()).toBeVisible();
  });
});

test.describe("SEO y redirecciones", () => {
  test("robots y sitemap", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap:");
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("/vacantes</loc>");
  });

  const redirecciones: [string, RegExp][] = [
    ["/jobfinderportal-master/job_listing.php", /\/vacantes$/],
    ["/jobfinderportal-master/register.php", /\/cuenta\/registro$/],
    ["/jobfinderportal-master/job_details.php?id=999999", /\/vacantes$/],
    ["/capacitacion", /\/servicios\/capacitacion$/],
    ["/diseno-de-procesos", /\/blog\/diseno-de-procesos$/],
    ["/wp-login.php", /\/portal$/],
  ];
  for (const [desde, hacia] of redirecciones) {
    test(`301 ${desde}`, async ({ request }) => {
      const r = await request.get(desde, { maxRedirects: 0 });
      expect(r.status()).toBe(301);
      expect(r.headers().location).toMatch(hacia);
    });
  }
});
