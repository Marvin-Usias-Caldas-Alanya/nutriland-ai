# Instrumentación

## Confirmado

`measurement_events` persiste en PostgreSQL. Cada fila tiene identificador, `event_type`, `occurred_at`, `data_origin` (`test`, `demonstration` u `observation`) y, cuando corresponde, conversación, pedido, venta o contenido. La supervisión exporta hasta 100 filas del origen elegido a `eventos-ia.csv` con las columnas `id`, `evento`, `fecha`, `procedencia`, `conversacion` y `pedido`.

Los tipos disponibles son: `inquiry_received`, `ai_response_generated`, `handoff_requested`, `seller_assigned`, `first_human_response`, `conversation_resolved`, `content_generated`, `content_reviewed`, `content_approved`, `order_recorded`, `order_cancelled`, `sale_recorded`, `payment_verified`, `product_viewed`, `cart_updated`, `inventory_movement`, `promotion_applied`, `integration_error`, `tool_failed`, `copilot_suggestion_created` y `copilot_suggestion_decided`.

Las pruebas y la demostración usan `test`. Una observación real de la intervención todavía no tiene filas `observation`.

## Pendiente

Definición oficial de qué eventos cuentan como observación y de cuáles candidatos de `INDICADORES.md` adopta la matriz.
