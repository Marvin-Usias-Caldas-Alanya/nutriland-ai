# Intervención metodológica

## Pendiente de validación

No se describe el diseño de la investigación, el grupo de comparación ni el procedimiento de intervención. Ese contenido llegará con la documentación oficial.

## Confirmado

La construcción del software queda separada de los resultados académicos: implementar una fase no equivale a demostrar la hipótesis.

Los eventos ya persistidos el 2026-11-30 proceden de pruebas técnicas y de la demostración controlada. Su `data_origin` es `test`. No constituyen pretest, postest ni una muestra de la intervención. Una ventana de 40 minutos de esa fecha mostró, todos con procedencia `test`, estos conteos acumulados de la ventana y no de una sola conversación: `ai_response_generated` 2, `conversation_resolved` 2, `first_human_response` 4, `handoff_requested` 4, `inquiry_received` 2 y `seller_assigned` 4.

## Qué puede medirse después, sin definir indicadores nuevos

Con filas de procedencia `observation`, y solo si la matriz oficial los admite, se pueden calcular más adelante los candidatos de `INDICADORES.md`: primera respuesta, solicitud de handoff, asignación, resolución y herramientas usadas. La exportación `eventos-ia.csv` incluye identificador, tipo, fecha, procedencia, conversación y pedido. Los estados de conversación están en `HANDOFF_HUMANO.md`.

Siguen sin observación: pretest, postest, tamaño de muestra, consentimiento aplicado, participantes reales y cualquier puntaje de la ficha. No se fabrican.

## Material técnico para el Anexo 7

Sirve para redactar después el anexo con la plantilla oficial. No describe una intervención empresarial ya realizada.

La construcción ocurrió el 2026-11-30, en este orden técnico: esquema e identidad, catálogo importado, operación comercial, Gemini con herramientas, handoff, cierre funcional, calidad y publicación en https://nutriland-ai.vercel.app/. La arquitectura, las pruebas, el despliegue y la exportación de eventos están enlazados desde `docs/09-investigacion/PAQUETE_TECNICO.md`. No hay fechas de observación con trabajadores de Nutriland Sport.
