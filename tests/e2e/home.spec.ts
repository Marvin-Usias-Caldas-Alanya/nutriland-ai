import { expect, test } from "@playwright/test";

test("la pantalla inicial informa la fase y que Supabase no está configurado", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Nutriland AI" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Supabase no configurado");
  await expect(page.getByRole("button", { name: "Activar tema oscuro" })).toBeVisible();
});
