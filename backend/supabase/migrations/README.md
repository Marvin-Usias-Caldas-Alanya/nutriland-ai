# Migraciones

El párrafo y la tabla siguientes describen los primeros once archivos. El 2026-11-30 se aplicaron 27 migraciones al proyecto `kcqnainnntrnmyoqvyna`. Diez de esos archivos definen las tablas. El cierre contó 56 tablas públicas, no 55: `pending_operations` es la que completa el conteo. La migración `20261203180000_public_catalog_filters.sql` se aplicó el 2026-12-03. El historial remoto quedó en 28 versiones coincidentes.

| Archivo                                  | Dominio                                    |
| ---------------------------------------- | ------------------------------------------ |
| `20261130120000_identity.sql`            | Identidad, permisos y primer administrador |
| `20261130120100_catalog.sql`             | Catálogo y precios                         |
| `20261130120200_inventory.sql`           | Lotes, saldos y movimientos                |
| `20261130120300_customers.sql`           | Clientes y oportunidades                   |
| `20261130120400_sales.sql`               | Carrito, pedidos, ventas y pagos           |
| `20261130120500_marketing.sql`           | Campañas y aprobación                      |
| `20261130120600_knowledge.sql`           | Conocimiento, vector y asistentes          |
| `20261130120700_conversations.sql`       | Conversaciones y handoff                   |
| `20261130120800_operations.sql`          | Auditoría, eventos e importación           |
| `20261130120900_public_reference.sql`    | Referencia pública del 2026-11-30          |
| `20261130121000_anon_catalog_access.sql` | Ejecución de `has_permission` para anon    |

La semilla no incluye productos, precios ni existencias.
