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

Líneas 92.53 % (1363/1473), sentencias 86.65 % (1461/1686), ramas 71.26 % (950/1333), funciones 90.59 % (443/489). 13 archivos y 75 pruebas. La medición intermedia, antes de extraer la solicitud HTTP, era líneas 92.21 % (1279/1387).

## Análisis del pull request #1 sobre `4b40ed6`

Leído el 2026-11-30 en la API pública. Fecha del análisis: 2026-11-30T11:15:08Z.

| Medida                          | Resultado |
| ------------------------------- | --------- |
| Quality Gate                    | OK        |
| Fiabilidad nueva                | A         |
| Seguridad nueva                 | A         |
| Mantenibilidad nueva            | A         |
| Bugs nuevos                     | 0         |
| Vulnerabilidades nuevas         | 0         |
| Code smells abiertos            | 94        |
| Cobertura nueva                 | 81.9 %    |
| Duplicidad nueva                | 0.0 %     |
| Cobertura global del análisis   | 82.9 %    |
| Duplicidad global del análisis  | 0.0 %     |
| Hotspots de seguridad revisados | 100 %     |
| Deuda técnica                   | 492 min   |

Los cuatro bugs de fiabilidad quedaron cerrados como corregidos. Los 94 smells no bajan la mantenibilidad de A ni impiden el Quality Gate. La cobertura nueva de SonarQube sigue siendo distinta del porcentaje global de Vitest.

## Análisis de `main` sobre `02baacd`

Leído en la API pública. Fecha del análisis: 2026-11-30T19:14:37Z. Versión de proyecto informada: 0.1.0. El periodo de código nuevo empieza en `93f240b`.

| Medida                          | Resultado |
| ------------------------------- | --------- |
| Quality Gate                    | OK        |
| Fiabilidad nueva                | A         |
| Seguridad nueva                 | A         |
| Mantenibilidad nueva            | A         |
| Bugs nuevos                     | 0         |
| Vulnerabilidades nuevas         | 0         |
| Code smells nuevos              | 19        |
| Cobertura nueva                 | 83.4 %    |
| Duplicidad nueva                | 0.0 %     |
| Hotspots de seguridad revisados | 100 %     |

Estas cifras pertenecen a `02baacd`. No describen el pull request anterior, cuya cobertura nueva fue 82.4 %, ni una corrección posterior que todavía no tiene análisis.

## Cobertura local de la corrección de textos

Líneas 92.70 % (1424/1536), sentencias 86.88 % (1531/1762), ramas 71.95 % (1021/1419), funciones 90.80 % (464/511). 13 archivos y 77 pruebas. Playwright: 8 pruebas, 12.3 s. Esta medición es local y anterior al análisis de SonarQube de ese cambio.

## Análisis de `main` sobre `0bf604d`

Leído en la API pública. Fecha del análisis: 2026-11-30T19:53:30Z. Es el análisis del commit etiquetado `v1.0.0`. La cobertura nueva del pull request #2 fue 100 % y no se reutiliza aquí.

| Medida                      | Global  | Código nuevo |
| --------------------------- | ------- | ------------ |
| Quality Gate                | OK      | OK           |
| Fiabilidad                  | A       | A            |
| Seguridad                   | A       | A            |
| Mantenibilidad              | A       | A            |
| Bugs                        | 0       | 0            |
| Vulnerabilidades            | 0       | 0            |
| Code smells                 | 116     | 19           |
| Cobertura                   | 83.2 %  | 83.3 %       |
| Duplicidad                  | 0.0 %   | 0.0 %        |
| Security hotspots           | 0       | —            |
| Hotspots revisados          | 100 %   | 100 %        |
| Deuda técnica               | 602 min | —            |
| Líneas de código analizadas | 6170    | —            |

## Pendiente

La cobertura de ramas local es 71.95 % y no alcanza el objetivo interno de 85 %. No es una condición del Quality Gate. Deno no está instalado, así que no hay LCOV propio de la función alojada. Un trabajo verde de Actions no sustituye esta lectura del Quality Gate. SonarQube no sustituye una auditoría integral de seguridad.

## Preparación de 1.0.1

`sonar.projectVersion` quedó en `1.0.1`. El párrafo siguiente registra el análisis posterior. Los gráficos de `0bf604d` no se reescriben. Los 116 code smells de ese análisis se conservan.

## Análisis de `main` sobre `825b56c`

Leído en la API pública. Fecha del análisis: 2026-12-03T23:27:53Z. Revisión `825b56c2c1883320740abafaa6ab937d657f0e69`. Versión de proyecto `1.0.1`. El periodo de código nuevo parte de la versión anterior `0.1.0`, el 2026-11-30T19:53:30Z. La cobertura nueva de 95.6 % no sustituye la cobertura global.

| Medida                      | Global  | Código nuevo |
| --------------------------- | ------- | ------------ |
| Quality Gate                | OK      | OK           |
| Fiabilidad                  | A       | A            |
| Seguridad                   | A       | A            |
| Mantenibilidad              | A       | A            |
| Bugs                        | 0       | 0            |
| Vulnerabilidades            | 0       | 0            |
| Code smells                 | 117     | —            |
| Cobertura                   | 83.8 %  | 95.6 %       |
| Duplicidad                  | 0.0 %   | 0.0 %        |
| Security hotspots           | 0       | —            |
| Hotspots revisados          | —       | 100 %        |
| Deuda técnica               | 607 min | —            |
| Líneas de código analizadas | 6210    | —            |

La API no devolvió el conteo de code smells nuevos ni la deuda nueva. No se inventan. No se corrigieron smells para forzar el resultado.

## Análisis de main sobre v1.0.2

Leído el 2026-12-13 en la API pública de SonarCloud, después de la fusión del Pull Request #4. El commit es `3ad7c18`.

| Medida            | Resultado |
| ----------------- | --------- |
| Quality Gate      | OK        |
| Cobertura global  | 83.6 %    |
| Cobertura nueva   | 83.4 %    |
| Duplicidad nueva  | 0.0 %     |
| Líneas analizadas | 6736      |

La cobertura nueva no sustituye a la global. El periodo de la cobertura nueva sigue anclado a la versión anterior registrada por SonarCloud.
