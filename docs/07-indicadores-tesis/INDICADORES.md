# Indicadores

## Confirmado

No hay indicadores `IND-` asignados.

## Candidatos técnicos

Pueden calcularse después con `measurement_events` de origen `observation`. No tienen fórmula oficial ni resultado. Los eventos `test` del 2026-11-30 no se usan como observación.

| ID      | Candidato                                | Eventos de apoyo                                                 |
| ------- | ---------------------------------------- | ---------------------------------------------------------------- |
| IND-001 | Consultas resueltas sin handoff          | `inquiry_received`, `conversation_resolved`, `handoff_requested` |
| IND-002 | Transferencias y motivo                  | `handoff_requested`                                              |
| IND-003 | Espera hasta la primera respuesta humana | `handoff_requested`, `seller_assigned`, `first_human_response`   |
| IND-004 | Tiempo hasta la resolución               | `first_human_response`, `conversation_resolved`                  |
| IND-005 | Uso y fallo de herramientas              | `tool_failed` y `tool_executions`                                |
| IND-006 | Sugerencias decididas                    | `copilot_suggestion_created`, `copilot_suggestion_decided`       |
| IND-007 | Contenido aprobado                       | `content_generated`, `content_reviewed`, `content_approved`      |
| IND-008 | Pedidos y ventas registradas             | `order_recorded`, `sale_recorded`                                |

La escala 0, 1, 2 y N/A de la ficha de observación queda registrada como dato recuperado. No se asignan puntajes.

## Propuesta técnica, distinta de la investigación

Las metas de cobertura, duplicidad y Quality Gate descritas en `docs/06-pruebas/CALIDAD_SONARQUBE.md` son criterios de ingeniería. No se convierten en indicadores de la tesis mientras el instrumento no lo diga.
