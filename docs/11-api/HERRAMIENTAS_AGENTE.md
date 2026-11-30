# Herramientas del agente

Estado: contrato de nombres. Ninguna herramienta está implementada ni llama a un proveedor.

| Herramienta               | Efecto           | Fuente obligatoria                                          |
| ------------------------- | ---------------- | ----------------------------------------------------------- |
| `search_products`         | Consulta         | `products` publicados                                       |
| `get_product_details`     | Consulta         | producto, variante e imágenes                               |
| `check_stock`             | Consulta         | `inventory_balances`; si no hay saldo, responde desconocido |
| `get_current_price`       | Consulta         | precios PEN de la variante                                  |
| `compare_products`        | Consulta         | registros del catálogo                                      |
| `get_promotions`          | Consulta         | promociones publicadas                                      |
| `calculate_cart_total`    | Consulta         | ítems y precios vigentes                                    |
| `add_to_cart`             | Cambio           | carrito del cliente autenticado y confirmación              |
| `get_order_status`        | Consulta         | pedidos que la persona puede leer                           |
| `search_knowledge_base`   | Consulta         | documentos publicados                                       |
| `request_human_handoff`   | Cambio           | `handoff_requests` y transición válida                      |
| `summarize_conversation`  | Consulta interna | mensajes autorizados                                        |
| `generate_social_content` | Borrador         | `content_versions` con origen `ai`, sin publicación externa |

Toda ejecución futura debe validar el asistente, el usuario, los argumentos y un límite de pasos en el servidor. La clave del proveedor no entra al frontend.
