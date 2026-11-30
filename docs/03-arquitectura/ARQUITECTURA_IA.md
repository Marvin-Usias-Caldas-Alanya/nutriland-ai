# Arquitectura de inteligencia artificial

Estado: diseño de la fase 02. No hay proveedor conectado ni llamadas de pago.

## Confirmado

El motor futuro es independiente del catálogo y de la autenticación. Vivirá en Edge Functions y se divide en:

- adaptador de proveedor;
- orquestación;
- instrucciones por asistente;
- registro y validación de herramientas;
- recuperación de conocimiento;
- memoria;
- políticas de handoff;
- telemetría.

Los cuatro asistentes semilla son `commercial`, `marketing`, `seller_copilot` y `administrative`. Cada uno tiene herramientas permitidas en `ai_assistant_tools`. Una herramienta no autorizada para ese asistente no debe ejecutarse aunque el modelo la nombre.

Las herramientas que cambian estado son `add_to_cart`, `request_human_handoff` y `generate_social_content`. Precio, stock, promociones y pedidos salen de tablas, no del texto del modelo.

`knowledge_chunks` reserva `extensions.vector(1536)`. El contenido recuperado se trata como dato. Precios y existencias no dependen solo de embeddings.

## Pendiente

Implementar el orquestador, los límites de tokens, los timeouts y la evaluación de pertinencia del handoff. Esas piezas corresponden a una fase posterior.
