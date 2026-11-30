# Migraciones

Once archivos ordenados. Diez definen 55 tablas y el último corrige el acceso anónimo al catálogo publicado. El 2026-11-30 se aplicaron al proyecto de desarrollo `kcqnainnntrnmyoqvyna`.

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
