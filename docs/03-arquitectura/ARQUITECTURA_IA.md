# Arquitectura de inteligencia artificial

Estado: fase 07, el 2026-11-30. El proveedor conectado es Gemini en el nivel gratuito. No hay fallback a un proveedor de pago. La recuperación de esta versión es textual. No se generaron embeddings. Solo las cuentas `@nutriland.invalid` o las listadas en `AI_ALLOWED_EMAILS` pueden llamar al modelo.

## Confirmado

La Edge Function `assistant` valida el JWT del usuario, aplica las reglas de `shared/src/ai` y llama a `generateContent`. El modelo configurado por defecto es `gemini-3.5-flash-lite`. La [página de precios](https://ai.google.dev/gemini-api/docs/pricing) consultada el 2026-11-30 indica entrada y salida gratuitas para ese modelo. También figuran como gratuitos `gemini-3.8-flash` y `gemini-embedding-001`. No se cambió la dimensión `vector(1536)` ni se generaron embeddings, porque no se comprobó en esta fase que la salida gratuita del modelo de embeddings sea de 1536 dimensiones. La recuperación implementada es textual, con `search_vector` y `plainto_tsquery('spanish', ...)`.

```mermaid
flowchart LR
  cliente[Cliente autenticado] --> funcion[Edge Function assistant]
  funcion --> reglas[Reglas y herramientas]
  reglas --> gemini[Gemini generateContent]
  reglas --> postgres[PostgreSQL y RLS]
  gemini --> reglas
  reglas --> cliente
  cliente --> handoff[Handoff sin Gemini]
  handoff --> postgres
```

Las herramientas se ejecutan solo si el asistente las tiene en `ai_assistant_tools` y el orquestador las autoriza. `add_to_cart` exige que el mensaje del cliente contenga «confirmo». Si el copiloto pide una presentación, por ejemplo 300 g, la propuesta usa solo el resultado que la contiene. Si ninguno coincide, dice que no encontró esa presentación y enumera alternativas. No sustituye en silencio una de 1000 g. El nivel gratuito puede usar el contenido para mejorar los productos de Google; la pantalla lo advierte y el texto se minimiza antes de salir.

## Pendiente

Generar embeddings solo si se comprueba la dimensión. Medir el copiloto y el asistente administrativo con una llamada real. No se hizo en esta fase para no repetir consumo.
