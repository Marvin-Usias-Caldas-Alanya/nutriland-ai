# Matriz de desarrollo y uso de IA

Reconstrucción retrospectiva del 2026-11-30 a partir de commits, `ESTADO_PROYECTO.md` y evidencias, ampliada el 2026-12-03 con DES-032, DES-033 y DES-034. No es una bitácora automática. No asigna porcentajes de autoría. El mismo contenido está en [MATRIZ_DESARROLLO_USO_IA.csv](MATRIZ_DESARROLLO_USO_IA.csv).

## DES-001 — Preparación del entorno

- **Actividad:** Inicializar el monorepo
- **Objetivo:** Tener un repositorio verificable
- **Entrada requerida:** Node.js 22.12 o superior
- **Procedimiento realizado:** Se creó el monorepo npm con frontend, shared y Supabase
- **Participación de ChatGPT:** El investigador usó prompts de planificación. Git no registra el texto de ChatGPT
- **Participación de Cursor:** Cursor asistió la edición en el repositorio
- **Participación del investigador:** El investigador definió el directorio y autorizó el repositorio
- **Tecnología utilizada:** npm, Git, GitHub
- **Inteligencia artificial del producto:** No
- **Decisión humana:** Conservar Supabase y no agregar Express
- **Resultado técnico:** Repositorio inicial publicado
- **Entregable:** 93f240b
- **Archivos relacionados:** README.md, AGENTS.md
- **Commit verificable:** 93f240b
- **Evidencia:** EV-001
- **Criterio de aceptación:** El repositorio compila su estructura base
- **Estado:** Hecho el 2026-11-30
- **Limitaciones:** Reconstrucción retrospectiva. No hay bitácora automática de horas

## DES-002 — Definición del problema

- **Actividad:** Registrar el problema de la tienda
- **Objetivo:** Separar el problema empresarial de los resultados académicos
- **Entrada requerida:** Contexto de Nutriland Sport
- **Procedimiento realizado:** Se documentó el contexto sin inventar indicadores
- **Participación de ChatGPT:** Apoyo de redacción mediante prompts
- **Participación de Cursor:** Edición documental asistida
- **Participación del investigador:** El investigador fijó el problema y la empresa
- **Tecnología utilizada:** Markdown
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No presentar la aplicación como validación comercial
- **Resultado técnico:** Contexto documental
- **Entregable:** docs/01-contexto/
- **Archivos relacionados:** 93f240b
- **Commit verificable:** EV-002
- **Evidencia:** El problema queda distinguido de los resultados
- **Criterio de aceptación:** Hecho
- **Estado:** No sustituye el planteamiento oficial de la tesis
- **Limitaciones:** undefined

## DES-003 — Definición del alcance

- **Actividad:** Congelar el alcance de v1.0.0
- **Objetivo:** Evitar módulos no autorizados
- **Entrada requerida:** ALCANCE_PROYECTO.md
- **Procedimiento realizado:** El alcance se mantuvo durante los prompts 008 y 009
- **Participación de ChatGPT:** Los prompts reiteraron el congelamiento
- **Participación de Cursor:** No se añadió funcionalidad en el cierre
- **Participación del investigador:** El investigador autorizó el cierre funcional
- **Tecnología utilizada:** Documentación
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No iniciar otra fase de desarrollo
- **Resultado técnico:** Alcance congelado
- **Entregable:** docs/01-contexto/ALCANCE_PROYECTO.md
- **Archivos relacionados:** 0bf604d
- **Commit verificable:** EV-027
- **Evidencia:** No hay módulos nuevos después de la etiqueta
- **Criterio de aceptación:** Hecho
- **Estado:** La documentación posterior no cambia el producto etiquetado
- **Limitaciones:** undefined

## DES-004 — Selección tecnológica

- **Actividad:** Elegir el stack
- **Objetivo:** Cubrir presentación, datos e IA sin un servidor propio
- **Entrada requerida:** ADR-001
- **Procedimiento realizado:** Se eligió React, Vite, Supabase y Gemini gratuito
- **Participación de ChatGPT:** Orientación arquitectónica en los prompts
- **Participación de Cursor:** Implementación del monorepo
- **Participación del investigador:** El investigador aceptó el stack y el presupuesto cero
- **Tecnología utilizada:** React 19, Vite 8, Supabase, Gemini
- **Inteligencia artificial del producto:** Gemini solo como proveedor del producto
- **Decisión humana:** No contratar planes de pago
- **Resultado técnico:** ADR registrados
- **Entregable:** docs/10-decisiones/
- **Archivos relacionados:** 93f240b
- **Commit verificable:** EV-002
- **Evidencia:** La decisión queda en un ADR
- **Criterio de aceptación:** Hecho
- **Estado:** No se comparó con una evaluación formal de alternativas fuera del ADR
- **Limitaciones:** undefined

## DES-005 — Ingeniería de requisitos

- **Actividad:** Registrar RF, RNF, HU y reglas
- **Objetivo:** Tener identificadores trazables
- **Entrada requerida:** Problema y alcance
- **Procedimiento realizado:** Se escribieron RF-001 a RF-030 y HU-001 a HU-010
- **Participación de ChatGPT:** Apoyo para estructurar requisitos
- **Participación de Cursor:** Edición de los documentos
- **Participación del investigador:** El investigador no sustituyó estos requisitos por la matriz oficial
- **Tecnología utilizada:** Markdown
- **Inteligencia artificial del producto:** No
- **Decisión humana:** Distinguir confirmado, propuesta y pendiente
- **Resultado técnico:** Documentos de requisitos
- **Entregable:** docs/02-requisitos/, docs/05-historias-usuario/
- **Archivos relacionados:** 93f240b
- **Commit verificable:** EV-002
- **Evidencia:** Cada requisito tiene identificador
- **Criterio de aceptación:** Hecho como documentación. La matriz oficial de la tesis no está en el repositorio
- **Estado:** Parte de RF-001 a RF-030 nació como estructura y luego tuvo pantallas
- **Limitaciones:** undefined

## DES-006 — Diseño arquitectónico

- **Actividad:** Definir el flujo de la aplicación
- **Objetivo:** Impedir que la interfaz autorice operaciones
- **Entrada requerida:** ADR-001
- **Procedimiento realizado:** Se documentó UI, servicio, Auth o RLS o Edge Function, y PostgreSQL
- **Participación de ChatGPT:** Revisión de la arquitectura propuesta
- **Participación de Cursor:** Ajuste de documentos y código al flujo
- **Participación del investigador:** El investigador mantuvo Supabase como backend
- **Tecnología utilizada:** Mermaid, TypeScript
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No agregar Express
- **Resultado técnico:** Diagramas y ADR
- **Entregable:** docs/03-arquitectura/
- **Archivos relacionados:** 93f240b
- **Commit verificable:** EV-002
- **Evidencia:** La autorización no depende solo de la pantalla
- **Criterio de aceptación:** Hecho
- **Estado:** Los diagramas complementarios de este prompt son posteriores a la implementación
- **Limitaciones:** undefined

## DES-007 — Diseño de base de datos

- **Actividad:** Modelar los dominios
- **Objetivo:** Preparar RLS antes de los datos reales
- **Entrada requerida:** Requisitos
- **Procedimiento realizado:** Se crearon migraciones por dominio
- **Participación de ChatGPT:** No se registró un modelo previo independiente del SQL
- **Participación de Cursor:** Cursor asistió las migraciones
- **Participación del investigador:** El investigador no autorizó db reset
- **Tecnología utilizada:** PostgreSQL
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No editar migraciones ya aplicadas
- **Resultado técnico:** 27 migraciones en v1.0.0
- **Entregable:** backend/supabase/migrations/
- **Archivos relacionados:** 93f240b
- **Commit verificable:** EV-003, EV-022
- **Evidencia:** 56 tablas públicas con RLS
- **Criterio de aceptación:** Hecho
- **Estado:** El inventario nominal de la fase 03 era 55 tablas
- **Limitaciones:** undefined

## DES-008 — Desarrollo frontend

- **Actividad:** Construir las pantallas por rol
- **Objetivo:** Presentar catálogo, comercio y paneles
- **Entrada requerida:** Rutas de AppRouter
- **Procedimiento realizado:** Se implementaron las páginas de frontend/src/features
- **Participación de ChatGPT:** No hay registro de qué componente redactó cada herramienta
- **Participación de Cursor:** Cursor editó los componentes
- **Participación del investigador:** El investigador revisó visualmente el panel final
- **Tecnología utilizada:** React, Tailwind, Vite
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No rediseñar en el cierre
- **Resultado técnico:** Interfaces publicadas
- **Entregable:** frontend/src/
- **Archivos relacionados:** e0bc0b8
- **Commit verificable:** EV-011, EV-024
- **Evidencia:** Las rutas privadas exigen sesión
- **Criterio de aceptación:** Hecho
- **Estado:** No existían mockups previos en el repositorio
- **Limitaciones:** undefined

## DES-009 — Desarrollo backend

- **Actividad:** Exponer operaciones comerciales
- **Objetivo:** Que las reglas vivan en PostgreSQL o en la función
- **Entrada requerida:** Migraciones
- **Procedimiento realizado:** Se añadieron funciones de catálogo, pedidos, inventario y conversaciones
- **Participación de ChatGPT:** Revisión de errores mediante prompts
- **Participación de Cursor:** Implementación asistida
- **Participación del investigador:** El investigador no autorizó un segundo backend
- **Tecnología utilizada:** SQL, Edge Functions
- **Inteligencia artificial del producto:** No
- **Decisión humana:** Consultas parametrizadas y privilegio mínimo
- **Resultado técnico:** Funciones aplicadas
- **Entregable:** backend/supabase/
- **Archivos relacionados:** ce352ea
- **Commit verificable:** EV-009
- **Evidencia:** anon no ejecuta operaciones privilegiadas
- **Criterio de aceptación:** Hecho
- **Estado:** No hay API Express
- **Limitaciones:** undefined

## DES-010 — Configuración de Supabase

- **Actividad:** Aplicar el esquema al proyecto real
- **Objetivo:** Usar el proyecto kcqnainnntrnmyoqvyna
- **Entrada requerida:** CLI de Supabase
- **Procedimiento realizado:** Se aplicaron las migraciones sin db reset
- **Participación de ChatGPT:** No configuró el panel
- **Participación de Cursor:** Se ejecutó la CLI desde el repositorio
- **Participación del investigador:** El investigador creó y configuró el proyecto
- **Tecnología utilizada:** Supabase
- **Inteligencia artificial del producto:** No
- **Decisión humana:** Presupuesto cero y plan gratuito
- **Resultado técnico:** Esquema remoto
- **Entregable:** backend/supabase/migrations/
- **Archivos relacionados:** 160d06d
- **Commit verificable:** EV-003, EV-022
- **Evidencia:** Las migraciones quedan aplicadas
- **Criterio de aceptación:** Hecho
- **Estado:** La protección de contraseñas filtradas no está en el plan gratuito
- **Limitaciones:** undefined

## DES-011 — Autenticación

- **Actividad:** Permitir sesión real
- **Objetivo:** Cubrir registro, ingreso y recuperación
- **Entrada requerida:** Supabase Auth
- **Procedimiento realizado:** Se conectaron los formularios y las rutas
- **Participación de ChatGPT:** No se pidió la contraseña del administrador en el cierre
- **Participación de Cursor:** Implementación de Auth
- **Participación del investigador:** El investigador confirmó su correo y definió su contraseña
- **Tecnología utilizada:** Supabase Auth
- **Inteligencia artificial del producto:** No
- **Decisión humana:** La contraseña no entra al repositorio
- **Resultado técnico:** Sesión comprobada
- **Entregable:** frontend/src/features/auth/
- **Archivos relacionados:** 160d06d
- **Commit verificable:** EV-012, EV-013
- **Evidencia:** Sin sesión no se abre /admin
- **Criterio de aceptación:** Hecho
- **Estado:** La evidencia visual de las URL de Auth la conserva el propietario
- **Limitaciones:** undefined

## DES-012 — Roles y permisos

- **Actividad:** Separar cliente, empleado y administrador
- **Objetivo:** Evitar que el cliente fije su rol
- **Entrada requerida:** Matriz de permisos
- **Procedimiento realizado:** El alta pública crea customer. El administrador se concede en servidor
- **Participación de ChatGPT:** Se revisó el privilegio mínimo
- **Participación de Cursor:** Se ajustaron políticas y pruebas
- **Participación del investigador:** El investigador es el único administrador activo
- **Tecnología utilizada:** RLS, private.grant_administrator
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No crear administradores de prueba permanentes
- **Resultado técnico:** Un administrador activo
- **Entregable:** docs/02-requisitos/MATRIZ_PERMISOS.md
- **Archivos relacionados:** 36a2de0
- **Commit verificable:** EV-013, EV-023
- **Evidencia:** El último administrador no puede retirarse
- **Criterio de aceptación:** Hecho
- **Estado:** La transferencia a la empresa no se ejecutó
- **Limitaciones:** undefined

## DES-013 — Importación del catálogo

- **Actividad:** Cargar el catálogo público
- **Objetivo:** No duplicar ni inventar existencias
- **Entrada requerida:** Store API de Nutriland Sport
- **Procedimiento realizado:** Se importaron 237 publicados de 239 anunciados
- **Participación de ChatGPT:** No seleccionó los productos excluidos
- **Participación de Cursor:** Se ejecutó la importación idempotente
- **Participación del investigador:** El investigador autorizó usar la tienda pública como fuente
- **Tecnología utilizada:** PostgreSQL, Store API
- **Inteligencia artificial del producto:** No
- **Decisión humana:** Excluir registros sin precio o sin URL
- **Resultado técnico:** 237 productos publicados
- **Entregable:** docs/11-api/IMPORTACION_CATALOGO.md
- **Archivos relacionados:** ce352ea
- **Commit verificable:** EV-011
- **Evidencia:** La segunda corrida no duplica
- **Criterio de aceptación:** Hecho
- **Estado:** La existencia importada quedó unknown
- **Limitaciones:** undefined

## DES-014 — Desarrollo comercial

- **Actividad:** Cubrir carrito, pedidos, ventas e inventario
- **Objetivo:** Registrar operaciones sin simular ventas de la empresa
- **Entrada requerida:** Catálogo importado
- **Procedimiento realizado:** Se implementaron carrito, pedidos, pagos e inventario por movimientos
- **Participación de ChatGPT:** Revisión de los flujos en los prompts
- **Participación de Cursor:** Implementación de servicios y páginas
- **Participación del investigador:** El investigador no pidió ventas ficticias
- **Tecnología utilizada:** PostgreSQL, React
- **Inteligencia artificial del producto:** No
- **Decisión humana:** Separar fixtures de indicadores
- **Resultado técnico:** Resumen empresarial en cero registrado
- **Entregable:** frontend/src/features/
- **Archivos relacionados:** e0bc0b8
- **Commit verificable:** EV-014
- **Evidencia:** Los fixtures quedan excluidos por defecto
- **Criterio de aceptación:** Hecho
- **Estado:** S/ 0.00 no describe las ventas reales de la tienda
- **Limitaciones:** undefined

## DES-015 — Integración Gemini

- **Actividad:** Conectar el modelo gratuito
- **Objetivo:** Llamar al modelo solo desde el servidor
- **Entrada requerida:** GEMINI_API_KEY en Supabase
- **Procedimiento realizado:** La función assistant usa gemini-3.5-flash-lite
- **Participación de ChatGPT:** No se copió la clave
- **Participación de Cursor:** Se implementó y desplegó la función
- **Participación del investigador:** El investigador no activó facturación
- **Tecnología utilizada:** Gemini, Edge Function
- **Inteligencia artificial del producto:** Sí, asistentes del producto
- **Decisión humana:** Mantener el plan gratuito y cuentas controladas
- **Resultado técnico:** Respuestas reales de prueba
- **Entregable:** shared/src/ai/
- **Archivos relacionados:** 277e0f5
- **Commit verificable:** EV-005, EV-015
- **Evidencia:** Una cuenta no autorizada no consume el modelo
- **Criterio de aceptación:** Hecho
- **Estado:** La cuota y el plan gratuito limitan el uso
- **Limitaciones:** undefined

## DES-016 — Tool Calling

- **Actividad:** Consultar catálogo y precios con herramientas
- **Objetivo:** No responder solo con texto no contrastado
- **Entrada requerida:** Catálogo publicado
- **Procedimiento realizado:** El orquestador ejecuta herramientas y limita las rondas
- **Participación de ChatGPT:** Se analizaron fallos de la presentación de 300 g
- **Participación de Cursor:** Se corrigió la búsqueda y la preferencia de presentación
- **Participación del investigador:** El investigador pidió distinguir 300 g de 1000 g
- **Tecnología utilizada:** Gemini function calling, SQL
- **Inteligencia artificial del producto:** Sí
- **Decisión humana:** No tratar unknown como stock cero
- **Resultado técnico:** Búsqueda de creatina comprobada
- **Entregable:** shared/src/ai/orchestrator.ts
- **Archivos relacionados:** 232b310
- **Commit verificable:** EV-008, EV-015
- **Evidencia:** La presentación pedida no se sustituye
- **Criterio de aceptación:** Hecho
- **Estado:** La respuesta pública no siempre menciona la existencia desconocida
- **Limitaciones:** undefined

## DES-017 — RAG textual

- **Actividad:** Recuperar conocimiento institucional
- **Objetivo:** Responder con una fuente textual
- **Entrada requerida:** Documento institucional
- **Procedimiento realizado:** search_knowledge_text recupera por términos
- **Participación de ChatGPT:** No se afirmó la existencia de embeddings
- **Participación de Cursor:** Se implementó la búsqueda textual
- **Participación del investigador:** El investigador aceptó posponer embeddings
- **Tecnología utilizada:** PostgreSQL
- **Inteligencia artificial del producto:** Sí, recuperación textual
- **Decisión humana:** No comprar embeddings
- **Resultado técnico:** Una fila para Ayacucho Huancayo
- **Entregable:** docs/03-arquitectura/ARQUITECTURA_IA.md
- **Archivos relacionados:** b76d635
- **Commit verificable:** EV-016
- **Evidencia:** La respuesta puede citar la dirección publicada
- **Criterio de aceptación:** Hecho
- **Estado:** No hay recuperación vectorial
- **Limitaciones:** undefined

## DES-018 — Handoff Humano

- **Actividad:** Transferir la conversación a una persona
- **Objetivo:** Bloquear la respuesta autónoma durante la atención
- **Entrada requerida:** Estados de conversación
- **Procedimiento realizado:** Se implementaron solicitud, cola, asignación, resolución y reanudación
- **Participación de ChatGPT:** Se contrastó el flujo con las pruebas
- **Participación de Cursor:** Implementación de SQL, bandeja y cliente
- **Participación del investigador:** El investigador conservó la transferencia como rasgo del sistema
- **Tecnología utilizada:** PostgreSQL, Realtime
- **Inteligencia artificial del producto:** Sí, deja de responder al cliente
- **Decisión humana:** No medir todavía un porcentaje de mejora
- **Resultado técnico:** Flujo de prueba recorrido
- **Entregable:** docs/03-arquitectura/HANDOFF_HUMANO.md
- **Archivos relacionados:** b76d635
- **Commit verificable:** EV-017
- **Evidencia:** Durante HUMAN_ACTIVE no hay respuesta autónoma
- **Criterio de aceptación:** Hecho
- **Estado:** Realtime no se repitió en el cierre
- **Limitaciones:** undefined

## DES-019 — Copiloto

- **Actividad:** Sugerir en privado al empleado
- **Objetivo:** Evitar que la sugerencia llegue sola al cliente
- **Entrada requerida:** Conversación asignada
- **Procedimiento realizado:** Las sugerencias viven en copilot_suggestions
- **Participación de ChatGPT:** Se revisó que el cliente no las lea
- **Participación de Cursor:** Se ajustó la presentación pedida
- **Participación del investigador:** El investigador exigió separar la sugerencia del mensaje público
- **Tecnología utilizada:** Gemini, PostgreSQL
- **Inteligencia artificial del producto:** Sí, seller_copilot
- **Decisión humana:** No enviar la sugerencia sin decisión humana
- **Resultado técnico:** El cliente recibió cero sugerencias
- **Entregable:** frontend/src/features/employee-inbox/
- **Archivos relacionados:** 7d1af71
- **Commit verificable:** EV-008
- **Evidencia:** La sugerencia no es un mensaje customer
- **Criterio de aceptación:** Hecho
- **Estado:** No hay una pantalla distinta de la bandeja
- **Limitaciones:** undefined

## DES-020 — Marketing

- **Actividad:** Generar borradores revisables
- **Objetivo:** Exigir aprobación humana y publicación manual
- **Entrada requerida:** Catálogo y conocimiento
- **Procedimiento realizado:** El asistente marketing genera texto y el calendario lo planifica
- **Participación de ChatGPT:** Se retiraron afirmaciones de salud no confirmadas
- **Participación de Cursor:** Se ajustó el borrador
- **Participación del investigador:** El investigador no autorizó publicaciones externas
- **Tecnología utilizada:** Gemini
- **Inteligencia artificial del producto:** Sí, marketing
- **Decisión humana:** No publicar en redes desde la aplicación
- **Resultado técnico:** Un borrador de prueba conservó el precio y la revisión
- **Entregable:** frontend/src/features/marketing-ai/
- **Archivos relacionados:** 7d1af71
- **Commit verificable:** EV-018
- **Evidencia:** El texto queda pendiente de aprobación
- **Criterio de aceptación:** Hecho
- **Estado:** No se repitió la generación en el cierre
- **Limitaciones:** undefined

## DES-021 — Pruebas unitarias

- **Actividad:** Cubrir lógica y componentes
- **Objetivo:** Medir sin llamar a Gemini en la suite
- **Entrada requerida:** Vitest
- **Procedimiento realizado:** 13 archivos y 77 pruebas en el árbol etiquetado
- **Participación de ChatGPT:** Se planearon casos de regresión
- **Participación de Cursor:** Se escribieron y ejecutaron las pruebas
- **Participación del investigador:** El investigador exigió resultados literales
- **Tecnología utilizada:** Vitest, Testing Library
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No excluir código funcional para subir el porcentaje
- **Resultado técnico:** 77 aprobadas
- **Entregable:** frontend/tests/
- **Archivos relacionados:** 0bf604d
- **Commit verificable:** EV-021
- **Evidencia:** npm run check termina en cero
- **Criterio de aceptación:** Hecho
- **Estado:** No cubre Deno ni PostgreSQL
- **Limitaciones:** undefined

## DES-022 — Pruebas de integración

- **Actividad:** Reservar integración de API y RLS
- **Objetivo:** No declarar una suite inexistente
- **Entrada requerida:** Estrategia de pruebas
- **Procedimiento realizado:** RLS se comprobó con SQL y con la API. No hay pgTAP
- **Participación de ChatGPT:** No se inventó una suite
- **Participación de Cursor:** No se creó tests/integration con resultados ficticios
- **Participación del investigador:** El investigador pidió distinguir lo ejecutado
- **Tecnología utilizada:** SQL, API de Supabase
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No presentar SonarQube como prueba de RLS
- **Resultado técnico:** Comprobaciones puntuales
- **Entregable:** docs/06-pruebas/ESTRATEGIA_PRUEBAS.md
- **Archivos relacionados:** 160d06d
- **Commit verificable:** EV-003, EV-009
- **Evidencia:** La comprobación queda identificada
- **Criterio de aceptación:** Parcial
- **Estado:** La carpeta de integración sigue reservada
- **Limitaciones:** undefined

## DES-023 — Pruebas E2E

- **Actividad:** Recorrer la aplicación en navegador
- **Objetivo:** Cubrir portada, sesión y handoff
- **Entrada requerida:** Playwright
- **Procedimiento realizado:** 8 pruebas locales. En CI, 5 aprobadas y 3 omitidas
- **Participación de ChatGPT:** Se revisó el fallo inicial de develop
- **Participación de Cursor:** Se corrigió la espera de sesión
- **Participación del investigador:** El investigador aceptó no poner credenciales en GitHub
- **Tecnología utilizada:** Playwright
- **Inteligencia artificial del producto:** No en la prueba de handoff de CI
- **Decisión humana:** No afirmar que CI ejecutó las pruebas con cuenta
- **Resultado técnico:** Resultados separados
- **Entregable:** tests/e2e/
- **Archivos relacionados:** 0bf604d
- **Commit verificable:** EV-026
- **Evidencia:** CI informa las omitidas
- **Criterio de aceptación:** Hecho
- **Estado:** Las tres omitidas necesitan credenciales locales
- **Limitaciones:** undefined

## DES-024 — Pruebas de seguridad

- **Actividad:** Comprobar privilegios
- **Objetivo:** Impedir acceso anónimo e indebido
- **Entrada requerida:** Migraciones de privilegios
- **Procedimiento realizado:** Se revocó execute anónimo y se fijó search_path
- **Participación de ChatGPT:** Se contrastó con la documentación oficial del plan
- **Participación de Cursor:** Se escribió la migración y las pruebas de acceso
- **Participación del investigador:** El investigador no contrató Supabase Pro
- **Tecnología utilizada:** PostgreSQL, RLS
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No comprar protección de contraseñas filtradas
- **Resultado técnico:** Controles aplicados
- **Entregable:** backend/supabase/migrations/20261130160000_revoke_anonymous_execute.sql
- **Archivos relacionados:** 701376e
- **Commit verificable:** EV-009, EV-023
- **Evidencia:** anon conserva solo el catálogo público
- **Criterio de aceptación:** Hecho como controles puntuales
- **Estado:** No es una auditoría integral
- **Limitaciones:** undefined

## DES-025 — SonarQube

- **Actividad:** Medir el quality gate
- **Objetivo:** Leer el análisis del commit correspondiente
- **Entrada requerida:** SONAR_TOKEN en GitHub
- **Procedimiento realizado:** Se leyeron los análisis de pull request y de main
- **Participación de ChatGPT:** Se interpretaron las métricas sin mezclarlas
- **Participación de Cursor:** Se configuró el escáner
- **Participación del investigador:** El investigador no contrató un plan de pago
- **Tecnología utilizada:** SonarQube Cloud
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No modificar el Quality Gate
- **Resultado técnico:** Gate OK en 0bf604d
- **Entregable:** docs/06-pruebas/CALIDAD_SONARQUBE.md
- **Archivos relacionados:** 0bf604d
- **Commit verificable:** EV-025
- **Evidencia:** El gate del commit etiquetado está aprobado
- **Criterio de aceptación:** Hecho
- **Estado:** La cobertura nueva no es la cobertura de Vitest
- **Limitaciones:** undefined

## DES-026 — Refactorización

- **Actividad:** Unificar la lógica de IA
- **Objetivo:** Evitar dos implementaciones
- **Entrada requerida:** Hallazgos de fiabilidad
- **Procedimiento realizado:** La lógica quedó en shared/src/ai y el despliegue la copia
- **Participación de ChatGPT:** Se analizó la duplicidad
- **Participación de Cursor:** Se extrajo el código compartido
- **Participación del investigador:** El investigador no pidió una refactorización masiva posterior
- **Tecnología utilizada:** TypeScript
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No repetir lógica dentro de la función
- **Resultado técnico:** Una sola implementación
- **Entregable:** shared/src/ai/, scripts/deploy-assistant.mjs
- **Archivos relacionados:** 5692d9c
- **Commit verificable:** EV-006
- **Evidencia:** El gate posterior quedó en A de fiabilidad
- **Criterio de aceptación:** Hecho
- **Estado:** El adaptador Deno sigue sin LCOV
- **Limitaciones:** undefined

## DES-027 — Incremento de cobertura

- **Actividad:** Subir la cobertura de líneas
- **Objetivo:** Superar el 85 % interno de líneas
- **Entrada requerida:** Pruebas existentes
- **Procedimiento realizado:** Las líneas pasaron de una base cercana al 30 % a 92.70 %
- **Participación de ChatGPT:** Se identificaron huecos
- **Participación de Cursor:** Se añadieron pruebas
- **Participación del investigador:** El investigador fijó el objetivo de líneas
- **Tecnología utilizada:** Vitest
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No bajar la rama por excluir archivos
- **Resultado técnico:** 92.70 % de líneas
- **Entregable:** frontend/tests/
- **Archivos relacionados:** 0c41dc5
- **Commit verificable:** EV-021
- **Evidencia:** Líneas sobre 85 %
- **Criterio de aceptación:** Hecho
- **Estado:** Las ramas quedaron en 71.95 %, bajo 85 %
- **Limitaciones:** undefined

## DES-028 — GitHub Actions

- **Actividad:** Ejecutar calidad en cada cambio de main
- **Objetivo:** No tratar un check verde como gate leído
- **Entrada requerida:** Workflow ci.yml
- **Procedimiento realizado:** El commit etiquetado terminó con Calidad y E2E en éxito
- **Participación de ChatGPT:** Se revisó el resultado por la API
- **Participación de Cursor:** Se mantuvo el workflow
- **Participación del investigador:** El investigador publicó los secretos de Sonar en GitHub
- **Tecnología utilizada:** GitHub Actions
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No imprimir secretos
- **Resultado técnico:** Ejecución 46499999390
- **Entregable:** .github/workflows/ci.yml
- **Archivos relacionados:** 0bf604d
- **Commit verificable:** EV-026
- **Evidencia:** Los dos trabajos terminan en éxito
- **Criterio de aceptación:** Hecho
- **Estado:** Actions no despliega Vercel
- **Limitaciones:** undefined

## DES-029 — Despliegue

- **Actividad:** Publicar la aplicación
- **Objetivo:** Servir el commit verificado
- **Entrada requerida:** Vercel Hobby y Supabase
- **Procedimiento realizado:** Vercel publicó main en el dominio público
- **Participación de ChatGPT:** No se generó otro despliegue en el cierre
- **Participación de Cursor:** Se preparó vercel.json
- **Participación del investigador:** El investigador confirmó Ready y el SHA
- **Tecnología utilizada:** Vercel, Supabase
- **Inteligencia artificial del producto:** La función assistant ya estaba desplegada
- **Decisión humana:** No contratar Vercel Pro
- **Resultado técnico:** https://nutriland-ai.vercel.app/
- **Entregable:** vercel.json
- **Archivos relacionados:** 0bf604d
- **Commit verificable:** EV-024
- **Evidencia:** El paquete público contiene Límites vigentes
- **Criterio de aceptación:** Hecho
- **Estado:** El panel de Vercel no se leyó por API
- **Limitaciones:** undefined

## DES-030 — Versionamiento

- **Actividad:** Etiquetar la versión académica
- **Objetivo:** Asociar v1.0.0 solo al commit publicado
- **Entrada requerida:** SHA verificado y gate aprobado
- **Procedimiento realizado:** Se creó la etiqueta anotada y se publicó
- **Participación de ChatGPT:** Se comprobó el SHA antes de etiquetar
- **Participación de Cursor:** Se ejecutó git tag y git push de la etiqueta
- **Participación del investigador:** El investigador confirmó el despliegue antes del cierre
- **Tecnología utilizada:** Git
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No mover la etiqueta por documentación
- **Resultado técnico:** Etiqueta v1.0.0
- **Entregable:** CHANGELOG.md
- **Archivos relacionados:** 0bf604d
- **Commit verificable:** EV-027
- **Evidencia:** La etiqueta apunta al commit desplegado
- **Criterio de aceptación:** Hecho
- **Estado:** No hay GitHub Release
- **Limitaciones:** undefined

## DES-031 — Documentación final

- **Fase:** Documentación final
- **Actividad:** Dejar el paquete de la tesis
- **Objetivo:** Enlazar los documentos reales
- **Entrada requerida:** Repositorio etiquetado
- **Procedimiento realizado:** Se escribió el paquete y el índice en develop
- **Participación de ChatGPT:** El encargo organizó la documentación. No se conserva el prompt original
- **Participación de Cursor:** Cursor editó documentos
- **Participación del investigador:** El investigador encargó la organización
- **Tecnología utilizada:** Markdown, Git
- **Inteligencia artificial del producto:** No
- **Decisión humana:** No fusionar a main automáticamente
- **Resultado técnico:** Commit documental fe5df96
- **Entregable:** docs/09-investigacion/
- **Archivos relacionados:** docs/09-investigacion/
- **Commit verificable:** fe5df96
- **Evidencia:** EV-028
- **Criterio de aceptación:** Los enlaces corresponden a archivos reales
- **Estado:** Hecho el 2026-11-30 en develop
- **Limitaciones:** Los 40 artículos no están en las carpetas de la tesis

## DES-032 — Restauración

- **Fase:** Restauración
- **Actividad:** Restaurar el repositorio en otra computadora
- **Objetivo:** Conservar v1.0.0 reproducible
- **Entrada requerida:** Repositorio GitHub y la etiqueta v1.0.0
- **Procedimiento realizado:** Se comprobó main, develop y la etiqueta. No se movió la etiqueta
- **Participación de ChatGPT:** No se conserva un prompt original de esta restauración
- **Participación de Cursor:** Cursor asistió la comprobación local
- **Participación del investigador:** El investigador dispuso la computadora y el directorio
- **Tecnología utilizada:** Git 2.53.0, Node.js 24.15.0, npm 11.12.1
- **Inteligencia artificial del producto:** No
- **Decisión humana:** Mantener Vercel como hosting
- **Resultado técnico:** Copia local de develop
- **Entregable:** Directorio de trabajo
- **Archivos relacionados:** README.md
- **Commit verificable:** 0bf604d para la etiqueta y bb5f871 para develop documental
- **Evidencia:** EV-032
- **Criterio de aceptación:** La etiqueta sigue apuntando a 0bf604d
- **Estado:** Hecho el 2026-12-03
- **Limitaciones:** No se reinstaló Supabase CLI ni Deno

## DES-033 — Auditoría integral

- **Fase:** Auditoría
- **Actividad:** Auditar el sistema restaurado
- **Objetivo:** Distinguir defectos comprobados de pendientes documentales
- **Entrada requerida:** Código, documentación y la aplicación pública
- **Procedimiento realizado:** Lectura de repositorio, HTTP anónimo y pruebas unitarias. Sin escrituras de producción
- **Participación de ChatGPT:** El resumen quedó fuera del repositorio para una revisión posterior
- **Participación de Cursor:** Cursor ejecutó la auditoría y redactó los informes
- **Participación del investigador:** El investigador encargó la auditoría y fijó las restricciones
- **Tecnología utilizada:** Git, Vitest, HTTP
- **Inteligencia artificial del producto:** No se llamó a Gemini
- **Decisión humana:** No corregir durante la auditoría
- **Resultado técnico:** Veredicto B
- **Entregable:** Informes en C:\TESIS\AUDITORIA
- **Archivos relacionados:** Fuera del repositorio
- **Commit verificable:** No hay commit de los informes
- **Evidencia:** EV-033, EV-034
- **Criterio de aceptación:** El veredicto separa lo comprobado de lo pendiente
- **Estado:** Hecho el 2026-12-03
- **Limitaciones:** Los informes no están en Git

## DES-034 — Corrección local de v1.0.1

- **Fase:** Corrección
- **Actividad:** Corregir filtros, la prueba de rutas y el aviso de existencia, y completar documentación
- **Objetivo:** Dejar la corrección lista sin publicarla
- **Entrada requerida:** Hallazgos de la auditoría
- **Procedimiento realizado:** Migración nueva, orquestador, pruebas y documentos. Sin aplicar la migración ni redesplegar assistant
- **Participación de ChatGPT:** No se archivó un prompt distinto del encargo de esta fase
- **Participación de Cursor:** Implementación asistida, pruebas y documentación
- **Participación del investigador:** Autoriza por separado migración, despliegue, fusión y etiqueta
- **Tecnología utilizada:** PostgreSQL, Vitest, Mermaid, BPMN 2.0, resvg
- **Inteligencia artificial del producto:** Aviso determinista en el orquestador, sin llamada a Gemini
- **Decisión humana:** No conceder EXECUTE de has_permission a anon
- **Resultado técnico:** Rama de corrección preparada
- **Entregable:** Migración, pruebas y documentos de esta fase
- **Archivos relacionados:** backend/supabase/migrations/20261203180000_public_catalog_filters.sql
- **Commit verificable:** El de la rama de corrección, legible en git log después del commit
- **Evidencia:** EV-035, EV-036, EV-037, EV-038, EV-039
- **Criterio de aceptación:** La suite local no tiene fallos y la producción no se modificó
- **Estado:** Implementado en local el 2026-12-03
- **Limitaciones:** Este registro describe la preparación local. La aplicación posterior de la migración y el redespliegue de `assistant` están en DES-035

## DES-035 — Publicación controlada del backend

- **Fase:** Publicación
- **Actividad:** Aplicar la migración de filtros y redesplegar `assistant`
- **Objetivo:** Corregir el catálogo público y el aviso de existencia sin fusionar ni etiquetar
- **Entrada requerida:** Autorización expresa del propietario
- **Procedimiento realizado:** `db push` de `20261203180000` y `node scripts/deploy-assistant.mjs`. Una consulta fixture sobre creatina de 300 g
- **Participación de ChatGPT:** No se archivó un prompt distinto del encargo
- **Participación de Cursor:** Ejecutó los comandos autorizados y registró el resultado
- **Participación del investigador:** Autorizó la migración, el redespliegue y la consulta de prueba
- **Tecnología utilizada:** Supabase CLI 3.4.0 y Gemini `gemini-3.5-flash-lite`
- **Inteligencia artificial del producto:** Una llamada, `providerCalls` 2, herramienta `search_products`
- **Decisión humana:** No fusionar el Pull Request #3 ni mover `v1.0.0`
- **Resultado técnico:** Migración aplicada. `assistant` versión 16. Respuesta HTTP 200 con existencia no confirmada
- **Entregable:** EV-041 a EV-045
- **Archivos relacionados:** Documentación de evidencias y de estado
- **Commit verificable:** El commit documental de esta publicación, legible en git log
- **Evidencia:** EV-041, EV-042, EV-043, EV-044, EV-045
- **Criterio de aceptación:** La función responde y la etiqueta `v1.0.0` permanece en `0bf604d`
- **Estado:** Hecho el 2026-12-03, sin fusión
- **Limitaciones:** La respuesta nombró 2 creatinas de 300 g; el catálogo público devolvió más en la misma búsqueda. No es una muestra académica

## DES-036 — Fusión, validación y etiqueta v1.0.1

- **Fase:** Publicación
- **Actividad:** Fusionar, validar producción y etiquetar
- **Objetivo:** Congelar v1.0.1 sin mover v1.0.0
- **Entrada requerida:** Autorización del propietario y la fusión manual del Pull Request #3
- **Procedimiento realizado:** Verificación del commit `825b56c`, del dominio público, de Supabase y del Quality Gate. Etiqueta anotada y avance de `develop`
- **Participación de ChatGPT:** No se archivó un prompt distinto del encargo
- **Participación de Cursor:** Comprobó la fusión, el sitio público y la calidad, y creó la etiqueta
- **Participación del investigador:** Fusionó el Pull Request #3 y autorizó la etiqueta
- **Tecnología utilizada:** GitHub, Vercel, Supabase CLI 3.4.0 y SonarQube Cloud
- **Inteligencia artificial del producto:** No hubo una llamada nueva a Gemini
- **Decisión humana:** Etiquetar el commit desplegado y dejar la documentación posterior en `develop`
- **Resultado técnico:** `v1.0.1` en `825b56c`. Quality Gate OK. Cobertura global 83.8 %
- **Entregable:** EV-046
- **Archivos relacionados:** ESTADO_PROYECTO.md y CALIDAD_SONARQUBE.md
- **Commit verificable:** `825b56c2c1883320740abafaa6ab937d657f0e69`
- **Evidencia:** EV-046
- **Criterio de aceptación:** La etiqueta nueva apunta al commit desplegado y `v1.0.0` sigue en `0bf604d`
- **Estado:** Hecho el 2026-12-03
- **Limitaciones:** El panel de Vercel no se abrió porque pide autenticación. La respuesta de IA siguió sin enumerar todas las creatinas de 300 g. Los pendientes académicos no forman parte de esta etiqueta

## DES-037 — Preflight del asistente y pantalla local

- **Fase:** Corrección local v1.0.2
- **Actividad:** Corregir el preflight y la pantalla del asistente
- **Objetivo:** Preparar la demostración desde el navegador
- **Entrada requerida:** Logs de `assistant` versión 16
- **Procedimiento realizado:** Se reprodujo el OPTIONS 405 y se preparó la interfaz local sin desplegar
- **Participación de ChatGPT:** No se archivó un prompt distinto del encargo
- **Participación de Cursor:** Implementó CORS, errores visibles, la pantalla y la bandeja
- **Participación del investigador:** No autorizó cambios de producción en este paso
- **Tecnología utilizada:** React, Supabase y Vitest
- **Inteligencia artificial del producto:** El modo `authenticated_customer` queda apagado
- **Decisión humana:** No cambiar secretos ni el límite de 40 llamadas por hora
- **Resultado técnico:** Rama local sin despliegue
- **Entregable:** `fix/v1.0.2-chatbot-cors`
- **Archivos relacionados:** AssistantPage.tsx, InboxPage.tsx y http.ts
- **Commit verificable:** El commit local de `fix/v1.0.2-chatbot-cors`, posterior a `7dc5229`
- **Evidencia:** EV-047 y EV-048
- **Criterio de aceptación:** La prueba local cubre el preflight y el error visible
- **Estado:** Hecho en local el 2026-12-04, sin publicar
- **Limitaciones:** No se recorrieron dos sesiones en producción

## DES-038 — Publicación de v1.0.2

- **Fase:** Publicación
- **Actividad:** Verificar la fusión y etiquetar el commit desplegado
- **Objetivo:** Cerrar el chatbot y el handoff en producción
- **Entrada requerida:** Pull Request #4 fusionado
- **Procedimiento realizado:** Se comprobó `3ad7c18`, Vercel, `assistant` 18, el dominio público con cuentas fixture y el Quality Gate
- **Participación de ChatGPT:** No se archivó un prompt distinto del encargo
- **Participación de Cursor:** Verificó la publicación y registró el resultado
- **Participación del investigador:** Fusionó el Pull Request #4
- **Tecnología utilizada:** GitHub, Vercel, Supabase y SonarQube Cloud
- **Inteligencia artificial del producto:** Una consulta fixture recibió precio y existencia no confirmada
- **Decisión humana:** No cambiar `AI_ALLOWED_EMAILS` ni el límite de 40 llamadas por hora
- **Resultado técnico:** Etiqueta `v1.0.2` en `3ad7c18`
- **Entregable:** https://nutriland-ai.vercel.app/cliente/asistente
- **Archivos relacionados:** Capturas de `v102-produccion`
- **Commit verificable:** `3ad7c18fda4d7e5b391d871c22928557e19f69c3`
- **Evidencia:** EV-049
- **Criterio de aceptación:** El navegador público completa Gemini y el handoff fixture
- **Estado:** Hecho el 2026-12-13
- **Limitaciones:** La cuenta real de cliente no se añadió a la lista porque faltó la confirmación explícita

## DES-039 — Publicación de v1.0.3

- **Fase:** Publicación
- **Actividad:** Verificar la fusión y etiquetar el commit desplegado
- **Objetivo:** Publicar las correcciones de aceptación sin ampliar el producto
- **Entrada requerida:** Pull Request #5 fusionado por el propietario
- **Procedimiento realizado:** Se comprobó `4343bf3`, Vercel, Actions, el Quality Gate de `main`, `assistant` versión 20 y el recorrido fixture de DEF-001 y DEF-002
- **Participación de ChatGPT:** No se archivó un prompt distinto del encargo
- **Participación de Cursor:** Verificó la publicación, etiquetó `v1.0.3` y registró el resultado
- **Participación del investigador:** Fusionó el Pull Request #5. No entregó la contraseña
- **Tecnología utilizada:** GitHub, Vercel, Supabase CLI 3.4.0, SonarQube Cloud y Playwright
- **Inteligencia artificial del producto:** Una consulta fixture de creatina de 300 g, HTTP 200, `providerCalls` 2
- **Decisión humana:** No modificar secretos, no subir la cuota de 40 y no tomar conversaciones ajenas
- **Resultado técnico:** Etiqueta `v1.0.3` en `4343bf3`. `develop` avanzó hasta ese commit
- **Entregable:** https://nutriland-ai.vercel.app/cliente/asistente
- **Archivos relacionados:** `auditoria-015-evidencias/0154-def001-hilo.png` y `0154-def002.json`
- **Commit verificable:** `4343bf36a8cee8afb34070c12684dc10af7ee4e0`
- **Evidencia:** EV-050
- **Criterio de aceptación:** La etiqueta apunta al commit desplegado y las etiquetas anteriores no se mueven
- **Estado:** Hecho el 2026-12-14
- **Limitaciones:** La sesión personal, el panel administrativo y marketing siguen pendientes. No es una muestra académica ni una aprobación del 100 %
