# Calidad y SonarQube

## Confirmado

`sonar-project.properties` apunta a:

- fuentes: `frontend/src`, `shared/src`, `backend/supabase/functions`;
- pruebas: `frontend/tests`, `tests`, `backend/supabase/tests`;
- informe LCOV: `frontend/coverage/lcov.info`;
- exclusiones de `node_modules`, `dist`, cobertura, declaraciones, reportes de Playwright, resultados de prueba y `database.generated.ts`.

No se excluyen módulos de producto para alterar el indicador. `main.tsx` permanece dentro del análisis aunque su arranque no esté cubierto por una prueba de navegador.

El flujo `.github/workflows/ci.yml` llama a `SonarSource/sonarqube-scan-action@v8.5.1` solo si `SONAR_TOKEN` y `SONAR_HOST_URL` tienen valor. Sin esos secretos el paso se omite; no se simula un análisis aprobado.

## Objetivos propuestos

Cobertura de lógica crítica igual o superior al 85 %, duplicidad de código nuevo igual o inferior al 3 %, cero vulnerabilidades críticas conocidas, cero errores bloqueantes conocidos y Quality Gate aprobado.

## Pendiente

Ejecutar el análisis. Hasta entonces SonarQube no está aprobado y no hay duplicidad, bugs ni vulnerabilidades medidas por esa herramienta.

## Lectura de la cobertura local

El porcentaje de Vitest no es el Quality Gate. El informe LCOV mide los archivos que la configuración logra incluir. El paquete `shared` se prueba desde el frontend; su presencia en LCOV depende de `coverage.allowExternal`.
