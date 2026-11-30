# Calidad y SonarQube

## Confirmado

Proyecto SonarQube Cloud: `nutriland-ai`.

- `sonar.projectKey=Marvin-Usias-Caldas-Alanya_nutriland-ai`
- `sonar.organization=marvin-usias-caldas-alanya`
- Servidor previsto: `https://sonarcloud.io`
- Fuentes: `frontend/src`, `shared/src`, `backend/supabase/functions`
- Pruebas: `frontend/tests` y `tests`
- LCOV: `frontend/coverage/lcov.info`, con rutas normalizadas a `frontend/src` y `shared/src`
- Exclusiones: dependencias, `dist`, cobertura, declaraciones, reportes, cachés de Playwright y `database.generated.ts`

Los scripts de verificación en `scripts/` quedan fuera del análisis. Son corridas operativas, no código de producto. No hay una suite Deno con LCOV. Las Edge Functions se analizan como fuente y su cobertura no está medida.

`SONAR_TOKEN` y `SONAR_HOST_URL` están creados en GitHub. No se copian al repositorio.

La documentación oficial de planes, consultada el 2026-11-30, limita el plan gratuito al análisis de `main` y a los pull requests cuyo destino es `main`. El análisis de `develop` como rama pertenece a un plan de pago. El workflow solo ejecuta el escáner en `main` o en un pull request hacia `main`. Si el análisis automático de SonarQube Cloud sigue activo, debe desactivarse en el proyecto porque no importa cobertura y puede chocar con el análisis de CI.

## Línea base local anterior

Líneas 29.01 % (325/1120), sentencias 27.44 %, ramas 24.44 %, funciones 18.28 %.

## Cobertura local posterior al PROMPT 007.1

Líneas 92.33 % (1084/1174), sentencias 85.70 % (1151/1343), ramas 69.32 % (696/1004), funciones 89.95 % (394/438). La medición anterior era 31.61 % de líneas (367/1161). `shared/src/ai` líneas 90.48 %. `shared/src/catalog` líneas 91.25 %. Ningún archivo del LCOV quedó en 0 % de líneas. Las ramas no alcanzan el 85 %.

## Análisis del pull request #1 sobre `0c41dc5`

Leído el 2026-11-30 en la API pública de SonarCloud. Es posterior al PROMPT 007.1 y anterior a las correcciones del PROMPT 007.2.

| Medida                          | Resultado |
| ------------------------------- | --------- |
| Quality Gate                    | ERROR     |
| Fiabilidad nueva                | D         |
| Seguridad nueva                 | A         |
| Mantenibilidad nueva            | A         |
| Bugs nuevos                     | 4         |
| Vulnerabilidades nuevas         | 0         |
| Code smells nuevos              | 110       |
| Cobertura nueva                 | 72.0 %    |
| Duplicidad nueva                | 13.1 %    |
| Hotspots de seguridad revisados | 100 %     |

La cobertura nueva de SonarQube no es el porcentaje global de Vitest. En ese análisis había 1303 líneas nuevas por cubrir y 321 sin cubrir, más 813 condiciones y 271 sin cubrir.

## Línea base histórica del commit `12b19ec`

Quality Gate FAILED. 106 incidencias nuevas. Fiabilidad D. Cobertura nueva 18.2 %. Duplicidad nueva 13.86 %. Hotspots 0. Incidencias aceptadas 0.

## Cobertura local del PROMPT 007.2

Líneas 92.21 % (1279/1387), sentencias 86.18 % (1366/1585), ramas 69.96 % (869/1242), funciones 90.31 % (429/475). 12 archivos y 69 pruebas. El Quality Gate del commit que publica estas correcciones todavía no está leído.

## Pendiente

El resultado del análisis posterior a estas correcciones se registrará cuando GitHub Actions termine el escáner del pull request #1. Un trabajo verde de Actions no equivale a Quality Gate aprobado.
