import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseClient } from "@/config/supabase.ts";

import type { PasswordAuthClient } from "./auth-service.ts";
import { clearPasswordRecovery, inspectRecoverySession } from "./recovery-session.ts";

export function getPasswordAuthClient(): PasswordAuthClient | null {
  const client = getSupabaseClient();
  if (!client) return null;
  return adaptSupabaseAuth(client);
}

export function adaptSupabaseAuth(client: SupabaseClient): PasswordAuthClient {
  return {
    async signInWithPassword(credentials) {
      const { data, error } = await client.auth.signInWithPassword(credentials);
      return { error, session: data.session };
    },
    async signUp(credentials) {
      const { data, error } = await client.auth.signUp(credentials);
      return { error, session: data.session };
    },
    async resetPasswordForEmail(email, options) {
      const { error } = await client.auth.resetPasswordForEmail(email, options);
      return { error };
    },
    async readRecoverySession() {
      const recovery = await inspectRecoverySession(client);
      return {
        active: recovery.active,
        error: recovery.active ? null : { message: recovery.message },
      };
    },
    async updatePassword(password) {
      const recovery = await inspectRecoverySession(client);
      if (!recovery.active) return { error: { message: recovery.message } };
      const { error } = await client.auth.updateUser({ password });
      if (!error) clearPasswordRecovery();
      return { error };
    },
    async signOut() {
      const { error } = await client.auth.signOut();
      return { error };
    },
  };
}
