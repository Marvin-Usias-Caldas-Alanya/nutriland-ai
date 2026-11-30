# Importación de catálogo

## Orden de preferencia

1. CSV oficial de WooCommerce entregado por un administrador autorizado.
2. API de WooCommerce con credenciales autorizadas.
3. API pública de la tienda, si su uso está permitido.
4. Extracción controlada de páginas públicas, sin eludir protecciones.

## Confirmado el 2026-11-30

`GET https://nutrilandsport.pe/wp-json/wc/store/v1/products?per_page=5` respondió cinco productos. Es una API pública de lectura. No se paginó el catálogo completo ni se escribió en la tienda.

El contrato `catalogImportRequestSchema` acepta `woocommerce_csv`, `woocommerce_api`, `public_store_api` o `manual`, en modo `dry_run` o `apply`. `minorUnitsToPen` convierte importes de unidades menores.

## Reglas del importador futuro

Debe ser idempotente por `external_id`, registrar corrida e incidencias, respetar `manual_lock` y no inventar stock, costos ni información nutricional ausente. `availability_status` permanece `unknown` mientras no exista una cantidad verificada.

## Pendiente

Ejecutar la importación. Esta fase no cargó productos ni precios en las migraciones.
