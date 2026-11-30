import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { getPublicEnv, isSupabaseConfigured } from "@/config/env.ts";
import { AccessGate } from "@/features/auth/components/AccessGate.tsx";
import {
  LoginForm,
  RecoveryForm,
  RegisterForm,
  UpdatePasswordForm,
} from "@/features/auth/components/AuthForms.tsx";
import { useAuth } from "@/features/auth/use-auth.ts";
import { ProfilePage } from "@/features/auth/pages/ProfilePage.tsx";
import { HomePage } from "@/features/shell/pages/HomePage.tsx";
import { PendingModulePage } from "@/features/shell/pages/PendingModulePage.tsx";
import { AuthLayout } from "@/layouts/AuthLayout.tsx";
import { AdminLayout, CustomerLayout, EmployeeLayout } from "@/layouts/RoleLayouts.tsx";

function Guarded({
  area,
  children,
}: {
  area: "customer" | "employee" | "administrator";
  children: ReactNode;
}) {
  const auth = useAuth();
  return (
    <AccessGate status={auth.status} role={auth.role} area={area}>
      {children}
    </AccessGate>
  );
}

export function AppRouter() {
  const env = getPublicEnv();
  const environment = env.VITE_APP_ENV;
  const configured = isSupabaseConfigured(env);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage supabaseConfigured={configured} environment={environment} />}
        />
        <Route
          path="/iniciar-sesion"
          element={
            <AuthLayout environment={environment} title="Ingresar">
              <LoginForm />
            </AuthLayout>
          }
        />
        <Route
          path="/registro"
          element={
            <AuthLayout environment={environment} title="Crear cuenta">
              <RegisterForm />
            </AuthLayout>
          }
        />
        <Route
          path="/recuperar-contrasena"
          element={
            <AuthLayout environment={environment} title="Recuperar contraseña">
              <RecoveryForm />
            </AuthLayout>
          }
        />
        <Route
          path="/actualizar-contrasena"
          element={
            <AuthLayout environment={environment} title="Nueva contraseña">
              <UpdatePasswordForm />
            </AuthLayout>
          }
        />
        <Route
          path="/cliente"
          element={
            <Guarded area="customer">
              <CustomerLayout>
                <PendingModulePage title="Espacio del cliente" />
              </CustomerLayout>
            </Guarded>
          }
        />
        <Route
          path="/cliente/catalogo"
          element={
            <Guarded area="customer">
              <CustomerLayout>
                <PendingModulePage title="Catálogo" />
              </CustomerLayout>
            </Guarded>
          }
        />
        <Route
          path="/equipo"
          element={
            <Guarded area="employee">
              <EmployeeLayout>
                <PendingModulePage title="Bandeja de atención" />
              </EmployeeLayout>
            </Guarded>
          }
        />
        <Route
          path="/admin"
          element={
            <Guarded area="administrator">
              <AdminLayout>
                <PendingModulePage title="Administración" />
              </AdminLayout>
            </Guarded>
          }
        />
        <Route
          path="/cuenta"
          element={
            <Guarded area="customer">
              <CustomerLayout>
                <ProfilePage />
              </CustomerLayout>
            </Guarded>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
