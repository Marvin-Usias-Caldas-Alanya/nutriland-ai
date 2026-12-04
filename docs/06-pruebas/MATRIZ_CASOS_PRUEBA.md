# Matriz de casos de prueba

Los casos con identificador están en [CASOS_PRUEBA.md](CASOS_PRUEBA.md). CP-001 a CP-021 conservan su registro. CP-022 se añadió el 2026-12-04 para el preflight del navegador.

| Código          | Estado documentado                 | Tipo                     | Archivo                            |
| --------------- | ---------------------------------- | ------------------------ | ---------------------------------- |
| CP-001 a CP-013 | Escrito                            | Unidad o componente      | `frontend/tests/`                  |
| CP-014 a CP-021 | Ejecutado el 2026-11-30            | Unidad, componente o E2E | `frontend/tests/` y `tests/e2e/`   |
| CP-018          | Ejecutado en local y omitido en CI | E2E con credenciales     | `tests/e2e/home.spec.ts`           |
| CP-022          | Ejecutado en local el 2026-12-04   | Unidad y componente      | `http.test.ts`, `screens.test.tsx` |

El conjunto del árbol `v1.0.0` tiene 13 archivos de unidad o componente y 77 pruebas aprobadas. Los archivos son `roles`, `public-env`, `theme`, `access`, `auth-service`, `agent`, `commerce`, `forms`, `http`, `runtime`, `screens`, `home-page` y `login-form`, más `frontend/tests/setup.ts`. Las E2E son `tests/e2e/home.spec.ts` y `tests/e2e/handoff.spec.ts`: 8 aprobadas en local y, en la ejecución [46499999390](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/46499999390), 5 aprobadas y 3 omitidas.

No hay una fila por cada una de las 77 pruebas con un resultado individual archivado. Declararlas una a una como observadas sería inventar el detalle. El CSV [MATRIZ_CASOS_PRUEBA.csv](MATRIZ_CASOS_PRUEBA.csv) repite solo los 21 casos identificados y el resultado de conjunto.
