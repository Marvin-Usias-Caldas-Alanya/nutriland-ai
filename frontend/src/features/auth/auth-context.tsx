import { isSystemRole, primaryRole, type SystemRole } from "@nutriland/shared";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { getSupabaseClient } from "@/config/supabase.ts";

import { AuthContext, type AuthState } from "./auth-state.ts";
import { applyRecoveryAuthEvent } from "./recovery-session.ts";

async function loadRoles(userId: string): Promise<SystemRole[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from("user_roles")
    .select("roles(code)")
    .eq("user_id", userId)
    .is("revoked_at", null);

  if (error || !data) {
    throw new Error("roles_unavailable");
  }

  return data.flatMap((row) => {
    const roles = row.roles as { code: string } | { code: string }[] | null;
    const codes = Array.isArray(roles) ? roles : roles ? [roles] : [];
    return codes.map((role) => role.code).filter(isSystemRole);
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    status: getSupabaseClient() ? "loading" : "unconfigured",
    roles: [],
    role: null,
    email: null,
  });

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    let active = true;

    const applySession = async (userId: string | undefined, email: string | null) => {
      if (!userId) {
        if (active) setState({ status: "anonymous", roles: [], role: null, email: null });
        return;
      }
      try {
        const roles = await loadRoles(userId);
        if (!active) return;
        setState({ status: "authenticated", roles, role: primaryRole(roles), email });
      } catch {
        if (!active) return;
        setState({ status: "error", roles: [], role: null, email });
      }
    };

    const sessionRequest = Promise.race([
      client.auth.getSession(),
      new Promise<{ data: { session: null }; error: { message: string } }>((resolve) => {
        setTimeout(() => resolve({ data: { session: null }, error: { message: "timeout" } }), 8000);
      }),
    ]);

    void sessionRequest.then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setState({ status: "error", roles: [], role: null, email: null });
        return;
      }
      void applySession(data.session?.user.id, data.session?.user.email ?? null);
    });

    const { data: subscription } = client.auth.onAuthStateChange((event, session) => {
      if (
        applyRecoveryAuthEvent(event) === "redirect" &&
        window.location.pathname !== "/actualizar-contrasena"
      ) {
        window.location.assign("/actualizar-contrasena");
      }
      void applySession(session?.user.id, session?.user.email ?? null);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
