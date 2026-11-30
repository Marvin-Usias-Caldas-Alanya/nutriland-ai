# Paquete técnico para la tesis

Índice de lo implementado al 2026-11-30. No sustituye la metodología oficial ni aporta resultados de la intervención. La aplicación pública es https://nutriland-ai.vercel.app/. El commit desplegado es `02baacd28566e07d3e88db52fd8e1653efbc596f`. La etiqueta `v1.0.0` no existe todavía.

| Tema                                         | Fuente                                                                                                |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Descripción, problema y alcance              | `docs/01-contexto/CONTEXTO_NEGOCIO.md`, `CONTEXTO_TESIS.md`, `ALCANCE_PROYECTO.md`                    |
| Objetivo tecnológico                         | `docs/01-contexto/CONTEXTO_TESIS.md` y este índice                                                    |
| Arquitectura y stack                         | `docs/03-arquitectura/ARQUITECTURA_GENERAL.md`, `ARQUITECTURA_FRONTEND.md`, `ARQUITECTURA_BACKEND.md` |
| Diagramas                                    | `docs/03-arquitectura/DIAGRAMAS.md`                                                                   |
| Requisitos e historias                       | `docs/02-requisitos/`, `docs/05-historias-usuario/`                                                   |
| Roles y permisos                             | `docs/02-requisitos/MATRIZ_PERMISOS.md`, `docs/04-base-datos/POLITICAS_RLS.md`                        |
| Modelo y diccionario de datos                | `docs/04-base-datos/MODELO_DATOS.md`, `DICCIONARIO_DATOS.md`                                          |
| Inteligencia artificial y modelo             | `docs/03-arquitectura/ARQUITECTURA_IA.md`                                                             |
| Tool Calling                                 | `docs/11-api/HERRAMIENTAS_AGENTE.md`                                                                  |
| RAG textual                                  | `docs/03-arquitectura/ARQUITECTURA_IA.md`. No hay embeddings                                          |
| Handoff obligatorio, solicitado y adaptativo | `docs/03-arquitectura/HANDOFF_HUMANO.md`, `docs/13-base-conocimiento/POLITICAS_HANDOFF.md`            |
| Máquina de estados                           | `docs/03-arquitectura/HANDOFF_HUMANO.md`                                                              |
| Copiloto y marketing                         | `docs/09-manuales/MANUAL_EMPLEADO.md`, `MANUAL_ADMINISTRADOR.md`                                      |
| Instrumentación                              | `docs/07-indicadores-tesis/`                                                                          |
| Pruebas y evolución de SonarQube             | `docs/06-pruebas/`                                                                                    |
| Despliegue y manuales                        | `docs/12-despliegue/`, `docs/09-manuales/`                                                            |
| Evidencias y limitaciones                    | `docs/08-evidencias/REGISTRO_EVIDENCIAS.md`                                                           |

## Hechos técnicos de la versión desplegada

- Modelo: `gemini-3.5-flash-lite`, plan gratuito, solo desde la Edge Function y solo para cuentas controladas.
- Recuperación: búsqueda textual. La columna vectorial existe y no tiene embeddings.
- Catálogo publicado: 237 productos. Hay 238 registrados, incluido un borrador fixture. Las 237 variantes publicadas siguen con existencia desconocida. Eso no equivale a stock cero.
- Ventas empresariales registradas: S/ 0.00. La venta y las unidades de prueba quedan fuera del resumen salvo el filtro autorizado.
- Tablas públicas: 56, todas con RLS. Migraciones aplicadas: 27.
- Un administrador activo: la cuenta institucional confirmada. El mecanismo `last_administrator` sigue impidiendo retirar al último.
- Quality Gate de `main` sobre `02baacd`: OK el 2026-11-30T19:14:37Z. Fiabilidad, seguridad y mantenibilidad nuevas en A. Cobertura nueva 83.4 %. Duplicidad nueva 0.0 %. Bugs y vulnerabilidades nuevos: 0. Code smells nuevos: 19. Hotspots revisados: 100 %.
- GitHub Actions de ese push: éxito en https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/46492892054.
- La medición local anterior al despliegue, commit `ae757a4`, no se reutiliza como métrica de `02baacd`. La corrección de textos posterior tiene su propia medición local en `ESTADO_PROYECTO.md` y todavía no está publicada.
- Vitest de la corrección local: líneas 92.70 % (1424/1536), ramas 71.95 % (1021/1419), 77 pruebas. No cubre el adaptador Deno ni PostgreSQL.

## Limitaciones que la tesis debe conservar

- RAG textual, sin embeddings.
- Publicación en redes manual.
- Existencias reales pendientes de registro.
- Gemini restringido a cuentas controladas.
- Plan gratuito: sin protección de contraseñas filtradas y sin análisis SonarQube de `develop`.
- Cobertura del adaptador Deno inexistente. Cobertura de ramas inferior al 85 % interno.
- Incidencias de mantenibilidad abiertas. SonarQube no sustituye una auditoría de seguridad.
- La demostración académica no es un sistema comercial completamente validado.
- No hay pretest, postest, tamaño de muestra ni resultado estadístico en este paquete.
