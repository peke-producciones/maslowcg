import { expect, test } from "@playwright/test";
import { codigoDeCorreo, esLocal, primeraVacante, revisarAccesibilidad } from "./ayuda";

test.skip(!esLocal, "Crea cuentas: solo contra Supabase local");

test("registro con código, postulación con CV, guardadas, alerta, exportar y eliminar cuenta", async ({ page }) => {
  const correo = `e2e${Date.now()}@ejemplo.test`;
  const vacante = await primeraVacante(page);
  await page.goto(`${vacante}/postular`);
  await page.getByRole("link", { name: "Crear cuenta y postularme" }).click();
  await page.getByLabel("Nombre(s)").fill("Ana");
  await page.getByLabel("Apellidos").fill("Prueba López");
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill("clave1234");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Debe aceptar el aviso")).toBeVisible(); // consentimiento obligatorio
  await page.getByLabel("Contraseña", { exact: true }).fill("clave1234");
  await page.getByLabel(/Acepto el/).check();
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await page.getByLabel("Código de verificación").fill(await codigoDeCorreo(correo));
  await page.getByRole("button", { name: "Verificar código" }).click();
  await page.waitForURL((u) => u.pathname.endsWith("/postular"));
  await revisarAccesibilidad(page);

  // Un archivo que no es PDF se rechaza en el navegador, antes de subirse.
  await page.setInputFiles("input[type=file]", "e2e/fixtures/no-es-pdf.pdf");
  await expect(page.getByText("no es un PDF válido")).toBeVisible();
  // El CV válido se sube directo al almacenamiento privado.
  await page.setInputFiles("input[type=file]", "e2e/fixtures/cv-prueba.pdf");
  await expect(page.getByText("Listo para enviar")).toBeVisible();
  await page.getByLabel("Teléfono celular").fill("8112345678");
  await page.getByLabel(/Autorizo a Maslow/).check();
  await page.getByRole("button", { name: "Enviar postulación" }).click();
  await expect(page.getByText("Su postulación se envió correctamente")).toBeVisible();

  await page.goto("/candidato/postulaciones");
  await expect(page.getByText("Recibida").first()).toBeVisible();

  await page.goto(vacante);
  await page.getByRole("button", { name: "Guardar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Guardada" })).toBeVisible();

  await page.goto("/candidato/alertas");
  await page.getByLabel("Palabra clave").fill("recursos humanos");
  await page.getByRole("button", { name: "Crear alerta" }).click();
  await expect(page.getByText("Alerta guardada")).toBeVisible();

  const datos = await (await page.request.get("/candidato/privacidad/exportar")).json();
  expect(datos.cuenta.correo).toBe(correo);
  expect(datos.postulaciones).toHaveLength(1);
  const cv = await page.request.get("/candidato/cv");
  expect((await cv.body()).subarray(0, 5).toString()).toBe("%PDF-");

  await page.goto("/candidato/privacidad");
  await page.getByLabel("Para confirmar, escriba ELIMINAR").fill("ELIMINAR");
  await page.getByRole("button", { name: /Eliminar mi cuenta/ }).click();
  await page.waitForURL((u) => u.pathname.endsWith("/eliminada"));
  await page.goto("/cuenta/ingresar");
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill("clave1234");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByText("Correo o contraseña incorrectos")).toBeVisible();
});
