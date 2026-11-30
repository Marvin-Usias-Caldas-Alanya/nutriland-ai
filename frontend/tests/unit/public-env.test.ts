import { getPublicEnv, isSupabaseConfigured, parsePublicEnv } from "@/config/env.ts";
import { getSupabaseClient } from "@/config/supabase.ts";
import { describe, expect, it, vi } from "vitest";

describe("parsePublicEnv", () => {
  it("conserva una URL pública y la clave anónima", () => {
    const env = parsePublicEnv({
      VITE_SUPABASE_URL: "https://example.supabase.co",
      VITE_SUPABASE_ANON_KEY: "anon-public-key",
      VITE_APP_ENV: "test",
    });

    expect(env.VITE_APP_ENV).toBe("test");
    expect(isSupabaseConfigured(env)).toBe(true);
  });

  it("cierra la configuración cuando la URL o el entorno no son válidos", () => {
    const env = parsePublicEnv({
      VITE_SUPABASE_URL: "no-es-una-url",
      VITE_SUPABASE_ANON_KEY: "anon-public-key",
      VITE_APP_ENV: "staging",
    });

    expect(env.VITE_APP_ENV).toBe("development");
    expect(isSupabaseConfigured(env)).toBe(false);
  });

  it("lee el entorno público actual y no crea cliente sin credenciales", () => {
    expect(getPublicEnv().VITE_APP_ENV).toBe("development");
    expect(getSupabaseClient()).toBeNull();
  });

  it("crea el cliente anónimo cuando la configuración pública es válida", async () => {
    vi.resetModules();
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "anon-public-key");

    const supabase = await import("@/config/supabase.ts");

    expect(supabase.getSupabaseClient()).not.toBeNull();
    vi.unstubAllEnvs();
  });

  it("no considera configurado un destino sin clave anónima", () => {
    const env = parsePublicEnv({
      VITE_SUPABASE_URL: "http://127.0.0.1:54321",
      VITE_SUPABASE_ANON_KEY: "   ",
    });

    expect(isSupabaseConfigured(env)).toBe(false);
  });
});
