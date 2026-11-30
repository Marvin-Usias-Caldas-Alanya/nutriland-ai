import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { getPublicEnv, isSupabaseConfigured } from "@/config/env.ts";
import { AccessGate } from "@/features/auth/components/AccessGate.tsx";
import { useAuth } from "@/features/auth/use-auth.ts";
import { HomePage } from "@/features/shell/pages/HomePage.tsx";
import { AuthLayout } from "@/layouts/AuthLayout.tsx";

const LoginForm = lazy(() =>
  import("@/features/auth/components/AuthForms.tsx").then((module) => ({
    default: module.LoginForm,
  })),
);
const RegisterForm = lazy(() =>
  import("@/features/auth/components/AuthForms.tsx").then((module) => ({
    default: module.RegisterForm,
  })),
);
const RecoveryForm = lazy(() =>
  import("@/features/auth/components/AuthForms.tsx").then((module) => ({
    default: module.RecoveryForm,
  })),
);
const UpdatePasswordForm = lazy(() =>
  import("@/features/auth/components/AuthForms.tsx").then((module) => ({
    default: module.UpdatePasswordForm,
  })),
);
const ProfilePage = lazy(() =>
  import("@/features/auth/pages/ProfilePage.tsx").then((module) => ({
    default: module.ProfilePage,
  })),
);
const PendingModulePage = lazy(() =>
  import("@/features/shell/pages/PendingModulePage.tsx").then((module) => ({
    default: module.PendingModulePage,
  })),
);
const CustomerLayout = lazy(() =>
  import("@/layouts/RoleLayouts.tsx").then((module) => ({ default: module.CustomerLayout })),
);
const EmployeeLayout = lazy(() =>
  import("@/layouts/RoleLayouts.tsx").then((module) => ({ default: module.EmployeeLayout })),
);
const AdminLayout = lazy(() =>
  import("@/layouts/RoleLayouts.tsx").then((module) => ({ default: module.AdminLayout })),
);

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

function LoadingRoute() {
  return <p role="status">Cargando…</p>;
}

export function AppRouter() {
  const env = getPublicEnv();
  const environment = env.VITE_APP_ENV;
  const configured = isSupabaseConfigured(env);

  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingRoute />}>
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
      </Suspense>
    </BrowserRouter>
  );
}
