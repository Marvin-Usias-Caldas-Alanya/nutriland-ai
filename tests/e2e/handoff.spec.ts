import { expect, test } from "@playwright/test";

test("la solicitud humana llega a la bandeja sin Gemini", async ({ browser }) => {
  test.setTimeout(60_000);
  test.skip(
    !process.env.E2E_CUSTOMER_EMAIL ||
      !process.env.E2E_CUSTOMER_PASSWORD ||
      !process.env.E2E_EMPLOYEE_EMAIL ||
      !process.env.E2E_EMPLOYEE_PASSWORD,
    "sin cuentas locales",
  );

  const customerContext = await browser.newContext();
  const employeeContext = await browser.newContext();
  const customer = await customerContext.newPage();
  const employee = await employeeContext.newPage();

  await customer.goto("/iniciar-sesion");
  await customer.getByLabel("Correo").fill(process.env.E2E_CUSTOMER_EMAIL ?? "");
  await customer.getByLabel("Contraseña").fill(process.env.E2E_CUSTOMER_PASSWORD ?? "");
  await customer.getByRole("button", { name: "Ingresar" }).click();
  await expect(customer).toHaveURL(/\/cliente$/);

  await customer.goto("/cliente/asistente");
  await customer.getByRole("button", { name: "Nueva conversación" }).click();
  await expect(customer.getByText("Conversación lista")).toBeVisible();
  await customer.getByRole("button", { name: "Hablar con una persona" }).click();
  await expect(customer.getByText("Solicitud enviada")).toBeVisible();
  await expect(customer.getByText("No hay un tiempo de espera confirmado")).toBeVisible();
  await expect(
    customer.getByRole("button", { name: "En espera de un empleado" }).first(),
  ).toBeVisible();

  await employee.goto("/iniciar-sesion");
  await employee.getByLabel("Correo").fill(process.env.E2E_EMPLOYEE_EMAIL ?? "");
  await employee.getByLabel("Contraseña").fill(process.env.E2E_EMPLOYEE_PASSWORD ?? "");
  await employee.getByRole("button", { name: "Ingresar" }).click();
  await expect(employee).toHaveURL(/\/equipo$/);

  await employee.goto("/equipo/bandeja");
  await employee.getByText("El cliente solicitó atención de una persona.").last().click();
  await employee.getByRole("button", { name: "Tomar conversación" }).click();
  try {
    await employee.getByRole("textbox").fill("Te atiende el equipo de prueba.");
    await employee.getByRole("button", { name: "Enviar respuesta" }).click();
    await expect(employee.getByText("Te atiende el equipo de prueba.")).toBeVisible();
    await expect(customer.getByText("Te atiende el equipo de prueba.")).toBeVisible({
      timeout: 12_000,
    });
  } finally {
    await employee.getByRole("button", { name: "Devolver a la IA" }).click();
    await customerContext.close();
    await employeeContext.close();
  }
});
