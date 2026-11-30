import type { ReactNode } from "react";

import { AppShell } from "./AppShell.tsx";

const customerLinks = [
  { to: "/cliente", label: "Inicio" },
  { to: "/catalogo", label: "Catálogo" },
  { to: "/carrito", label: "Carrito" },
  { to: "/cliente/asistente", label: "Asistente" },
  { to: "/cliente/pedidos", label: "Pedidos" },
  { to: "/cuenta", label: "Perfil" },
] as const;

const employeeLinks = [
  { to: "/equipo/bandeja", label: "Bandeja" },
  { to: "/equipo", label: "Operación" },
  { to: "/equipo/pedidos", label: "Pedidos" },
  { to: "/equipo/inventario", label: "Inventario" },
  { to: "/catalogo", label: "Catálogo" },
  { to: "/cuenta", label: "Perfil" },
] as const;

const adminLinks = [
  { to: "/admin", label: "Resumen" },
  { to: "/admin/productos", label: "Productos" },
  { to: "/admin/inventario", label: "Inventario" },
  { to: "/admin/pedidos", label: "Pedidos" },
  { to: "/admin/ventas", label: "Ventas" },
  { to: "/admin/promociones", label: "Promociones" },
  { to: "/admin/conocimiento", label: "Conocimiento" },
  { to: "/admin/contenido", label: "Contenido" },
  { to: "/admin/calendario", label: "Calendario" },
  { to: "/admin/consulta", label: "Consulta" },
  { to: "/admin/supervision", label: "Supervisión" },
  { to: "/admin/clientes", label: "Clientes" },
  { to: "/admin/diagnostico", label: "Diagnóstico" },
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
