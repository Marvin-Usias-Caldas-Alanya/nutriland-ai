# Handoff humano

## Categorías

| Categoría   | Cuándo se usa                                          | Estado               |
| ----------- | ------------------------------------------------------ | -------------------- |
| `mandatory` | La operación exige autorización humana                 | Propuesta de sistema |
| `adaptive`  | Falta información o la herramienta no puede resolverla | Propuesta de sistema |
| `requested` | La persona lo pide                                     | Propuesta de sistema |

No se usa un porcentaje de confianza del modelo como único criterio. El motivo queda en `handoff_requests.reason`.

## Transiciones

Coinciden con `private.conversation_transition_allowed` y con `canTransitionConversation`:

- `AI_ACTIVE` hacia `HANDOFF_REQUESTED` o `CLOSED`.
- `HANDOFF_REQUESTED` hacia `QUEUED`, `AI_ACTIVE` o `CLOSED`.
- `QUEUED` hacia `ASSIGNED` o `CLOSED`.
- `ASSIGNED` hacia `HUMAN_ACTIVE`, `QUEUED` o `CLOSED`.
- `HUMAN_ACTIVE` hacia `RESOLVED` o `AI_RESUMED`.
- `RESOLVED` hacia `CLOSED` o `AI_RESUMED`.
- `AI_RESUMED` hacia `AI_ACTIVE`, `HANDOFF_REQUESTED` o `CLOSED`.
- `CLOSED` no sale.

Durante `HUMAN_ACTIVE`, un mensaje del asistente con visibilidad `customer` es rechazado. La sugerencia privada va a `copilot_suggestions`.

Si no hay personal disponible, la solicitud permanece en `QUEUED`. La pantalla de bandeja todavía no está implementada.

## Contexto previsto

La transferencia puede reunir conversación, cliente, motivo, categoría, intención, prioridad, resumen, productos consultados por las herramientas, tiempos de solicitud, asignación, primera respuesta y resolución. Esos campos ya tienen tablas. El generador del resumen no está implementado.

## Pendiente de confirmación empresarial

Horarios, prioridad comercial y qué consultas son obligatoriamente humanas más allá de pagos, devoluciones y afirmaciones médicas. Esas tres últimas son reglas del sistema: no se confirman pagos ni devoluciones sin verificación y no se emiten diagnósticos.
