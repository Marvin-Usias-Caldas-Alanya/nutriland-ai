import { decideAccess, routeForRole, type AppArea, type SystemRole } from "@nutriland/shared";
import type { ReactNode } from "react";
import { Navigate } from "react-router";

import type { AuthStatus } from "../auth-state.ts";

type AccessGateProps = {
  status: AuthStatus;
  role: SystemRole | null;
  area: AppArea;
  children: ReactNode;
};

export function AccessGate({ status, role, area, children }: AccessGateProps) {
  const decision = decideAccess(status, role, area);

  if (decision === "allow") return children;
  if (status === "error") return <p role="status">No se pudo comprobar la sesión.</p>;
  if (decision === "loading") return <p role="status">Comprobando sesión…</p>;
  if (decision === "unconfigured") return <p role="status">Supabase no configurado</p>;
  if (decision === "login") return <Navigate to="/iniciar-sesion" replace />;
  if (decision === "missing-role") {
    return (
      <p role="status">
        La cuenta no tiene un rol reconocido. No se asignó un permiso por defecto.
      </p>
    );
  }
  return <Navigate to={routeForRole(role)} replace />;
}
