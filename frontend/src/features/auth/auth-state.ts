import type { SystemRole } from "@nutriland/shared";
import { createContext } from "react";

export type AuthStatus = "unconfigured" | "loading" | "anonymous" | "authenticated" | "error";

export type AuthState = {
  status: AuthStatus;
  roles: SystemRole[];
  role: SystemRole | null;
  email: string | null;
};

export const AuthContext = createContext<AuthState | null>(null);
