# Instrumentación

## Confirmado

`measurement_events` persiste en PostgreSQL. Cada fila tiene identificador, `event_type`, `occurred_at`, `data_origin` (`test`, `demonstration` u `observation`) y, cuando corresponde, conversación, pedido, venta o contenido. La supervisión exporta hasta 100 filas del origen elegido a `eventos-ia.csv` con las columnas `id`, `evento`, `fecha`, `procedencia`, `conversacion` y `pedido`.

Los tipos disponibles son: `inquiry_received`, `ai_response_generated`, `handoff_requested`, `seller_assigned`, `first_human_response`, `conversation_resolved`, `content_generated`, `content_reviewed`, `content_approved`, `order_recorded`, `order_cancelled`, `sale_recorded`, `payment_verified`, `product_viewed`, `cart_updated`, `inventory_movement`, `promotion_applied`, `integration_error`, `tool_failed`, `copilot_suggestion_created` y `copilot_suggestion_decided`.

Las pruebas y la demostración usan `test`. `demonstration` existe en el contrato y no se usó como muestra académica. Una observación real de la intervención todavía no tiene filas `observation`.

La tabla `measurement_events` guarda `id`, `event_type`, `occurred_at`, `created_at`, `data_origin`, `actor_id`, `conversation_id`, `handoff_request_id`, `order_id`, `sale_id` y `content_item_id`. `actor_id` identifica un perfil; no es un nombre público. El cliente no inserta estas filas.

| Evento                                                                                           | Se puede relacionar después con                   | Límite                                                                          |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------- |
| `inquiry_received`, `ai_response_generated`                                                      | Consulta y respuesta automática                   | La diferencia de `occurred_at` no es una fórmula oficial de tiempo de respuesta |
| `handoff_requested`, `seller_assigned`, `first_human_response`                                   | Solicitud, asignación y primera atención          | Requiere filas `observation`                                                    |
| `conversation_resolved`                                                                          | Cierre de la conversación                         | No mide satisfacción                                                            |
| `tool_failed`                                                                                    | Fallo de herramienta, junto con `tool_executions` | El éxito de una herramienta no tiene un evento propio con el mismo nombre       |
| `copilot_suggestion_created`, `copilot_suggestion_decided`                                       | Sugerencia privada                                | No es un mensaje al cliente                                                     |
| `content_generated`, `content_reviewed`, `content_approved`                                      | Borrador de marketing                             | No hay publicación externa automática                                           |
| `order_recorded`, `order_cancelled`, `sale_recorded`, `payment_verified`                         | Operación comercial                               | Las filas `test` no son ventas de la empresa                                    |
| `product_viewed`, `cart_updated`, `inventory_movement`, `promotion_applied`, `integration_error` | Actividad comercial o error                       | Su presencia en el contrato no demuestra que cada uno ya tenga observaciones    |

La supervisión exporta CSV. Las ventas internas tienen otra exportación, `ventas-internas.csv`, separada de los eventos. Ninguna de las dos sustituye el instrumento oficial. Los tiempos de atención humana, la calidad percibida y la gestión de redes requieren observación adicional.

## Pendiente

Definición oficial de qué eventos cuentan como observación y de cuáles candidatos de `INDICADORES.md` adopta la matriz.
