import { expect, test } from "@playwright/test";

test("la pantalla inicial informa el estado real de Supabase", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Nutriland AI" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(/Supabase (configurado|no configurado)/);
  await expect(page.getByRole("button", { name: /Activar tema (oscuro|claro)/ })).toBeVisible();
});

test("el ingreso vacío no anuncia una sesión", async ({ page }) => {
  await page.goto("/iniciar-sesion");
  await page.getByRole("button", { name: "Ingresar" }).click();

  await expect(page.getByText("Ingresa un correo válido.")).toBeVisible();
  await expect(page.getByText("Sesión iniciada.")).toHaveCount(0);
});

test("las rutas privadas no muestran el panel sin una sesión", async ({ page }) => {
  await page.goto("/admin");

  const login = page.getByRole("heading", { name: "Ingresar" });
  const unconfigured = page.getByRole("status", { name: "Supabase no configurado" });
  await expect(login.or(unconfigured)).toBeVisible();
  await expect(page.getByText("Panel administrador")).toHaveCount(0);
});

test("la portada se mantiene usable en un ancho estrecho", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Nutriland AI" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Crear cuenta" }).first()).toBeVisible();
});

test("una cuenta de prueba entra al espacio que corresponde a su rol", async ({ page }) => {
  test.skip(
    !process.env.E2E_CUSTOMER_EMAIL || !process.env.E2E_CUSTOMER_PASSWORD,
    "sin cuenta local",
  );

  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo").fill(process.env.E2E_CUSTOMER_EMAIL ?? "");
  await page.getByLabel("Contraseña").fill(process.env.E2E_CUSTOMER_PASSWORD ?? "");
  await page.getByRole("button", { name: "Ingresar" }).click();

  await expect(page).toHaveURL(/\/cliente$/);
  await expect(page.getByRole("heading", { name: "Espacio del cliente" })).toBeVisible();
});
