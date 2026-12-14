import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { rememberAuthCallback } from "@/features/auth/recovery-session.ts";
import type { Database } from "@/types/database.generated.ts";

import { getPublicEnv, isSupabaseConfigured } from "./env.ts";

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Cliente del navegador con la clave anónima pública.
 * La service role key no pertenece a este paquete ni a variables VITE_.
 * El shell no importa este módulo: el SDK solo debe entrar al paquete
 * cuando una función de negocio lo necesite.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  const env = getPublicEnv();
  const url = env.VITE_SUPABASE_URL?.trim() ?? "";
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";

  if (!isSupabaseConfigured({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey })) {
    return null;
  }

  if (!browserClient) {
    if (typeof window !== "undefined") rememberAuthCallback(window.location.href);
    browserClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return browserClient;
}
