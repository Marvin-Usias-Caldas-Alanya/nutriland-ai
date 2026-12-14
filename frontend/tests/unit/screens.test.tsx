import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider } from "@/features/auth/auth-context.tsx";
import {
  PASSWORD_RECOVERY_MARKER,
  resetAuthCallbackState,
} from "@/features/auth/recovery-session.ts";
import {
  createDraftProduct,
  listBalances,
  listCustomers,
  listPayments,
  listProfilesForAdmin,
  includesFixtureProduct,
  listSales,
  loadCommercialSummary,
  recordCounterSale,
  recordStockEntry,
  reviewPayment,
  saveLocalPromotion,
  setEmployeeRole,
  setPublication,
} from "@/features/admin/admin-service.ts";
import {
  addToCart,
  calculateCartTotal,
  placeOrder,
  requestAvailability,
  updateCartItem,
} from "@/features/cart/cart-service.ts";
import {
  getProductDetails,
  listFilterOptions,
  recordProductView,
  searchProducts,
} from "@/features/catalog/catalog-service.ts";
import {
  askCopilot,
  cancelPending,
  claimConversation,
  confirmPending,
  decideSuggestion,
  listMessages,
  listOwnConversations,
  listQueue,
  openConversation,
  requestHuman,
  resolveConversation,
  resumeAi,
  sendCustomerMessage,
  sendStaffMessage,
} from "@/features/conversations/conversation-service.ts";
import {
  cancelOrder,
  fulfillOrder,
  listManagedOrders,
  listOwnOrders,
  reportPayment,
} from "@/features/orders/order-service.ts";
import App from "@/App.tsx";

const USER_ID = "11111111-1111-4111-8111-111111111111";

const harness = vi.hoisted(() => {
  const mode = {
    offline: false,
    authenticated: true,
    sessionError: false,
    role: "administrator",
    emptyCart: false,
    openCart: false,
    failSearch: false,
    assistantDown: false,
    holdAssistant: false,
    assistantGate: null as Promise<void> | null,
    humanActive: false,
    invokeCount: 0,
    updateUserCalls: 0,
  };

  function row(table: string) {
    return {
      id: USER_ID,
      name: table === "promotions" ? "Local 10" : "Creatina",
      title: "Política de tienda",
      slug: "creatina",
      status:
        table === "conversations" && mode.humanActive
          ? "HUMAN_ACTIVE"
          : table === "payment_records"
            ? "pending"
            : "placed",
      publication_status: "published",
      full_name: "Cliente de prueba",
      code: "instagram",
      display_name: "Instagram",
      quantity_on_hand: 4,
      reorder_level: 1,
      variant_id: USER_ID,
      total_pen: 10,
      recorded_at: "2026-11-30T10:00:00Z",
      amount_pen: 10,
      method: "transfer",
      reference_note: "FIXTURE",
      order_id: USER_ID,
      customer_id: USER_ID,
      placed_at: "2026-11-30T10:00:00Z",
      notes: null,
      order_items: [{ quantity: 1, unit_price_pen: 10, discount_pen: 0 }],
      profiles: { full_name: "Cliente de prueba" },
      user_roles: [{ revoked_at: null, roles: { code: mode.role } }],
      roles: { code: mode.role },
      percentage_off: 10,
      description: "Local",
      scheduled_for: null,
      channel_id: USER_ID,
      suggestion: "Propuesta privada de creatina 300 g",
      decision: "pending",
      author_kind: "customer",
      visibility: "customer",
      body: "Quiero creatina de 300 g",
      created_at: "2026-11-30T10:00:00Z",
      event_type: "inquiry_received",
      occurred_at: "2026-11-30T10:00:00Z",
      data_origin: "test",
      conversation_id: USER_ID,
      profile_id: USER_ID,
    };
  }

  function builder(table: string) {
    let head = false;
    const self = {
      select(_columns?: string, options?: { head?: boolean }) {
        head = Boolean(options?.head);
        return self;
      },
      insert() {
        return self;
      },
      update() {
        return self;
      },
      delete() {
        return self;
      },
      eq() {
        return self;
      },
      is() {
        return self;
      },
      order() {
        return self;
      },
      limit() {
        return self;
      },
      single: () => Promise.resolve({ data: row(table), error: null }),
      maybeSingle: () => Promise.resolve({ data: row(table), error: null }),
      then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
        const payload = head
          ? { data: null, error: null, count: 2 }
          : { data: [row(table)], error: null };
        return Promise.resolve(payload).then(resolve, reject);
      },
    };
    return self;
  }

  const client = {
    from: (table: string) => builder(table),
    rpc: async (name: string) => {
      if (mode.failSearch && name === "search_products") {
        return { data: null, error: { message: "search_failed" } };
      }
      const catalogItem = {
        id: USER_ID,
        name: "Creatina",
        slug: "creatina",
        brand_name: "Bpi",
        effective_price: 89,
        availability_status: "unknown",
        image_url: null,
        summary: null,
        presentation: "300 g",
      };
      const data: Record<string, unknown> = {
        search_products: { total: 13, items: [catalogItem] },
        get_product_details: {
          id: USER_ID,
          name: "Creatina",
          slug: "creatina",
          description: "Polvo",
          categoryName: "Proteínas",
          categorySlug: "proteinas",
          brandName: "Bpi",
          brandSlug: "bpi",
          sourceUrl: "https://nutrilandsport.pe/",
          variants: [
            {
              id: USER_ID,
              presentation: "300 g",
              flavor: null,
              sku: null,
              regularPricePen: 100,
              promotionalPricePen: 89,
              effectivePricePen: 89,
              availabilityStatus: "unknown",
            },
          ],
          images: [{ url: "https://example.com/a.jpg", alt: "Creatina" }],
          related: [],
        },
        commercial_summary: {
          publishedProducts: 237,
          registeredProducts: 238,
          categories: 11,
          brands: 34,
          knownUnits: 0,
          unknownVariants: 237,
          lowStock: 0,
          ordersPlaced: 1,
          ordersFulfilled: 1,
          ordersCancelled: 1,
          salesCount: 0,
          recordedSalesTotal: 0,
          verifiedSalesTotal: 0,
          pendingPayments: 0,
          fixtureSalesExcluded: 1,
          fixtureUnitsExcluded: 4,
        },
        calculate_cart_total: mode.emptyCart
          ? { lines: [], subtotalPen: 0, discountPen: 0, totalPen: 0, blockers: [] }
          : mode.openCart
            ? {
                lines: [
                  {
                    variantId: USER_ID,
                    name: "Creatina",
                    quantity: 1,
                    unitPricePen: 89,
                    lineTotalPen: 89,
                    blocker: null,
                  },
                ],
                subtotalPen: 89,
                discountPen: 0,
                totalPen: 89,
                blockers: [],
              }
            : {
                lines: [
                  {
                    variantId: USER_ID,
                    name: "Creatina",
                    quantity: 1,
                    unitPricePen: 89,
                    lineTotalPen: 89,
                    blocker: "inventory_unknown",
                  },
                ],
                subtotalPen: 89,
                discountPen: 0,
                totalPen: 89,
                blockers: ["inventory_unknown"],
              },
        list_attention_queue: [
          {
            conversationId: USER_ID,
            status: "QUEUED",
            category: "requested",
            reason: "Atención humana",
            requestedAt: "2026-11-30T10:00:00Z",
          },
        ],
        commercial_snapshot: { publishedProducts: 237, salesCount: 0, fixtureSalesExcluded: 1 },
        open_conversation: USER_ID,
        place_order: USER_ID,
      };
      return { data: data[name] ?? "ok", error: null };
    },
    auth: {
      getSession: async () => {
        if (mode.sessionError) return { data: { session: null }, error: { message: "fail" } };
        if (!mode.authenticated) return { data: { session: null }, error: null };
        return {
          data: {
            session: {
              access_token: "token",
              user: { id: USER_ID, email: "admin@nutriland.invalid" },
            },
          },
          error: null,
        };
      },
      getUser: async () => ({
        data: { user: { id: USER_ID, email: "admin@nutriland.invalid" } },
        error: null,
      }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
      signInWithPassword: async () => ({
        data: { session: { user: { id: USER_ID } } },
        error: null,
      }),
      signUp: async () => ({ data: { session: null }, error: null }),
      resetPasswordForEmail: async () => ({ data: {}, error: null }),
      updateUser: async () => {
        mode.updateUserCalls += 1;
        return { data: { user: { id: USER_ID } }, error: null };
      },
      signOut: async () => ({ error: null }),
    },
    functions: {
      invoke: async () => {
        mode.invokeCount += 1;
        if (mode.holdAssistant && mode.assistantGate) await mode.assistantGate;
        return {
          data: mode.assistantDown
            ? null
            : {
                text: "Encontré creatina de 300 g a 89 PEN.",
                products: [
                  {
                    name: "Creatina",
                    slug: "creatina",
                    effective_price: 89,
                    availability_status: "unknown",
                  },
                ],
                pendingAction: { pendingId: USER_ID, name: "Creatina", quantity: 1, pricePen: 89 },
                handoff: null,
                providerCalls: 0,
                blockedAutonomous: false,
                medical: false,
                model: null,
              },
          error: mode.assistantDown ? { message: "method_not_allowed" } : null,
        };
      },
    },
    channel: () => {
      const channel = {
        on: () => channel,
        subscribe: () => channel,
      };
      return channel;
    },
    removeChannel: async () => "ok",
    realtime: { setAuth: async () => "ok" },
  };

  return { mode, client };
});

vi.mock("@/config/supabase.ts", () => ({
  getSupabaseClient: () => (harness.mode.offline ? null : harness.client),
}));

function providers(children: ReactNode, path = "/") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>{children}</AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  harness.mode.offline = false;
  harness.mode.authenticated = true;
  harness.mode.sessionError = false;
  harness.mode.role = "administrator";
  harness.mode.emptyCart = false;
  harness.mode.openCart = false;
  harness.mode.failSearch = false;
  harness.mode.assistantDown = false;
  harness.mode.holdAssistant = false;
  harness.mode.assistantGate = null;
  harness.mode.humanActive = false;
  harness.mode.invokeCount = 0;
  harness.mode.updateUserCalls = 0;
  resetAuthCallbackState();
  if (!URL.createObjectURL) URL.createObjectURL = () => "blob:test";
  if (!URL.revokeObjectURL) URL.revokeObjectURL = () => undefined;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: vi.fn(async () => undefined) },
  });
});

describe("separación de fixtures", () => {
  it("excluye solo el producto anidado cuyo nombre empieza por FIXTURE", () => {
    expect(
      includesFixtureProduct({
        sale_items: [{ product_variants: { products: { name: "FIXTURE fase 06" } } }],
      }),
    ).toBe(true);
    expect(includesFixtureProduct({ name: "Creatina", reference_note: "FIXTURE" })).toBe(false);
  });
});

describe("servicios con cliente controlado", () => {
  it("ejecuta catálogo, carrito, pedidos, administración y conversaciones", async () => {
    const catalog = await searchProducts({
      query: "creatina",
      categorySlug: "proteinas",
      brandSlug: "bpi",
      minPrice: 10,
      maxPrice: 200,
      sort: "price_asc",
    });
    expect(catalog.items[0]?.name).toBe("Creatina");
    expect((await getProductDetails("creatina"))?.variants[0]?.presentation).toBe("300 g");
    await recordProductView(USER_ID);
    expect((await listFilterOptions()).categories).toHaveLength(1);
    await addToCart(USER_ID, 1);
    await updateCartItem(USER_ID, 2);
    expect((await calculateCartTotal()).blockers).toContain("inventory_unknown");
    expect(await placeOrder()).toBe(USER_ID);
    await requestAvailability(USER_ID, 1, "Solicitud desde la prueba.");
    expect(await listOwnOrders()).toHaveLength(1);
    expect(await listManagedOrders()).toHaveLength(1);
    await cancelOrder(USER_ID);
    await fulfillOrder(USER_ID);
    await reportPayment(USER_ID, "transfer", "FIXTURE");
    expect((await loadCommercialSummary()).publishedProducts).toBe(237);
    await recordStockEntry({
      variantId: USER_ID,
      quantity: 1,
      reason: "Entrada de prueba",
      reorderLevel: 1,
    });
    expect(await listBalances()).toHaveLength(1);
    expect(await listSales()).toHaveLength(1);
    expect(await listPayments()).toHaveLength(1);
    await reviewPayment(USER_ID, "verified");
    await recordCounterSale(USER_ID, USER_ID, 1);
    expect(await listCustomers()).toHaveLength(1);
    expect(await listProfilesForAdmin()).toHaveLength(1);
    await setEmployeeRole(USER_ID, true);
    await saveLocalPromotion({ name: "Local", percentage: 10, productId: USER_ID });
    await createDraftProduct({ name: "Local", slug: "local", regularPrice: 10 });
    await setPublication(USER_ID, "archived");
    expect(await openConversation()).toBe(USER_ID);
    expect(await listOwnConversations()).toHaveLength(1);
    expect(await listMessages(USER_ID)).toHaveLength(1);
    const reply = await sendCustomerMessage(USER_ID, "Precio de creatina de 300 g");
    expect(reply.pendingAction?.name).toBe("Creatina");
    await confirmPending(USER_ID);
    await cancelPending(USER_ID);
    await requestHuman(USER_ID);
    expect(await listQueue()).toHaveLength(1);
    await claimConversation(USER_ID);
    await sendStaffMessage(USER_ID, "Respuesta verificada");
    await resolveConversation(USER_ID);
    await resumeAi(USER_ID);
    expect(await askCopilot(USER_ID, "Propón el precio de 300 g")).toContain("300 g");
    await decideSuggestion(USER_ID, "accepted");
  });

  it("rechaza operaciones cuando Supabase no está configurado", async () => {
    harness.mode.offline = true;
    await expect(searchProducts()).rejects.toThrow("catalog_unavailable");
    await expect(loadCommercialSummary()).rejects.toThrow("catalog_unavailable");
    await expect(placeOrder()).rejects.toThrow("catalog_unavailable");
    await expect(listOwnOrders()).rejects.toThrow("catalog_unavailable");
    await expect(openConversation()).rejects.toThrow("supabase_not_configured");
    expect(await listFilterOptions()).toEqual({ categories: [], brands: [] });
    await expect(recordProductView(USER_ID)).resolves.toBeUndefined();
  });
});

const visibleRoutes: Array<[string, string, string]> = [
  ["/", "Nutriland AI", "customer"],
  ["/catalogo", "Catálogo", "customer"],
  ["/catalogo/creatina", "Creatina", "customer"],
  ["/iniciar-sesion", "Ingresar", "customer"],
  ["/registro", "Crear cuenta", "customer"],
  ["/recuperar-contrasena", "Recuperar contraseña", "customer"],
  ["/actualizar-contrasena", "Nueva contraseña", "customer"],
  ["/cliente", "Espacio del cliente", "customer"],
  ["/carrito", "Carrito", "customer"],
  ["/cliente/pedidos", "Pedidos", "customer"],
  ["/cliente/asistente", "Asistente comercial", "customer"],
  ["/equipo", "Operación de tienda", "employee"],
  ["/equipo/pedidos", "Pedidos", "employee"],
  ["/equipo/inventario", "Inventario", "employee"],
  ["/equipo/bandeja", "Bandeja", "employee"],
  ["/admin", "Resumen comercial", "administrator"],
  ["/admin/productos", "Productos", "administrator"],
  ["/admin/inventario", "Inventario", "administrator"],
  ["/admin/pedidos", "Pedidos", "administrator"],
  ["/admin/ventas", "Ventas", "administrator"],
  ["/admin/promociones", "Promociones", "administrator"],
  ["/admin/clientes", "Clientes y usuarios", "administrator"],
  ["/admin/conocimiento", "Conocimiento empresarial", "administrator"],
  ["/admin/contenido", "Contenido comercial", "administrator"],
  ["/admin/calendario", "Calendario de contenido", "administrator"],
  ["/admin/consulta", "Consulta administrativa", "administrator"],
  ["/admin/supervision", "Supervisión", "administrator"],
  ["/admin/diagnostico", "Diagnóstico", "administrator"],
  ["/cuenta", "Perfil", "administrator"],
  ["/ruta-inexistente", "Nutriland AI", "customer"],
];

describe("pantallas", () => {
  beforeAll(async () => {
    await Promise.all([
      import("@/features/auth/components/AuthForms.tsx"),
      import("@/features/auth/pages/ProfilePage.tsx"),
      import("@/features/catalog/pages/CatalogPage.tsx"),
      import("@/features/catalog/pages/ProductPage.tsx"),
      import("@/features/cart/pages/CartPage.tsx"),
      import("@/features/customers/pages/CustomerHome.tsx"),
      import("@/features/orders/pages/CustomerOrdersPage.tsx"),
      import("@/features/staff/pages/EmployeeDesk.tsx"),
      import("@/features/admin/pages/AdminDashboard.tsx"),
      import("@/features/admin/pages/AdminProductsPage.tsx"),
      import("@/features/admin/pages/AdminInventoryPage.tsx"),
      import("@/features/admin/pages/AdminOrdersPage.tsx"),
      import("@/features/admin/pages/AdminSalesPage.tsx"),
      import("@/features/admin/pages/AdminPromotionsPage.tsx"),
      import("@/features/admin/pages/AdminCustomersPage.tsx"),
      import("@/features/ai-assistant/pages/AssistantPage.tsx"),
      import("@/features/employee-inbox/pages/InboxPage.tsx"),
      import("@/features/knowledge-base/pages/KnowledgePage.tsx"),
      import("@/features/marketing-ai/pages/MarketingPage.tsx"),
      import("@/features/marketing-ai/pages/CalendarPage.tsx"),
      import("@/features/administrative-ai/pages/AdminAssistantPage.tsx"),
      import("@/features/ai-monitoring/pages/MonitoringPage.tsx"),
      import("@/features/shell/pages/DiagnosticsPage.tsx"),
      import("@/layouts/RoleLayouts.tsx"),
    ]);
  });

  it.each(visibleRoutes)(
    "%s muestra %s",
    async (path, heading, role) => {
      harness.mode.role = role;
      harness.mode.authenticated =
        !path.startsWith("/iniciar") &&
        !path.startsWith("/registro") &&
        !path.startsWith("/recuperar") &&
        !path.startsWith("/actualizar");
      window.history.pushState({}, "", path);
      cleanup();
      render(<App />);
      // Sola, esta ruta resolvió en 760 ms. Con la suite de cobertura el mismo
      // encabezado superó los 3000 ms porque la instrumentación ocupa el ciclo.
      expect(
        await screen.findByRole("heading", { name: heading }, { timeout: 8000 }),
      ).toBeInTheDocument();
      if (path === "/admin") {
        expect(await screen.findByText(/1 venta y 4 unidades/)).toBeInTheDocument();
      }
      cleanup();
    },
    20000,
  );

  it("filtra el catálogo, pagina y muestra un error de búsqueda", async () => {
    const { CatalogPage } = await import("@/features/catalog/pages/CatalogPage.tsx");
    const user = userEvent.setup();
    const view = render(providers(<CatalogPage />));
    expect((await screen.findAllByText("Creatina")).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Menor precio" }));
    await user.click(screen.getByRole("button", { name: "Siguiente" }));
    expect((await screen.findAllByText("Creatina")).length).toBeGreaterThan(0);
    view.unmount();

    harness.mode.failSearch = true;
    render(providers(<CatalogPage />));
    expect(await screen.findByText("No pudimos consultar el catálogo.")).toBeInTheDocument();
  });

  it("añade un producto, confirma el carrito y registra un pago", async () => {
    const { ProductPage } = await import("@/features/catalog/pages/ProductPage.tsx");
    const { CartPage } = await import("@/features/cart/pages/CartPage.tsx");
    const { CustomerOrdersPage } = await import("@/features/orders/pages/CustomerOrdersPage.tsx");
    const user = userEvent.setup();
    const product = render(providers(<ProductPage />, "/catalogo/creatina"));
    expect(await screen.findByRole("heading", { name: "Creatina" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Añadir al carrito" }));
    expect(await screen.findByText(/Producto añadido al carrito/)).toBeInTheDocument();
    product.unmount();

    const cart = render(providers(<CartPage />));
    expect(await screen.findByText("Creatina")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Solicitar confirmación de disponibilidad" }),
    );
    cart.unmount();

    harness.mode.openCart = true;
    const openCart = render(providers(<CartPage />));
    await user.click(await screen.findByRole("button", { name: "Confirmar pedido" }));
    expect(await screen.findByText(/Pedido registrado/)).toBeInTheDocument();
    openCart.unmount();
    harness.mode.openCart = false;

    harness.mode.emptyCart = true;
    render(providers(<CartPage />));
    expect(await screen.findByText(/carrito está vacío/)).toBeInTheDocument();

    const orders = render(providers(<CustomerOrdersPage />));
    await user.click(await screen.findByRole("button", { name: "Cancelar" }));
    await user.click(screen.getByRole("button", { name: "Informar transferencia" }));
    orders.unmount();
  });

  it("opera inventario, ventas, promociones, clientes y mostrador", async () => {
    const { AdminInventoryPage } = await import("@/features/admin/pages/AdminInventoryPage.tsx");
    const { AdminSalesPage } = await import("@/features/admin/pages/AdminSalesPage.tsx");
    const { AdminPromotionsPage } = await import("@/features/admin/pages/AdminPromotionsPage.tsx");
    const { AdminProductsPage } = await import("@/features/admin/pages/AdminProductsPage.tsx");
    const { AdminCustomersPage } = await import("@/features/admin/pages/AdminCustomersPage.tsx");
    const { AdminOrdersPage } = await import("@/features/admin/pages/AdminOrdersPage.tsx");
    const { EmployeeDesk } = await import("@/features/staff/pages/EmployeeDesk.tsx");
    const user = userEvent.setup();

    const inventory = render(providers(<AdminInventoryPage />));
    await user.type(await screen.findByLabelText("Identificador de variante"), USER_ID);
    await user.type(screen.getByLabelText("Motivo"), "Entrada de prueba");
    await user.click(screen.getByRole("button", { name: "Registrar entrada" }));
    expect(await screen.findByText("Entrada registrada.")).toBeInTheDocument();
    inventory.unmount();

    const sales = render(providers(<AdminSalesPage />));
    await user.click(await screen.findByRole("button", { name: "Exportar resumen interno" }));
    await user.click(screen.getByRole("button", { name: "Verificar" }));
    sales.unmount();

    const promotions = render(providers(<AdminPromotionsPage />));
    await user.type(await screen.findByLabelText("Nombre"), "Local");
    await user.type(screen.getByLabelText("Identificador del producto"), USER_ID);
    await user.click(screen.getByRole("button", { name: "Publicar promoción local" }));
    promotions.unmount();

    const products = render(providers(<AdminProductsPage />));
    await user.type(await screen.findByLabelText("Nombre"), "Local");
    await user.type(screen.getByLabelText("Slug"), "local");
    await user.clear(screen.getByLabelText("Precio regular (PEN)"));
    await user.type(screen.getByLabelText("Precio regular (PEN)"), "10");
    await user.click(screen.getByRole("button", { name: "Crear borrador" }));
    await user.click(await screen.findByRole("button", { name: "Archivar" }));
    products.unmount();

    const customers = render(providers(<AdminCustomersPage />));
    await user.click(await screen.findByRole("button", { name: /empleado/i }));
    customers.unmount();

    const orders = render(providers(<AdminOrdersPage />));
    await user.click(await screen.findByRole("button", { name: "Cancelar" }));
    await user.click(screen.getByRole("button", { name: "Registrar venta" }));
    orders.unmount();

    const desk = render(providers(<EmployeeDesk />));
    expect(await screen.findByRole("option", { name: "Cliente de prueba" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Cliente"), USER_ID);
    await user.type(screen.getByLabelText("Variante"), USER_ID);
    await user.click(screen.getByRole("button", { name: "Registrar venta" }));
    desk.unmount();
  });

  it("usa el asistente, la bandeja, el contenido y la supervisión", async () => {
    const { AssistantPage } = await import("@/features/ai-assistant/pages/AssistantPage.tsx");
    const { InboxPage } = await import("@/features/employee-inbox/pages/InboxPage.tsx");
    const { MarketingPage } = await import("@/features/marketing-ai/pages/MarketingPage.tsx");
    const { CalendarPage } = await import("@/features/marketing-ai/pages/CalendarPage.tsx");
    const { KnowledgePage } = await import("@/features/knowledge-base/pages/KnowledgePage.tsx");
    const { MonitoringPage } = await import("@/features/ai-monitoring/pages/MonitoringPage.tsx");
    const { AdminAssistantPage } =
      await import("@/features/administrative-ai/pages/AdminAssistantPage.tsx");
    const { ProfilePage } = await import("@/features/auth/pages/ProfilePage.tsx");
    const user = userEvent.setup();

    const assistant = render(providers(<AssistantPage />));
    await user.click(await screen.findByRole("button", { name: "Nueva conversación" }));
    await user.click(screen.getByRole("button", { name: /Quiero creatina/ }));
    expect(await screen.findAllByText("Quiero creatina de 300 g")).toHaveLength(2);
    await user.type(screen.getByLabelText("Mensaje"), "Precio de creatina de 300 g");
    await user.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findAllByText(/300 g/)).not.toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Confirmar" }));
    await user.click(screen.getByRole("button", { name: "Hablar con una persona" }));
    assistant.unmount();

    harness.mode.assistantDown = true;
    const failed = render(providers(<AssistantPage />));
    await user.click(await screen.findByRole("button", { name: "Nueva conversación" }));
    await user.type(screen.getByLabelText("Mensaje"), "busco proteina");
    await user.click(screen.getByRole("button", { name: "Enviar" }));
    expect(
      await screen.findByText("El asistente no está disponible. Puedes solicitar atención humana."),
    ).toBeInTheDocument();
    failed.unmount();
    harness.mode.assistantDown = false;

    harness.mode.humanActive = true;
    harness.mode.assistantDown = true;
    harness.mode.invokeCount = 0;
    const human = render(providers(<AssistantPage />));
    await user.click(await screen.findByRole("button", { name: "Nueva conversación" }));
    await user.type(screen.getByLabelText("Mensaje"), "Sigo con la atención humana");
    await user.click(screen.getByRole("button", { name: "Enviar" }));
    expect(
      await screen.findByText(
        "Esta conversación la atiende una persona. El asistente no responde hasta que el equipo la devuelva.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("No se pudo enviar el mensaje.")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Mensaje")).toHaveValue("");
    expect(harness.mode.invokeCount).toBe(0);
    human.unmount();
    harness.mode.humanActive = false;
    harness.mode.assistantDown = false;

    let releaseAssistant: (value?: void | PromiseLike<void>) => void = () => undefined;
    harness.mode.assistantGate = new Promise<void>((resolve) => {
      releaseAssistant = resolve;
    });
    harness.mode.holdAssistant = true;
    const waiting = render(providers(<AssistantPage />));
    await user.click(await screen.findByRole("button", { name: "Nueva conversación" }));
    await user.type(screen.getByLabelText("Mensaje"), "busco proteina");
    await user.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findByText("Consultando…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enviar" })).toBeDisabled();
    releaseAssistant();
    expect(await screen.findByRole("button", { name: "Confirmar" })).toBeInTheDocument();
    waiting.unmount();
    harness.mode.holdAssistant = false;
    harness.mode.assistantGate = null;

    const inbox = render(providers(<InboxPage />));
    await user.click(await screen.findByRole("button", { name: /En espera de un empleado/ }));
    await user.click(screen.getByRole("button", { name: "Tomar conversación" }));
    await user.click(screen.getByRole("button", { name: "Pedir sugerencia" }));
    await user.click(await screen.findByRole("button", { name: "Usar" }));
    await user.click(screen.getByRole("button", { name: "Enviar respuesta" }));
    await user.click(screen.getByRole("button", { name: "Resolver" }));
    await user.click(screen.getByRole("button", { name: "Devolver a la IA" }));
    inbox.unmount();

    const marketing = render(providers(<MarketingPage />));
    await user.click(await screen.findByRole("button", { name: "Generar borrador" }));
    expect(await screen.findByDisplayValue(/300 g/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    await user.click(screen.getByRole("button", { name: "Aprobar" }));
    await user.click(screen.getByRole("button", { name: "Copiar" }));
    marketing.unmount();

    const calendar = render(providers(<CalendarPage />));
    expect(await screen.findByRole("option", { name: "Política de tienda" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Contenido"), USER_ID);
    await user.type(screen.getByLabelText("Fecha y hora"), "2026-12-01T10:00");
    await user.click(screen.getByRole("button", { name: "Guardar planificación" }));
    expect(await screen.findByText(/Planificación guardada/)).toBeInTheDocument();
    await user.type(
      screen.getByLabelText("URL de una publicación hecha manualmente"),
      "https://nutrilandsport.pe/creatina",
    );
    await user.click(screen.getByRole("button", { name: "Registrar publicación manual" }));
    calendar.unmount();

    const knowledge = render(providers(<KnowledgePage />));
    await user.type(await screen.findByPlaceholderText("Título"), "Política");
    await user.type(
      screen.getAllByRole("textbox")[1]!,
      "La dirección de la tienda es Jr. Ayacucho 322, Huancayo.",
    );
    await user.click(screen.getByRole("button", { name: "Publicar" }));
    expect(await screen.findByText(/Documento guardado/)).toBeInTheDocument();
    knowledge.unmount();

    const monitoring = render(providers(<MonitoringPage />));
    expect(await screen.findByText(/inquiry_received/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Exportar CSV" }));
    monitoring.unmount();

    const consultation = render(providers(<AdminAssistantPage />));
    await user.click(await screen.findByRole("button", { name: "Consultar" }));
    expect(await screen.findByText(/237/)).toBeInTheDocument();
    consultation.unmount();

    const profile = render(providers(<ProfilePage />));
    await user.type(await screen.findByLabelText("Nombre"), "Cliente de prueba");
    await user.click(screen.getByRole("button", { name: "Guardar perfil" }));
    expect(await screen.findByText("Perfil actualizado.")).toBeInTheDocument();
    profile.unmount();
  }, 20000);

  it("cubre el inicio, el gráfico, los formularios y el arranque", async () => {
    const { AdminDashboard } = await import("@/features/admin/pages/AdminDashboard.tsx");
    const { SalesChart } = await import("@/features/admin/pages/SalesChart.tsx");
    const { HomePage } = await import("@/features/shell/pages/HomePage.tsx");
    const { PendingModulePage } = await import("@/features/shell/pages/PendingModulePage.tsx");
    const { LoginForm, RecoveryForm, RegisterForm, UpdatePasswordForm } =
      await import("@/features/auth/components/AuthForms.tsx");
    const { Constants } = await import("@/types/database.generated.ts");
    const user = userEvent.setup();
    expect(Constants.public.Enums).toEqual({});

    render(providers(<PendingModulePage title="Pendiente" />));
    expect(screen.getByRole("heading", { name: "Pendiente" })).toBeInTheDocument();
    render(providers(<SalesChart placed={1} fulfilled={1} cancelled={0} />));

    const dashboard = render(providers(<AdminDashboard />));
    expect(await screen.findByText("Publicados")).toBeInTheDocument();
    dashboard.unmount();

    const home = render(providers(<HomePage />));
    expect(await screen.findByText("Creatina")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Buscar productos"), "creatina");
    await user.click(screen.getByRole("button", { name: "Buscar" }));
    home.unmount();

    harness.mode.authenticated = false;
    const login = render(providers(<LoginForm />));
    await user.type(screen.getByLabelText("Correo"), "cliente@nutriland.invalid");
    await user.type(screen.getByLabelText("Contraseña"), "clave1234");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(await screen.findByText("Sesión iniciada.")).toBeInTheDocument();
    login.unmount();

    const register = render(providers(<RegisterForm />));
    await user.type(screen.getByLabelText("Nombre"), "Cliente");
    await user.type(screen.getByLabelText("Correo"), "cliente@nutriland.invalid");
    await user.type(screen.getByLabelText("Contraseña"), "clave1234");
    await user.click(screen.getByRole("button", { name: "Crear cuenta de cliente" }));
    expect(await screen.findByText(/Cuenta registrada/)).toBeInTheDocument();
    register.unmount();

    const recovery = render(providers(<RecoveryForm />));
    await user.type(screen.getByLabelText("Correo"), "cliente@nutriland.invalid");
    await user.click(screen.getByRole("button", { name: "Enviar enlace" }));
    expect(await screen.findByText(/enlace de recuperación/)).toBeInTheDocument();
    recovery.unmount();

    const update = render(providers(<UpdatePasswordForm />));
    await user.type(screen.getByLabelText("Nueva contraseña"), "clave1234");
    await user.click(screen.getByRole("button", { name: "Actualizar contraseña" }));
    expect(await screen.findByText(/sesión de recuperación/)).toBeInTheDocument();
    expect(harness.mode.updateUserCalls).toBe(0);
    sessionStorage.setItem(PASSWORD_RECOVERY_MARKER, "1");
    harness.mode.authenticated = true;
    await user.click(screen.getByRole("button", { name: "Actualizar contraseña" }));
    expect(await screen.findByText("Contraseña actualizada.")).toBeInTheDocument();
    expect(harness.mode.updateUserCalls).toBe(1);
    update.unmount();

    document.body.replaceChildren();
    const root = document.createElement("div");
    root.id = "root";
    document.body.append(root);
    await import("@/main.tsx");
    await vi.waitFor(() => {
      expect(root.textContent).toContain("Nutriland");
    });
  });

  it("muestra el acceso denegado cuando la sesión falla", async () => {
    harness.mode.sessionError = true;
    window.history.pushState({}, "", "/admin");
    render(<App />);
    expect(await screen.findByText("No se pudo comprobar la sesión.")).toBeInTheDocument();
  });
});
