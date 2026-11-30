# Importación de catálogo

## Orden de preferencia

1. CSV oficial de WooCommerce entregado por un administrador autorizado.
2. API de WooCommerce con credenciales autorizadas.
3. API pública de la tienda, si su uso está permitido.
4. Extracción controlada de páginas públicas, sin eludir protecciones.

## Confirmado el 2026-11-30

El 2026-11-30 la Store API pública respondió `X-WP-Total: 239` y `X-WP-TotalPages: 5` con `per_page=50`. No se escribió en la tienda oficial.

El contrato `catalogImportRequestSchema` acepta `woocommerce_csv`, `woocommerce_api`, `public_store_api` o `manual`, en modo `dry_run` o `apply`. `minorUnitsToPen` convierte importes de unidades menores.

## Reglas del importador futuro

Debe ser idempotente por `external_id`, registrar corrida e incidencias, respetar `manual_lock` y no inventar stock, costos ni información nutricional ausente. `availability_status` permanece `unknown` mientras no exista una cantidad verificada.

## Ejecución

El importador está en `scripts/import-catalog/`. El dry-run aceptó 237 y rechazó 2. La primera persistencia insertó 237. La segunda actualizó 237 y no insertó duplicados. No se crearon filas de inventario. `wc:2920` no tenía precio regular y `wc:2338` no tenía URL de origen.
