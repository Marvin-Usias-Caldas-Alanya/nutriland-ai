# Resultados de pruebas

Ejecución local del 2026-11-30. No sustituye un análisis de SonarQube ni una corrida en GitHub Actions.

## Vitest — fase 07.2

Comando: `npm run test:coverage`, el 2026-11-30.

- 13 archivos y 75 pruebas pasaron. Se añadieron 12 respecto de las 63 del PROMPT 007.1.
- 0 fallos.
- Sentencias 86.65 % (1461/1686), ramas 71.26 % (950/1333), funciones 90.59 % (443/489), líneas 92.53 % (1363/1473).
- La medición intermedia fue 12 archivos, 69 pruebas y líneas 92.21 % (1279/1387).
- La lógica extraída del asistente se probó sin Gemini y sin el proyecto remoto.
- Deno no está instalado. No hay LCOV de Edge Functions.

Playwright: `npm run test:e2e`, 8 pruebas, 0 fallos, 10.1 s. `npm run check` terminó con código 0. El índice de producción pesa 241.93 kB, gzip 74.66 kB.

## Vitest — fase 07.1

Comando: `npm run test:coverage`, el 2026-11-30.

- 11 archivos y 63 pruebas pasaron. Se añadieron 11 respecto de las 52 de la fase 07.
- 0 fallos.
- Sentencias 85.70 % (1151/1343), ramas 69.32 % (696/1004), funciones 89.95 % (394/438), líneas 92.33 % (1084/1174).
- La medición anterior era 31.61 % de líneas (367/1161). Ningún archivo del LCOV quedó en 0 % de líneas.
- Las pantallas se ejercitaron con un cliente Supabase falso. No se llamó a Gemini ni al proyecto remoto.
- Deno no está instalado. No hay LCOV de Edge Functions.

Playwright: `npm run test:e2e`, 8 pruebas, 0 fallos, 11.0 s. `npm run check` y `npm run build` terminaron con código 0. El paquete principal sigue en 241.90 kB, gzip 74.64 kB.

## Vitest — fase 04

Comando: `npm run test:coverage`, el 2026-11-30.

- 8 archivos y 35 pruebas pasaron.
- 0 fallos.
- Sentencias 33.45 % (282/843), ramas 29.78 % (193/648), funciones 23.94 % (68/284), líneas 35.35 % (257/727).
- `shared/src/catalog` conservó 91.25 % de líneas. Las pantallas nuevas no se excluyeron.

Playwright: 7 pruebas, 0 fallos, 3.8 s. Recorrió la portada, el catálogo real, el detalle con existencia no registrada y el resumen del administrador de prueba.

## Vitest — fase 03

Comando: `npm run test:coverage`, el 2026-11-30.

- Vitest 5.1.2.
- 7 archivos y 29 pruebas pasaron.
- 0 fallos.

| Medida     | Resultado         |
| ---------- | ----------------- |
| Sentencias | 59.33 % (197/332) |
| Ramas      | 54.31 % (107/197) |
| Funciones  | 50 % (49/98)      |
| Líneas     | 60.55 % (175/289) |

La meta del 85 % no está cumplida. Las pruebas unitarias aíslan Supabase con variables vacías. No demuestran por sí solas el proyecto remoto.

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

- Fase 03: 5 pruebas pasaron en Chromium, incluida la entrada real de un cliente de prueba. Duración 7.0 s.
- Fase 02: 1 prueba pasó. Duración 3.2 s.

## Comprobaciones que no son pruebas funcionales

`npm run check` falló una vez por un tipo ausente. Después de corregirlo, `npm run typecheck` y `npm run build` terminaron con código 0. ESLint terminó sin avisos. El detalle está en `ESTADO_PROYECTO.md`.

## No ejecutado

- GitHub Actions.
- SonarQube.
- pgTAP.
- El recorrido público completo de confirmación de correo. Supabase rechazó `example.com` y limitó el envío.
