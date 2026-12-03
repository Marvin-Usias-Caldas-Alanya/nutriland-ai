# Modelos BPMN

Cinco modelos TO-BE en BPMN 2.0, carpeta [bpmn](bpmn/). Describen flujos que el código y la documentación del sistema permiten verificar. `isExecutable` está en falso. No son el proceso AS-IS de la empresa y no salieron de Bizagi.

| Archivo                            | Proceso                                                          | Clasificación                                                                                 |
| ---------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `bpmn/atencion-asistida.bpmn`      | Atención asistida por IA, con el aviso de existencia desconocida | Implementado técnicamente. El aviso determinista está en el código local y no está desplegado |
| `bpmn/transferencia-vendedor.bpmn` | Transferencia a vendedor humano                                  | Implementado técnicamente                                                                     |
| `bpmn/gestion-pedidos.bpmn`        | Gestión de pedidos                                               | Implementado técnicamente                                                                     |
| `bpmn/gestion-ventas.bpmn`         | Gestión de ventas y verificación de pago                         | Implementado técnicamente                                                                     |
| `bpmn/contenido-redes.bpmn`        | Generación y revisión de contenido                               | Implementado hasta la aprobación. La publicación externa es manual                            |

La guía para levantar el proceso real de la tienda está en [GUIA_LEVANTAMIENTO_AS_IS.md](GUIA_LEVANTAMIENTO_AS_IS.md).
