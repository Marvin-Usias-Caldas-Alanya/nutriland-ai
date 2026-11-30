import { z } from "zod";

const appEnvironmentSchema = z.enum(["development", "test", "production"]);

export const publicEnvSchema = z.object({
  VITE_SUPABASE_URL: z.union([z.url(), z.literal("")]).optional(),
  VITE_SUPABASE_ANON_KEY: z.string().optional(),
  VITE_APP_ENV: appEnvironmentSchema.default("development"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export type PublicEnvInput = {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_APP_ENV?: string;
};

const fallbackEnv: PublicEnv = {
  VITE_SUPABASE_URL: "",
  VITE_SUPABASE_ANON_KEY: "",
  VITE_APP_ENV: "development",
};

export function parsePublicEnv(source: PublicEnvInput): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    VITE_SUPABASE_URL: source.VITE_SUPABASE_URL ?? "",
    VITE_SUPABASE_ANON_KEY: source.VITE_SUPABASE_ANON_KEY ?? "",
    VITE_APP_ENV: source.VITE_APP_ENV || undefined,
  });

  if (!parsed.success) {
    return fallbackEnv;
  }

  return parsed.data;
}

export function isSupabaseConfigured(
  env: Pick<PublicEnv, "VITE_SUPABASE_URL" | "VITE_SUPABASE_ANON_KEY">,
): boolean {
  const url = env.VITE_SUPABASE_URL?.trim() ?? "";
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
  return url.length > 0 && anonKey.length > 0;
}

export function getPublicEnv(): PublicEnv {
  return parsePublicEnv({
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
    VITE_APP_ENV: import.meta.env.VITE_APP_ENV,
  });
}
