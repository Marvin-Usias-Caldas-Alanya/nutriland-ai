import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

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
const CatalogPage = lazy(() =>
  import("@/features/catalog/pages/CatalogPage.tsx").then((module) => ({
    default: module.CatalogPage,
  })),
);
const ProductPage = lazy(() =>
  import("@/features/catalog/pages/ProductPage.tsx").then((module) => ({
    default: module.ProductPage,
  })),
);
const CartPage = lazy(() =>
  import("@/features/cart/pages/CartPage.tsx").then((module) => ({ default: module.CartPage })),
);
const CustomerHome = lazy(() =>
  import("@/features/customers/pages/CustomerHome.tsx").then((module) => ({
    default: module.CustomerHome,
  })),
);
const CustomerOrdersPage = lazy(() =>
  import("@/features/orders/pages/CustomerOrdersPage.tsx").then((module) => ({
    default: module.CustomerOrdersPage,
  })),
);
const EmployeeDesk = lazy(() =>
  import("@/features/staff/pages/EmployeeDesk.tsx").then((module) => ({
    default: module.EmployeeDesk,
  })),
);
const AdminDashboard = lazy(() =>
  import("@/features/admin/pages/AdminDashboard.tsx").then((module) => ({
    default: module.AdminDashboard,
  })),
);
const AdminProductsPage = lazy(() =>
  import("@/features/admin/pages/AdminProductsPage.tsx").then((module) => ({
    default: module.AdminProductsPage,
  })),
);
const AdminInventoryPage = lazy(() =>
  import("@/features/admin/pages/AdminInventoryPage.tsx").then((module) => ({
    default: module.AdminInventoryPage,
  })),
);
const AdminOrdersPage = lazy(() =>
  import("@/features/admin/pages/AdminOrdersPage.tsx").then((module) => ({
    default: module.AdminOrdersPage,
  })),
);
const AdminSalesPage = lazy(() =>
  import("@/features/admin/pages/AdminSalesPage.tsx").then((module) => ({
    default: module.AdminSalesPage,
  })),
);
const AdminPromotionsPage = lazy(() =>
  import("@/features/admin/pages/AdminPromotionsPage.tsx").then((module) => ({
    default: module.AdminPromotionsPage,
  })),
);
const AdminCustomersPage = lazy(() =>
  import("@/features/admin/pages/AdminCustomersPage.tsx").then((module) => ({
    default: module.AdminCustomersPage,
  })),
);
const AssistantPage = lazy(() =>
  import("@/features/ai-assistant/pages/AssistantPage.tsx").then((module) => ({
    default: module.AssistantPage,
  })),
);
const InboxPage = lazy(() =>
  import("@/features/employee-inbox/pages/InboxPage.tsx").then((module) => ({
    default: module.InboxPage,
  })),
);
const KnowledgePage = lazy(() =>
  import("@/features/knowledge-base/pages/KnowledgePage.tsx").then((module) => ({
    default: module.KnowledgePage,
  })),
);
const MarketingPage = lazy(() =>
  import("@/features/marketing-ai/pages/MarketingPage.tsx").then((module) => ({
    default: module.MarketingPage,
  })),
);
const CalendarPage = lazy(() =>
  import("@/features/marketing-ai/pages/CalendarPage.tsx").then((module) => ({
    default: module.CalendarPage,
  })),
);
const AdminAssistantPage = lazy(() =>
  import("@/features/administrative-ai/pages/AdminAssistantPage.tsx").then((module) => ({
    default: module.AdminAssistantPage,
  })),
);
const MonitoringPage = lazy(() =>
  import("@/features/ai-monitoring/pages/MonitoringPage.tsx").then((module) => ({
    default: module.MonitoringPage,
  })),
);
const DiagnosticsPage = lazy(() =>
  import("@/features/shell/pages/DiagnosticsPage.tsx").then((module) => ({
    default: module.DiagnosticsPage,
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
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingRoute />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/catalogo/:slug" element={<ProductPage />} />
          <Route
            path="/iniciar-sesion"
            element={
              <AuthLayout title="Ingresar">
                <LoginForm />
              </AuthLayout>
            }
          />
          <Route
            path="/registro"
            element={
              <AuthLayout title="Crear cuenta">
                <RegisterForm />
              </AuthLayout>
            }
          />
          <Route
            path="/recuperar-contrasena"
            element={
              <AuthLayout title="Recuperar contraseña">
                <RecoveryForm />
              </AuthLayout>
            }
          />
          <Route
            path="/actualizar-contrasena"
            element={
              <AuthLayout title="Nueva contraseña">
                <UpdatePasswordForm />
              </AuthLayout>
            }
          />
          <Route
            path="/cliente"
            element={
              <Guarded area="customer">
                <CustomerLayout>
                  <CustomerHome />
                </CustomerLayout>
              </Guarded>
            }
          />
          <Route path="/cliente/catalogo" element={<Navigate to="/catalogo" replace />} />
          <Route
            path="/carrito"
            element={
              <Guarded area="customer">
                <CustomerLayout>
                  <CartPage />
                </CustomerLayout>
              </Guarded>
            }
          />
          <Route
            path="/cliente/pedidos"
            element={
              <Guarded area="customer">
                <CustomerLayout>
                  <CustomerOrdersPage />
                </CustomerLayout>
              </Guarded>
            }
          />
          <Route
            path="/cliente/asistente"
            element={
              <Guarded area="customer">
                <CustomerLayout>
                  <AssistantPage />
                </CustomerLayout>
              </Guarded>
            }
          />
          <Route
            path="/equipo"
            element={
              <Guarded area="employee">
                <EmployeeLayout>
                  <EmployeeDesk />
                </EmployeeLayout>
              </Guarded>
            }
          />
          <Route
            path="/equipo/pedidos"
            element={
              <Guarded area="employee">
                <EmployeeLayout>
                  <AdminOrdersPage />
                </EmployeeLayout>
              </Guarded>
            }
          />
          <Route
            path="/equipo/inventario"
            element={
              <Guarded area="employee">
                <EmployeeLayout>
                  <AdminInventoryPage />
                </EmployeeLayout>
              </Guarded>
            }
          />
          <Route
            path="/equipo/bandeja"
            element={
              <Guarded area="employee">
                <EmployeeLayout>
                  <InboxPage />
                </EmployeeLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/productos"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminProductsPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/inventario"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminInventoryPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/pedidos"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminOrdersPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/ventas"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminSalesPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/promociones"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminPromotionsPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/clientes"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminCustomersPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/conocimiento"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <KnowledgePage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/contenido"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <MarketingPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/calendario"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <CalendarPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/consulta"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <AdminAssistantPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/supervision"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <MonitoringPage />
                </AdminLayout>
              </Guarded>
            }
          />
          <Route
            path="/admin/diagnostico"
            element={
              <Guarded area="administrator">
                <AdminLayout>
                  <DiagnosticsPage />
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
