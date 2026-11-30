# Estrategia de pruebas

## Confirmado

| Nivel                | Herramienta                          | Ubicación                | Estado             |
| -------------------- | ------------------------------------ | ------------------------ | ------------------ |
| Unidad y componentes | Vitest 5 y Testing Library           | `frontend/tests`         | Ejecutado en local |
| Cobertura            | `@vitest/coverage-v8`, reporter LCOV | `frontend/coverage`      | Ejecutado en local |
| Extremo a extremo    | Playwright 1.65                      | `tests/e2e`              | Preparado          |
| Integración          | Por definir según Supabase           | `tests/integration`      | Reservado          |
| API                  | Pruebas de Edge Functions            | `tests/integration`      | Reservado          |
| RLS                  | pgTAP o script SQL del entorno local | `backend/supabase/tests` | Reservado          |
| Rendimiento          | Sin herramienta fijada               | `tests/performance`      | Reservado          |
| Seguridad            | Sin escáner ejecutado                | `tests/security`         | Reservado          |

## Propuesta

Cada módulo cerrado incluye pruebas de autorización del rol que no debe acceder. La cobertura se interpreta por herramienta y por archivos incluidos en el informe, no como un único porcentaje del sistema.

## Regla

No se modifica una prueba para ocultar un fallo ni se excluye un módulo real con el fin de mejorar un indicador.
