import { isSystemRole, projectPhaseSchema } from "@nutriland/shared";
import { describe, expect, it } from "vitest";

describe("isSystemRole", () => {
  it("acepta los roles preliminares", () => {
    expect(isSystemRole("administrator")).toBe(true);
    expect(isSystemRole("employee")).toBe(true);
    expect(isSystemRole("customer")).toBe(true);
  });

  it("rechaza valores que no pertenecen al conjunto preliminar", () => {
    expect(isSystemRole("admin")).toBe(false);
    expect(isSystemRole("Administrator")).toBe(false);
    expect(isSystemRole("")).toBe(false);
  });
});

describe("projectPhaseSchema", () => {
  it("exige un identificador de dos dígitos y un nombre", () => {
    expect(projectPhaseSchema.safeParse({ id: "01", name: "Inicialización" }).success).toBe(true);
    expect(projectPhaseSchema.safeParse({ id: "1", name: "Inicialización" }).success).toBe(false);
    expect(projectPhaseSchema.safeParse({ id: "01", name: "" }).success).toBe(false);
  });
});
