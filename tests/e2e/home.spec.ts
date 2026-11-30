import { expect, test } from "@playwright/test";

test("la portada comercial abre el catálogo", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Nutriland AI" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Catálogo" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Activar tema (oscuro|claro)/ })).toBeVisible();
  await expect(page.getByText(/Supabase (configurado|no configurado)/)).toHaveCount(0);
});

test("el ingreso vacío no anuncia una sesión", async ({ page }) => {
  await page.goto("/iniciar-sesion");
  await page.getByRole("button", { name: "Ingresar" }).click();

  await expect(page.getByText("Ingresa un correo válido.")).toBeVisible();
  await expect(page.getByText("Sesión iniciada.")).toHaveCount(0);
});

test("las rutas privadas no muestran el panel sin una sesión", async ({ page }) => {
  await page.goto("/admin");

  await expect(page.getByRole("heading", { name: "Administración" })).toHaveCount(0);
});

test("la portada se mantiene usable en un ancho estrecho", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Nutriland AI" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Crear cuenta" }).first()).toBeVisible();
});

test("el catálogo público informa productos o su indisponibilidad", async ({ page }) => {
  await page.goto("/catalogo");

  await expect(page.getByRole("heading", { name: "Catálogo" })).toBeVisible();
  const product = page.getByRole("link", { name: "Ver producto" }).first();
  const unavailable = page.getByText("No pudimos consultar el catálogo.");
  const empty = page.getByText("No hay productos que coincidan con la búsqueda.");
  await expect(product.or(unavailable).or(empty)).toBeVisible();

  if ((await product.count()) > 0) {
    await product.click();
    await expect(page).toHaveURL(/\/catalogo\/.+/);
    await expect(page.getByText("Existencia no registrada").first()).toBeVisible();
    await expect(page.getByText("No es una indicación médica")).toBeVisible();
  }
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

test("la cuenta fixture ya no abre el panel administrativo", async ({ page }) => {
  test.skip(
    !process.env.E2E_ADMINISTRATOR_EMAIL || !process.env.E2E_ADMINISTRATOR_PASSWORD,
    "sin cuenta local",
  );

  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo").fill(process.env.E2E_ADMINISTRATOR_EMAIL ?? "");
  await page.getByLabel("Contraseña").fill(process.env.E2E_ADMINISTRATOR_PASSWORD ?? "");
  await page.getByRole("button", { name: "Ingresar" }).click();

  await expect(page).toHaveURL(/\/cliente$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/cliente$/);
  await expect(page.getByRole("heading", { name: "Resumen comercial" })).toHaveCount(0);
});
