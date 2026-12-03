# Modelo de datos

## Confirmado en la fase 03

El 2026-11-30 la CLI aplicó 11 migraciones al proyecto `kcqnainnntrnmyoqvyna`. Una consulta real contó 55 tablas en `public`, 55 con RLS, 103 políticas, 14 funciones en `private`, 29 disparadores públicos, 104 índices y las extensiones `pgcrypto` y `vector`, entre otras del proveedor. El 2026-11-30 se importaron 237 productos publicados desde la Store API. No tienen existencias contadas. El cierre de `v1.0.0` verificó después 56 tablas públicas, las 56 con RLS y 27 migraciones. Este cierre no volvió a enumerar cada nombre.

## Diseño de la fase 02

El párrafo anterior conserva el conteo de la fase 03: 55 tablas públicas. El cierre de v1.0.0 contó 56. La tabla que completa ese conteo, según las migraciones, es `pending_operations`. La lista nominal está en [DICCIONARIO_DATOS.md](DICCIONARIO_DATOS.md). La migración `20261130121000` no agrega tablas: concedió a `anon` la ejecución de `private.has_permission`. La migración `20261130160000` revocó esa ejecución. La migración `20261203180000_public_catalog_filters.sql` tampoco agrega tablas. Está aplicada desde el 2026-12-03.

La moneda almacenada es PEN y la zona de presentación es `America/Lima`, en `company_settings`. Los instantes usan `timestamptz`.

## Dominios

| Dominio                   | Tablas                                                                                                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identidad                 | `profiles`, `roles`, `permissions`, `role_permissions`, `user_roles`, `company_settings`                                                                                     |
| Catálogo                  | `categories`, `brands`, `products`, `product_variants`, `product_images`, `nutritional_facts`, `promotions`, `promotion_targets`                                             |
| Inventario                | `inventory_lots`, `inventory_balances`, `inventory_movements`                                                                                                                |
| Clientes                  | `customers`, `customer_preferences`, `leads`, `opportunities`, `customer_inquiries`                                                                                          |
| Ventas                    | `carts`, `cart_items`, `orders`, `order_items`, `order_events`, `sales`, `sale_items`, `payment_records`                                                                     |
| Marketing                 | `campaigns`, `social_channels`, `content_items`, `content_versions`, `content_approvals`, `publication_records`                                                              |
| Conocimiento e IA         | `knowledge_sources`, `knowledge_documents`, `knowledge_chunks`, `faqs`, `ai_assistants`, `ai_assistant_tools`                                                                |
| Conversaciones            | `conversations`, `conversation_participants`, `messages`, `conversation_summaries`, `tool_executions`, `handoff_requests`, `conversation_assignments`, `copilot_suggestions` |
| Operación e investigación | `notifications`, `audit_logs`, `measurement_events`, `catalog_import_runs`, `catalog_import_issues`                                                                          |

## Relaciones principales

- `auth.users` 1—1 `profiles` 1—1 `customers`.
- `profiles` N—N `roles` mediante `user_roles`. `roles` N—N `permissions` mediante `role_permissions`.
- `categories` y `brands` 1—N `products` 1—N `product_variants` 1—N imágenes, lotes y saldos.
- `customers` 1—N carritos, pedidos, consultas y conversaciones.
- `orders` 1—N `order_items` y, como máximo, una `sales`.
- `conversations` 1—N mensajes, handoffs y asignaciones. Solo una asignación activa por conversación.
- `content_items` 1—N versiones 1—N aprobaciones.
- `measurement_events` referencia de forma opcional conversación, pedido, venta, contenido o handoff.

## Decisiones de integridad

- El alta de `auth.users` crea perfil, rol `customer` y ficha de cliente. Ignora cualquier rol enviado en los metadatos.
- Un cliente no puede insertar un `user_roles` salvo que el disparador privilegiado habilite la bandera interna.
- Un movimiento de inventario actualiza el saldo en la misma transacción y rechaza un saldo negativo.
- Un pago no privilegiado solo puede crearse como `pending`.
- Una transición de conversación fuera del mapa definido falla.
- Un mensaje de asistente visible para el cliente se rechaza si el estado es `HUMAN_ACTIVE`.
- `availability_status = unknown` no significa stock cero ni stock disponible.

## Pendiente

Aplicar las migraciones en un proyecto Supabase real y completar la importación del catálogo. La semilla solo trae la empresa, el menú público de categorías, la marca observada en la muestra y los canales con publicación externa desactivada.
