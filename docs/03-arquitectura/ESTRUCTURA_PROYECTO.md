# Estructura del proyecto

## Confirmado

```text
.cursor/rules/          reglas persistentes
.github/workflows/      integración continua
frontend/               aplicación React
frontend/src/features/  módulos; hoy solo shell
frontend/tests/         Vitest y Testing Library
backend/supabase/       funciones, migraciones y pruebas SQL futuras
shared/                 contrato TypeScript
tests/e2e/              Playwright
tests/integration/      reservado
tests/performance/      reservado
tests/security/         reservado
tests/fixtures/         reservado
docs/                   documentación de ingeniería e investigación
scripts/                reservado para automatizaciones propias
```

Las carpetas reservadas contienen un README que explica su futuro uso. No contienen implementación vacía.

## Propuesta

Mantener esta raíz. No mover el frontend a `apps/` salvo que un segundo despliegue lo justifique en otro ADR.
