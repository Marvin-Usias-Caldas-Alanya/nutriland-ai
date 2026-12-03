# Instrucciones para agentes

Nutriland AI v1.0.0 está publicado en https://nutriland-ai.vercel.app/, commit `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`. El alcance funcional permanece congelado. La preparación local de 1.0.1 no está etiquetada ni fusionada en `main`. La migración `20261203180000` está aplicada en `kcqnainnntrnmyoqvyna` desde el 2026-12-03. `assistant` se redesplegó ese día como versión 16. El frontend público sigue en v1.0.0. La fase cerrada está registrada en `ESTADO_PROYECTO.md`.

## Antes de trabajar

1. Lee `ESTADO_PROYECTO.md`.
2. Abre solo los documentos de `docs/` que correspondan a la tarea.
3. Respeta `.cursor/rules/` y las decisiones de `docs/10-decisiones/`.
4. No inventes bibliografía, indicadores, fórmulas, muestras ni resultados de investigación.
5. No empieces la fase siguiente al terminar la solicitada.

## Límites

- El frontend presenta y consulta. No decide autorización ni reglas críticas.
- Supabase es el backend previsto. No agregues Express sin un ADR.
- La inteligencia artificial se ejecuta en la Edge Function `assistant` con Gemini gratuito. No muestres ni copies `GEMINI_API_KEY`.
- No escribas secretos en código, documentación ni variables `VITE_`.
- No uses datos ficticios como sustituto permanente de PostgreSQL.
- No declares SonarQube, cobertura objetivo ni despliegue como aprobados sin una ejecución real.

## Identificadores

`RF-000` requisitos funcionales, `RNF-000` no funcionales, `HU-000` historias, `CP-000` casos de prueba, `IND-000` indicadores, `ADR-000` decisiones, `EV-000` evidencias.

## Al cerrar una fase

Actualiza `ESTADO_PROYECTO.md`, `CHANGELOG.md` y `ROADMAP.md` con comandos ejecutados y resultados literales. Registra bloqueos en lugar de ocultarlos.

## Comandos de verificación

`npm run check` ejecuta formato, tipos, ESLint, pruebas unitarias y compilación. Las pruebas de extremo a extremo son `npm run test:e2e`.
