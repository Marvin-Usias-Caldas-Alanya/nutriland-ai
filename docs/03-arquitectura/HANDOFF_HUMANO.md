# Handoff humano

## Categorías

| Categoría   | Cuándo se usa                                             | Estado                                        |
| ----------- | --------------------------------------------------------- | --------------------------------------------- |
| `mandatory` | Mayorista, descuento especial, devolución, reclamo o pago | Regla determinista, antes de llamar al modelo |
| `adaptive`  | Dos herramientas fallan o se agotan las rondas            | Regla del orquestador                         |
| `requested` | La persona lo pide con una frase explícita o el botón     | Comprobado en Playwright sin Gemini           |

No se usa un porcentaje de confianza. Una consulta de catálogo no se transfiere. Una consulta médica se rechaza y no se entrega a un vendedor como si fuera atención sanitaria.

## Transiciones

Coinciden con `private.conversation_transition_allowed` y con `canTransitionConversation`. El cliente no cambia el estado por su cuenta: el disparador exige `private.conversation_server`.

```mermaid
stateDiagram-v2
  [*] --> AI_ACTIVE
  AI_ACTIVE --> HANDOFF_REQUESTED
  HANDOFF_REQUESTED --> QUEUED
  QUEUED --> ASSIGNED
  ASSIGNED --> HUMAN_ACTIVE
  HUMAN_ACTIVE --> RESOLVED
  HUMAN_ACTIVE --> AI_RESUMED
  AI_RESUMED --> AI_ACTIVE
```

`claim_conversation` toma la fila en cola, impide otra asignación activa y pasa a `HUMAN_ACTIVE`. Durante ese estado, la función rechaza un mensaje del asistente visible para el cliente. La sugerencia del copiloto queda en `copilot_suggestions` y no se envía sola. El diagrama muestra el recorrido principal. `private.conversation_transition_allowed` también permite cerrar desde varios estados, devolver `HANDOFF_REQUESTED` a `AI_ACTIVE` y pasar de `RESOLVED` a `AI_RESUMED`.

La bandeja está en `/equipo/bandeja`. Si no hay personal, la solicitud permanece en `QUEUED`. No se muestra un tiempo de espera inventado.

La pantalla del cliente se suscribe a los mensajes de su conversación y también los consulta cada 4 segundos. La prueba de extremo a extremo comprobó el refresco, no un evento Realtime aislado.

## Pendiente de confirmación empresarial

Horarios y prioridades comerciales. Pagos, devoluciones y diagnósticos siguen fuera de lo que el asistente puede cerrar.
