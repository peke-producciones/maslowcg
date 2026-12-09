import { defineConfig, devices } from "@playwright/test";

/**
 * Pruebas de punta a punta. Corren contra el entorno LOCAL (Supabase local + Mailpit):
 *   supabase start && npm run build && npm start   (en otra terminal)
 *   npm run test:e2e
 * Con E2E_URL se puede apuntar a otro servidor, pero las pruebas que crean usuarios
 * solo se ejecutan si Supabase es local (no tocan datos reales).
 */
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "e2e-reporte" }]],
  use: {
    baseURL: process.env.E2E_URL ?? "http://localhost:3000",
    locale: "es-MX",
    timezoneId: "America/Monterrey",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"] } },
    { name: "movil", use: { ...devices["Pixel 7"] }, testMatch: /publico\.spec\.ts/ },
  ],
  webServer: process.env.E2E_URL ? undefined : {
    command: "npm start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
