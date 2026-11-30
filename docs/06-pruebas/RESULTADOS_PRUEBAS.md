# Resultados de pruebas

Ejecución local del 2026-11-30. No sustituye un análisis de SonarQube ni una corrida en GitHub Actions.

## Vitest — fase 02

Comando: `npm run test:coverage`.

- Vitest 5.1.2.
- 6 archivos y 24 pruebas pasaron.
- 0 fallos.
- Casos de esta corrida: CP-001 a CP-006 y CP-008 a CP-013.

Cobertura v8 de `frontend/src` y `shared/src`:

| Medida     | Resultado         |
| ---------- | ----------------- |
| Sentencias | 53.06 % (156/294) |
| Ramas      | 46.15 % (90/195)  |
| Funciones  | 54.54 % (42/77)   |
| Líneas     | 54.72 % (139/254) |

La meta del 85 % no está cumplida. El porcentaje bajó porque el código de autenticación no se ejecuta sin un proyecto Supabase. La fase 01 había medido 92.95 % de sentencias sobre un código más pequeño.

## Playwright

Comando: `npm run test:e2e`, con Chromium instalado para Playwright.

- 1 prueba pasó en Chromium: CP-007.
- Duración de la corrida de la fase 02: 3.2 s.

## Comprobaciones que no son pruebas funcionales

`npm run check` falló una vez por un tipo ausente. Después de corregirlo, `npm run typecheck` y `npm run build` terminaron con código 0. ESLint terminó sin avisos. El detalle está en `ESTADO_PROYECTO.md`.

## No ejecutado

- GitHub Actions.
- SonarQube.
- Pruebas de RLS, API, rendimiento y seguridad. No hay base, funciones ni tráfico que ejercer.
