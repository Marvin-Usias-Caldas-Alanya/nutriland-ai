# Paquete técnico para la tesis

Punto de entrada para redactar la tesis, el Anexo 7, el artículo y la sustentación. No sustituye la metodología oficial ni contiene resultados de la intervención.

La aplicación etiquetada y publicada es la etiqueta `v1.0.0`, commit `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`, en https://nutriland-ai.vercel.app/. El árbol Git de la etiqueta está en https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/tree/v1.0.0. Este archivo pertenece a un commit posterior de `develop`. No mueve la etiqueta ni cambia lo que Vercel publica. El índice de consulta es [INDICE_MAESTRO_TESIS.md](INDICE_MAESTRO_TESIS.md).

## Información general

Nutriland AI es el sistema híbrido construido para la investigación sobre inteligencia artificial y handoff humano en redes sociales y ventas de Nutriland Sport, Huancayo. La tienda de referencia es https://nutrilandsport.pe/. La aplicación no modifica esa tienda.

| Tema                      | Dónde leerlo                                              |
| ------------------------- | --------------------------------------------------------- |
| Problema y empresa        | [CONTEXTO_NEGOCIO.md](../01-contexto/CONTEXTO_NEGOCIO.md) |
| Objetivo y tesis          | [CONTEXTO_TESIS.md](../01-contexto/CONTEXTO_TESIS.md)     |
| Alcance y restricciones   | [ALCANCE_PROYECTO.md](../01-contexto/ALCANCE_PROYECTO.md) |
| Actores, roles y permisos | [MATRIZ_PERMISOS.md](../02-requisitos/MATRIZ_PERMISOS.md) |
| Glosario                  | [GLOSARIO.md](../01-contexto/GLOSARIO.md)                 |

## Ingeniería de requisitos

Los identificadores `RF-`, `RNF-`, `HU-` y `CP-` viven en `docs/02-requisitos/` y `docs/05-historias-usuario/`. El estado de cada pieza se lee en su archivo: lo marcado como confirmado está implementado en v1.0.0; lo marcado como propuesta, pendiente o candidato no se declara implementado.

| Tema                      | Ruta                                                                          |
| ------------------------- | ----------------------------------------------------------------------------- |
| Requisitos funcionales    | [REQUISITOS_FUNCIONALES.md](../02-requisitos/REQUISITOS_FUNCIONALES.md)       |
| Requisitos no funcionales | [REQUISITOS_NO_FUNCIONALES.md](../02-requisitos/REQUISITOS_NO_FUNCIONALES.md) |
| Reglas de negocio         | [REGLAS_NEGOCIO.md](../02-requisitos/REGLAS_NEGOCIO.md)                       |
| Trazabilidad              | [MATRIZ_TRAZABILIDAD.md](../02-requisitos/MATRIZ_TRAZABILIDAD.md)             |
| Historias                 | [HISTORIAS_USUARIO.md](../05-historias-usuario/HISTORIAS_USUARIO.md)          |
| Criterios de aceptación   | [CRITERIOS_ACEPTACION.md](../05-historias-usuario/CRITERIOS_ACEPTACION.md)    |
| Casos de prueba           | [CASOS_PRUEBA.md](../06-pruebas/CASOS_PRUEBA.md)                              |

## Arquitectura

El flujo es interfaz, servicio del frontend, Supabase Auth o RLS o la Edge Function `assistant`, y PostgreSQL. No hay Express.

| Tema                        | Ruta                                                                                                                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| General, frontend y backend | [ARQUITECTURA_GENERAL.md](../03-arquitectura/ARQUITECTURA_GENERAL.md), [ARQUITECTURA_FRONTEND.md](../03-arquitectura/ARQUITECTURA_FRONTEND.md), [ARQUITECTURA_BACKEND.md](../03-arquitectura/ARQUITECTURA_BACKEND.md) |
| Carpetas                    | [ESTRUCTURA_PROYECTO.md](../03-arquitectura/ESTRUCTURA_PROYECTO.md)                                                                                                                                                   |
| Diagramas editables         | [DIAGRAMAS.md](../03-arquitectura/DIAGRAMAS.md)                                                                                                                                                                       |
| Decisiones                  | [ADR-001](../10-decisiones/ADR-001-ARQUITECTURA.md), [ADR-002](../10-decisiones/ADR-002-DATOS-Y-AUTENTICACION.md)                                                                                                     |
| Despliegue                  | [GUIA_DESPLIEGUE.md](../12-despliegue/GUIA_DESPLIEGUE.md), [CICD.md](../12-despliegue/CICD.md)                                                                                                                        |

`DIAGRAMAS.md` contiene, en Mermaid, contenedores, identidad, catálogo, ventas, despliegue y la máquina de estados principal. Las transiciones completas están en `private.conversation_transition_allowed`, migración `backend/supabase/migrations/20261130120700_conversations.sql`. No hay diagramas separados de casos de uso, RAG o pipeline fuera de esos archivos y de `docs/12-despliegue/CICD.md`.

## Rutas implementadas

Definidas en `frontend/src/routes/AppRouter.tsx`.

| Actor         | Rutas                                                                                                                                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Público       | `/`, `/catalogo`, `/catalogo/:slug`, `/iniciar-sesion`, `/registro`, `/recuperar-contrasena`, `/actualizar-contrasena`                                                                                                                                                  |
| Cliente       | `/cliente`, `/carrito`, `/cliente/pedidos`, `/cliente/asistente`, `/cuenta`                                                                                                                                                                                             |
| Empleado      | `/equipo`, `/equipo/pedidos`, `/equipo/inventario`, `/equipo/bandeja`, `/cuenta`                                                                                                                                                                                        |
| Administrador | `/admin`, `/admin/productos`, `/admin/inventario`, `/admin/pedidos`, `/admin/ventas`, `/admin/promociones`, `/admin/clientes`, `/admin/conocimiento`, `/admin/contenido`, `/admin/calendario`, `/admin/consulta`, `/admin/supervision`, `/admin/diagnostico`, `/cuenta` |

La venta de mostrador del empleado está en `/equipo`, no en una ruta propia. El copiloto privado está en la bandeja, no en otra ruta. No hay publicación automática en una red social.

## Base de datos

Proyecto `kcqnainnntrnmyoqvyna`. En el cierre de v1.0.0: 56 tablas públicas, las 56 con RLS y 27 migraciones. El 2026-12-03 se aplicó la migración 28, `20261203180000`, y se redesplegó `assistant` como versión 16 desde el commit funcional `4073e99`. Vercel sigue en v1.0.0. El inventario nominal de la fase 03 era 55 tablas; este cierre no repitió la lista nombre por nombre. Modelo y diccionario: [MODELO_DATOS.md](../04-base-datos/MODELO_DATOS.md), [DICCIONARIO_DATOS.md](../04-base-datos/DICCIONARIO_DATOS.md), [POLITICAS_RLS.md](../04-base-datos/POLITICAS_RLS.md). Las migraciones están en `backend/supabase/migrations/`.

Datos empresariales confirmados, sin tratar la existencia desconocida como cero y sin interpretar S/ 0.00 como una afirmación sobre las ventas reales de la tienda: 237 productos publicados, 238 registrados, 11 categorías, 34 marcas, 237 variantes con existencia desconocida, 0 unidades empresariales conocidas, S/ 0.00 registrados en ventas y pagos del sistema, 1 venta de prueba y 4 unidades de prueba excluidas. El administrador puede incluirlas con el filtro correspondiente.

## Inteligencia artificial

La lógica única está en `shared/src/ai`: `orchestrator.ts`, `policy.ts`, `runtime.ts`, `http.ts` y `tools.ts`. `scripts/deploy-assistant.mjs` copia esos módulos dentro de la función porque el despliegue sin Docker no sigue importaciones externas, y luego restaura los adaptadores. La función desplegada se llama `assistant`. El adaptador Deno no tiene LCOV propio.

| Hecho              | Detalle                                                                                                                                                                                                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proveedor y modelo | Gemini, `gemini-3.5-flash-lite`, plan gratuito, no ilimitado                                                                                                                                                                                                                                                                              |
| Asistentes         | `commercial`, `marketing`, `seller_copilot`, `administrative`                                                                                                                                                                                                                                                                             |
| Herramientas       | `search_products`, `get_product_details`, `check_stock`, `get_current_price`, `compare_products`, `get_promotions`, `calculate_cart_total`, `add_to_cart`, `get_order_status`, `search_knowledge_base`, `request_human_handoff`, `request_stock_confirmation`, `commercial_snapshot`, `summarize_conversation`, `generate_social_content` |
| Memoria            | Mensajes persistidos de la conversación y contexto reciente enviado al modelo                                                                                                                                                                                                                                                             |
| Recuperación       | Texto de PostgreSQL. La columna vectorial no tiene embeddings                                                                                                                                                                                                                                                                             |
| Privacidad         | Minimización antes del modelo. El copiloto no se publica al cliente                                                                                                                                                                                                                                                                       |
| Confirmación       | Las herramientas que cambian estado exigen la operación prevista; el carrito se confirma una sola vez                                                                                                                                                                                                                                     |
| Límite             | Cuota horaria en PostgreSQL, solo ejecutable por `service_role`                                                                                                                                                                                                                                                                           |
| Aprendizaje        | No hay entrenamiento automático con las conversaciones                                                                                                                                                                                                                                                                                    |

La documentación larga está en [ARQUITECTURA_IA.md](../03-arquitectura/ARQUITECTURA_IA.md) y [HERRAMIENTAS_AGENTE.md](../11-api/HERRAMIENTAS_AGENTE.md). En la prueba pública, la respuesta de creatina de 300 g no explicitó la existencia desconocida. La ficha del producto sí dice «Existencia no registrada».

## Handoff humano

Es la frontera que impide que el modelo cierre solo un caso que exige una persona. No hay un porcentaje de mejora comercial medido.

| Categoría   | Condición                                                 | Dónde                                                                                            |
| ----------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `requested` | El cliente lo pide                                        | Frase o botón. Comprobado en Playwright sin Gemini y en una prueba pública de procedencia `test` |
| `mandatory` | Mayorista, descuento especial, devolución, reclamo o pago | Regla anterior al modelo                                                                         |
| `adaptive`  | Dos fallos de herramienta o rondas agotadas               | Orquestador                                                                                      |

Estados: `AI_ACTIVE`, `HANDOFF_REQUESTED`, `QUEUED`, `ASSIGNED`, `HUMAN_ACTIVE`, `RESOLVED`, `AI_RESUMED` y `CLOSED`. Durante `HUMAN_ACTIVE` no sale una respuesta autónoma al cliente. `claim_conversation` impide dos asignaciones activas. La resolución y la devolución a la IA están en las transiciones SQL. Realtime se comprobó en la fase 06 con el token de sesión; la prueba posterior comprobó el refresco y no repitió el websocket. Fuente: [HANDOFF_HUMANO.md](../03-arquitectura/HANDOFF_HUMANO.md) y [POLITICAS_HANDOFF.md](../13-base-conocimiento/POLITICAS_HANDOFF.md).

## Calidad

| Medición                      | Resultado                                                                                                                                                                                                | Alcance                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Vitest del árbol etiquetado   | 13 archivos, 77 pruebas. Líneas 92.70 % (1424/1536), sentencias 86.88 % (1531/1762), ramas 71.95 % (1021/1419), funciones 90.80 % (464/511)                                                              | Local. El árbol de `bd2d474` y `0bf604d` es el mismo. No cubre Deno ni PostgreSQL      |
| Playwright local              | 8 aprobadas                                                                                                                                                                                              | Con credenciales de `.env.test.local`                                                  |
| Playwright en CI de `0bf604d` | 5 aprobadas y 3 omitidas                                                                                                                                                                                 | Sin esas credenciales                                                                  |
| SonarQube de `0bf604d`        | Quality Gate OK. Cobertura global 83.2 %, nueva 83.3 %. Duplicidad 0.0 %. A, A y A. Bugs 0. Vulnerabilidades 0. 116 smells globales y 19 nuevos. Hotspots 0, revisados 100 %. Deuda 602 min. 6170 líneas | No es la cobertura de Vitest ni el 100 % del pull request #2                           |
| Actions                       | [ejecución 46499999390](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/46499999390)                                                                                             | Instalación, formato, tipos, ESLint, cobertura, LCOV, compilación y SonarQube en éxito |

La historia de los quality gates anteriores está en [CALIDAD_SONARQUBE.md](../06-pruebas/CALIDAD_SONARQUBE.md). SonarQube no sustituye una auditoría de seguridad.

## Investigación

Los eventos, las procedencias `test`, `demonstration` y `observation`, y los candidatos IND-001 a IND-008 están en [INSTRUMENTACION.md](../07-indicadores-tesis/INSTRUMENTACION.md) y [INDICADORES.md](../07-indicadores-tesis/INDICADORES.md). La matriz oficial no está en el repositorio. No hay pretest, postest, muestra ni significancia. El material para redactar el Anexo 7, sin presentarlo como intervención hecha, está en [INTERVENCION_METODOLOGICA.md](../07-indicadores-tesis/INTERVENCION_METODOLOGICA.md).

Para el artículo se puede usar la arquitectura, la implementación y la evaluación técnica. Las pruebas, SonarQube y el despliegue no demuestran mejora de ventas, atención o redes. No hay hipótesis confirmada en este paquete.

## Manuales y transferencia

| Manual                            | Ruta                                                                                                                                                                              |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instalación                       | [README.md](../../README.md)                                                                                                                                                      |
| Técnico                           | [MANUAL_TECNICO.md](../09-manuales/MANUAL_TECNICO.md)                                                                                                                             |
| Administrador, empleado y cliente | [MANUAL_ADMINISTRADOR.md](../09-manuales/MANUAL_ADMINISTRADOR.md), [MANUAL_EMPLEADO.md](../09-manuales/MANUAL_EMPLEADO.md), [MANUAL_CLIENTE.md](../09-manuales/MANUAL_CLIENTE.md) |
| Despliegue y recuperación         | [GUIA_DESPLIEGUE.md](../12-despliegue/GUIA_DESPLIEGUE.md), [RECUPERACION.md](../09-manuales/RECUPERACION.md)                                                                      |
| Transferencia                     | [TRANSFERENCIA_ADMINISTRATIVA.md](../09-manuales/TRANSFERENCIA_ADMINISTRATIVA.md)                                                                                                 |

No existe un manual de mantenimiento separado. El administrador actual es la cuenta institucional del investigador. Incorporar después a Nutriland Sport exige un registro propio, `private.grant_administrator`, contraseña propia y, solo tras comprobar el acceso, revocar el rol anterior. Productos, inventario, pedidos, ventas, conversaciones, usuarios, historial y auditoría permanecen. Esa transferencia no se hizo. Tampoco transfiere GitHub, Supabase, Vercel ni la clave de Gemini.

Antes de un uso comercial real quedan pendientes las existencias, la publicación manual de redes, las cuotas gratuitas, la protección de contraseñas filtradas y la observación de la operación real.

## Limitaciones

RAG textual sin embeddings. Publicación en redes manual. Existencias reales sin registrar. Gemini solo para cuentas controladas y con cuota. Plan gratuito sin contraseñas filtradas, sin Vercel Pro, sin Supabase Pro y sin SonarQube de pago. Adaptador Deno sin cobertura propia. Ramas de Vitest en 71.95 %, bajo el 85 % interno. 116 code smells globales. Pruebas de producción controladas. Eventos `test` distintos de una observación. Sin resultados estadísticos. La respuesta generativa no siempre dice que la existencia es desconocida. La verificación integral del negocio real sigue pendiente.

## Evidencias

[REGISTRO_EVIDENCIAS.md](../08-evidencias/REGISTRO_EVIDENCIAS.md), EV-001 a EV-031. EV-029 son 28 capturas públicas. Las capturas autenticadas del propietario no están en el repositorio.

## Organización posterior a la etiqueta

Estos documentos viven en `develop` y no cambian `v1.0.0`:

- Desarrollo: [MATRIZ_DESARROLLO_USO_IA.md](MATRIZ_DESARROLLO_USO_IA.md) y [../15-proceso-desarrollo/MATRIZ_USO_IA.md](../15-proceso-desarrollo/MATRIZ_USO_IA.md).
- Interfaces: [../14-diseno-ux-ui/MATRIZ_MOCKUPS.md](../14-diseno-ux-ui/MATRIZ_MOCKUPS.md).
- Calidad: [../06-pruebas/MATRIZ_EVOLUCION_CALIDAD.md](../06-pruebas/MATRIZ_EVOLUCION_CALIDAD.md).
- Literatura: [revision-literatura/INVENTARIO_40_ARTICULOS.md](revision-literatura/INVENTARIO_40_ARTICULOS.md). Está pendiente de fuente: 0 de 40 artículos.
