import type { ReactNode } from "react";

import { AppShell } from "./AppShell.tsx";

const customerLinks = [
  { to: "/cliente", label: "Inicio" },
  { to: "/cliente/catalogo", label: "Catálogo" },
  { to: "/cuenta", label: "Perfil" },
] as const;

const employeeLinks = [
  { to: "/equipo", label: "Bandeja" },
  { to: "/cuenta", label: "Perfil" },
] as const;

const adminLinks = [
  { to: "/admin", label: "Inicio" },
  { to: "/cuenta", label: "Perfil" },
] as const;

export function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell title="Cliente" links={customerLinks}>
      {children}
    </AppShell>
  );
}

export function EmployeeLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell title="Equipo" links={employeeLinks}>
      {children}
    </AppShell>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell title="Administración" links={adminLinks}>
      {children}
    </AppShell>
  );
}
