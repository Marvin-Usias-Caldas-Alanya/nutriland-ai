import { readPrefersDark, resolveTheme } from "@/features/shell/theme.ts";
import { describe, expect, it } from "vitest";

describe("resolveTheme", () => {
  it("prioriza el valor guardado cuando es válido", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("usa la preferencia del sistema si no hay un valor válido", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme("sistema", false)).toBe("light");
  });
});

describe("readPrefersDark", () => {
  it("no asume tema oscuro cuando el navegador no ofrece matchMedia", () => {
    const original = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: undefined,
    });

    expect(readPrefersDark()).toBe(false);

    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: original,
    });
  });
});
