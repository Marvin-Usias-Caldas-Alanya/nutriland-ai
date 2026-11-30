# Diccionario de datos

La definición ejecutable está en las migraciones aplicadas el 2026-11-30. Aquí se resume cada tabla. Los tipos de `frontend/src/types/database.generated.ts` salieron de ese esquema y no se editaron a mano. Las columnas `id uuid`, `created_at timestamptz` y, cuando existe, `updated_at timestamptz` se omiten si no aportan otra regla.

## Identidad

| Tabla              | Atributos relevantes                                                                                                                       | Acceso                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `profiles`         | `full_name`, `phone`                                                                                                                       | El dueño actualiza nombre y teléfono. El personal de clientes o usuarios puede leer.         |
| `roles`            | `code` único: administrator, employee, customer                                                                                            | Lectura autenticada. Sin alta desde el cliente.                                              |
| `permissions`      | `code` único y descripción                                                                                                                 | Lectura autenticada.                                                                         |
| `role_permissions` | par rol-permiso                                                                                                                            | Lectura autenticada.                                                                         |
| `user_roles`       | `user_id`, `role_id`, `revoked_at`                                                                                                         | Cada persona lee los suyos. Solo `users.manage` escribe, además del alta interna de cliente. |
| `company_settings` | razón social, eslogan, dirección, correo, teléfono, `currency_code` PEN, `presentation_time_zone` America/Lima, fuente y fecha de consulta | Lectura pública. Actualización con `settings.manage`.                                        |

## Catálogo e inventario

| Tabla                             | Atributos relevantes                                                                                   | Acceso                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `categories`, `brands`            | nombre, `slug` único, estado, fuente y fecha                                                           | Público si está publicado. Escritura con `catalog.write`. |
| `products`                        | categoría, marca, nombre, `slug`, `external_id` único si existe, `manual_lock`, estado                 | Igual que categorías.                                     |
| `product_variants`                | SKU, presentación, sabor, peso, porciones, precios PEN, disponibilidad `unknown/in_stock/out_of_stock` | Público si el producto está publicado.                    |
| `product_images`                  | URL, texto alternativo, orden                                                                          | Público si el producto está publicado.                    |
| `nutritional_facts`               | energía y macros anulables                                                                             | No se inventan valores. Escritura de catálogo.            |
| `promotions`, `promotion_targets` | código único, porcentaje, vigencia, productos                                                          | Público si la promoción está publicada.                   |
| `inventory_lots`                  | código de lote y vencimiento                                                                           | Solo inventario.                                          |
| `inventory_balances`              | cantidad y punto de reorden, no negativos                                                              | Solo inventario. El cliente no actualiza el saldo.        |
| `inventory_movements`             | cantidad distinta de cero, tipo `in/out/adjustment`                                                    | Alta con `inventory.write`.                               |

## Clientes y ventas

| Tabla                                   | Atributos relevantes                                      | Acceso                                                                                      |
| --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `customers`                             | `profile_id` único                                        | Dueño o `customers.manage`.                                                                 |
| `customer_preferences`                  | clave y valor por cliente                                 | Dueño o personal.                                                                           |
| `leads`                                 | contacto, origen, estado                                  | Solo personal de clientes.                                                                  |
| `opportunities`                         | título, dueño, estado                                     | Solo personal de clientes.                                                                  |
| `customer_inquiries`                    | asunto y cuerpo                                           | El cliente inserta y lee las propias.                                                       |
| `carts`, `cart_items`                   | un carrito abierto por cliente, cantidad positiva         | Dueño con permiso de crear pedido, o gestión de pedidos.                                    |
| `orders`, `order_items`, `order_events` | estado placed/cancelled/fulfilled, precio y descuento PEN | El cliente lee y crea lo propio. El personal gestiona.                                      |
| `sales`, `sale_items`                   | total PEN                                                 | Alta solo con `orders.manage`.                                                              |
| `payment_records`                       | monto, método, estado pending/reported/verified/rejected  | Quien no tiene `payments.verify` no puede crear ni cambiar un estado distinto de `pending`. |

## Marketing, conocimiento y conversaciones

| Tabla                                              | Atributos relevantes                                                       | Acceso                                                          |
| -------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `campaigns`, `content_items`, `content_versions`   | calendario, estado, origen human/ai/imported                               | Borrador o aprobación.                                          |
| `social_channels`                                  | código y `external_publish_enabled`                                        | La publicación externa nace en falso.                           |
| `content_approvals`, `publication_records`         | decisión y referencia externa                                              | Alta con `content.approve`.                                     |
| `knowledge_sources`, `knowledge_documents`, `faqs` | validación o publicación                                                   | Lectura del material publicado. Gestión con `knowledge.manage`. |
| `knowledge_chunks`                                 | índice, texto y `embedding vector(1536)` anulable                          | El texto es dato, no instrucción.                               |
| `ai_assistants`, `ai_assistant_tools`              | cuatro asistentes y herramientas permitidas                                | Lectura con permiso de conocimiento.                            |
| `conversations`                                    | ocho estados y cliente                                                     | Lectura propia, asignada o de gestión.                          |
| `messages`                                         | autor, visibilidad `customer/staff_only`                                   | El cliente no lee ni escribe mensajes internos.                 |
| `handoff_requests`                                 | categoría mandatory/adaptive/requested, motivo, prioridad                  | Quien puede leer la conversación.                               |
| `conversation_assignments`                         | una activa por conversación, tiempos de asignación, respuesta y resolución | El alta la hace quien gestiona la bandeja.                      |
| `copilot_suggestions`                              | decisión pending/accepted/rejected/edited                                  | No es un mensaje al cliente. Solo personal asignado o gestión.  |
| `tool_executions`                                  | herramienta y estado                                                       | El cliente autenticado no inserta ejecuciones.                  |

## Operación

| Tabla                                          | Atributos relevantes                                             | Acceso                                                      |
| ---------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------- |
| `notifications`                                | destinatario y `read_at`                                         | Cada persona marca las suyas. No hay alta desde el cliente. |
| `audit_logs`                                   | actor, acción y entidad                                          | Solo `users.manage` lee. No hay alta desde el cliente.      |
| `measurement_events`                           | tipo, `data_origin` test/demonstration/observation y referencias | Lectura de investigación. No hay alta desde el cliente.     |
| `catalog_import_runs`, `catalog_import_issues` | modo dry_run/apply, fuente y severidad                           | Solo `catalog.write`.                                       |

## Pendiente de validación

Nutrientes, costos, políticas de devolución y el surtido completo no tienen columnas obligatorias precisamente porque todavía no están confirmados.
