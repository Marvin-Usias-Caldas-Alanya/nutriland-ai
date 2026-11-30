import type { SystemRole } from "./roles.ts";

export const APP_AREAS = ["public", "customer", "employee", "administrator"] as const;

export type AppArea = (typeof APP_AREAS)[number];

const ROLE_PRIORITY: readonly SystemRole[] = ["administrator", "employee", "customer"];

export function primaryRole(roles: readonly SystemRole[]): SystemRole | null {
  return ROLE_PRIORITY.find((role) => roles.includes(role)) ?? null;
}

export function routeForRole(role: SystemRole | null): string {
  if (role === "administrator") return "/admin";
  if (role === "employee") return "/equipo";
  if (role === "customer") return "/cliente";
  return "/cuenta";
}

export type AccessDecision =
  "allow" | "unconfigured" | "loading" | "login" | "missing-role" | "wrong-role";

export function decideAccess(
  status: "unconfigured" | "loading" | "anonymous" | "authenticated" | "error",
  role: SystemRole | null,
  area: AppArea,
): AccessDecision {
  if (area === "public") return "allow";
  if (status === "unconfigured" || status === "error") return "unconfigured";
  if (status === "loading") return "loading";
  if (status === "anonymous") return "login";
  if (!role) return "missing-role";
  if (role === "administrator") return "allow";
  if (area === "customer") return "allow";
  if (area === "employee" && role === "employee") return "allow";
  return "wrong-role";
}
