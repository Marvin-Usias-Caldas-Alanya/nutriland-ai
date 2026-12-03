# Requisitos no funcionales

La columna «Preparado en fase 01» conserva el texto de esa fase. En v1.0.0, RLS, Actions, SonarQube y Vercel ya se ejecutaron. El detalle está en [MATRIZ_TRAZABILIDAD_INTEGRAL.md](MATRIZ_TRAZABILIDAD_INTEGRAL.md). El estado de origen sigue siendo propuesta de la fase 02, salvo la infraestructura que la fase 01 ya preparaba.

| ID      | Requisito propuesto                                    | Preparado en fase 01                                    |
| ------- | ------------------------------------------------------ | ------------------------------------------------------- |
| RNF-001 | Separar presentación y operaciones sensibles           | Sí, por directorios y responsabilidad                   |
| RNF-002 | TypeScript estricto y código mantenible                | Sí                                                      |
| RNF-003 | Validar en servidor y aplicar RLS                      | Estructura lista; políticas pendientes                  |
| RNF-004 | No exponer secretos al navegador                       | Convención y ejemplo de entorno listos                  |
| RNF-005 | Interfaz responsive, accesible y con tema claro/oscuro | Base visual de la pantalla inicial                      |
| RNF-006 | Pruebas automatizadas y cobertura medible              | Vitest, LCOV y Playwright preparados                    |
| RNF-007 | Integración continua                                   | Flujo de GitHub Actions escrito, no ejecutado en GitHub |
| RNF-008 | Análisis SonarQube con Quality Gate                    | Configuración lista; análisis no ejecutado              |
| RNF-009 | Despliegue del frontend en Vercel y datos en Supabase  | Configuración de Vercel lista; sin despliegue           |
| RNF-010 | Trazabilidad entre requisitos, pruebas e investigación | Identificadores y matrices iniciados                    |

## Metas técnicas propuestas, no resultados

- Cobertura igual o superior al 85 % en lógica crítica.
- Duplicidad de código nuevo igual o inferior al 3 %.
- Cero vulnerabilidades críticas conocidas y cero errores bloqueantes conocidos en un análisis real.
- Quality Gate aprobado por SonarQube.
