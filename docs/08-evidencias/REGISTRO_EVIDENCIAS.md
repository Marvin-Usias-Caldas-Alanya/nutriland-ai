# Registro de evidencias

| ID     | Evidencia                                                                  | Soporte                                                                                 | Estado                                                               |
| ------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| EV-001 | Inicialización local de la fase 01                                         | Comandos y resultados en `ESTADO_PROYECTO.md` y `docs/06-pruebas/RESULTADOS_PRUEBAS.md` | Registrada con la ejecución local del 2026-11-30                     |
| EV-002 | Esquema, autenticación sin sesión simulada y consulta pública de la tienda | Migraciones, pantallas y `docs/01-contexto/FUENTES_EMPRESARIALES.md`                    | Registrada al cerrar la fase 02 en local                             |
| EV-003 | Esquema aplicado, RLS y sesión de cliente de prueba                        | Conteos SQL, HTTP 200 del catálogo anónimo y Playwright del 2026-11-30                  | Evidencia técnica de desarrollo. No es un resultado de investigación |
| EV-004 | Análisis de SonarQube del pull request #1 sobre `0c41dc5`                  | API pública de SonarCloud y `docs/06-pruebas/CALIDAD_SONARQUBE.md`                      | Quality Gate ERROR antes de las correcciones del PROMPT 007.2        |
| EV-005 | Despliegue de `assistant` en `kcqnainnntrnmyoqvyna`                        | Salida de `scripts/deploy-assistant.mjs` el 2026-11-30                                  | Función desplegada dos veces. No hubo llamada nueva a Gemini         |
| EV-006 | Quality Gate del pull request #1 sobre `4b40ed6`                           | API pública de SonarCloud, análisis 2026-11-30T11:15:08Z                                | Aprobado. Cobertura nueva 81.9 %. Duplicidad nueva 0.0 %             |

No se adjuntan capturas de clientes, documentos firmados ni salidas que contengan secretos.
