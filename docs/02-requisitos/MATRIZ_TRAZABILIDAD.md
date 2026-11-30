# Matriz de trazabilidad

| Origen                  | Diseño                  | Implementación                                       | Prueba          | Evidencia                     |
| ----------------------- | ----------------------- | ---------------------------------------------------- | --------------- | ----------------------------- |
| Encargo de fase 01      | ADR-001                 | Monorepo y shell                                     | CP-001 a CP-007 | EV-001                        |
| RF-001, RF-019 y RF-020 | ADR-002                 | Pantallas de Auth y rutas                            | CP-008 a CP-011 | EV-002, local                 |
| RF-002 y la matriz RBAC | Migración de identidad  | Semilla y RLS, sin base real                         | CP-008 y CP-009 | Pendiente de PostgreSQL       |
| RF-004 a RF-030         | Migraciones por dominio | Esquema y contratos; pantallas de negocio pendientes | CP-012 y CP-013 | Pendiente de datos operativos |

Los indicadores IND-001 a IND-008 son candidatos técnicos. No reemplazan la matriz oficial.
