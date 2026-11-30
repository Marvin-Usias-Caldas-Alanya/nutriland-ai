import { useContext } from "react";

import { AuthContext, type AuthState } from "./auth-state.ts";

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return value;
}
