/**
 * Roles preliminares del encargo de fase 01.
 * La matriz RBAC definitiva todavía no está aprobada.
 */
export const SYSTEM_ROLES = ["administrator", "employee", "customer"] as const;

export type SystemRole = (typeof SYSTEM_ROLES)[number];

export const SYSTEM_ROLE_LABELS: Record<SystemRole, string> = {
  administrator: "Administrador",
  employee: "Empleado",
  customer: "Cliente",
};

export function isSystemRole(value: string): value is SystemRole {
  return SYSTEM_ROLES.some((role) => role === value);
}
