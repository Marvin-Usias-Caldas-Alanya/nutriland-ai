# Paquete técnico para la tesis

Índice de lo implementado al 2026-11-30. No sustituye la metodología oficial ni aporta resultados de la intervención.

| Tema                                                | Fuente                                                                          |
| --------------------------------------------------- | ------------------------------------------------------------------------------- |
| Problema y alcance                                  | `docs/01-contexto/CONTEXTO_NEGOCIO.md`, `ALCANCE_PROYECTO.md`                   |
| Arquitectura                                        | `docs/03-arquitectura/ARQUITECTURA_GENERAL.md`, `DIAGRAMAS.md`                  |
| Requisitos e historias                              | `docs/02-requisitos/`, `docs/05-historias-usuario/`                             |
| Datos, tablas y RLS                                 | `docs/04-base-datos/`                                                           |
| Inteligencia artificial, RAG textual y herramientas | `docs/03-arquitectura/ARQUITECTURA_IA.md`, `docs/11-api/HERRAMIENTAS_AGENTE.md` |
| Handoff                                             | `docs/03-arquitectura/HANDOFF_HUMANO.md`                                        |
| Pruebas y SonarQube                                 | `docs/06-pruebas/`                                                              |
| Instrumentación                                     | `docs/07-indicadores-tesis/`                                                    |
| Despliegue                                          | `docs/12-despliegue/`                                                           |
| Evidencias                                          | `docs/08-evidencias/REGISTRO_EVIDENCIAS.md`                                     |

## Hechos técnicos de esta versión

- Modelo: `gemini-3.5-flash-lite`, plan gratuito, solo desde la Edge Function.
- Recuperación: búsqueda textual. La columna vectorial existe y no tiene embeddings.
- Catálogo publicado: 237 productos. Un borrador fixture no es una venta de la empresa.
- Tablas públicas: 56, todas con RLS. Migraciones: 26.
- Quality Gate del pull request #1: OK en `7c5dcf1`. Fiabilidad, seguridad y mantenibilidad A. Cobertura nueva 81.9 %. Duplicidad nueva 0.0 %. 94 code smells abiertos.
- Vitest: líneas 92.53 %, ramas 71.26 %, 75 pruebas. No cubre el adaptador Deno ni PostgreSQL.
- El hosting público y la etiqueta `v1.0.0` no están publicados.
