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

## Cobertura posterior de esta fase

Líneas 92.33 % (1084/1174), sentencias 85.70 % (1151/1343), ramas 69.32 % (696/1004), funciones 89.95 % (394/438). La medición anterior era 31.61 % de líneas (367/1161). `shared/src/ai` líneas 90.48 %. `shared/src/catalog` líneas 91.25 %. Ningún archivo del LCOV quedó en 0 % de líneas. Las ramas no alcanzan el 85 %.

## Pendiente

No hay un resultado leído de SonarQube Cloud. No hay Quality Gate, duplicidad, vulnerabilidades ni hotspots medidos. Esos valores no se declaran como aprobados.
