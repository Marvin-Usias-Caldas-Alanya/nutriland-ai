# Estado del proyecto

- Fase activa: ninguna de desarrollo funcional. El 2026-11-30 se organiza la documentación en `develop`. La aplicación pública es https://nutriland-ai.vercel.app/. El commit publicado y etiquetado es `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`, etiqueta anotada `v1.0.0`. La documentación no mueve esa etiqueta. Los 40 artículos científicos no están en las carpetas de la tesis.
- Fases 01 y 02: cerradas en local y conservadas en el commit `93f240b` de `main`.
- Rama de trabajo: `develop`.
- Supabase: proyecto `kcqnainnntrnmyoqvyna`, 27 migraciones aplicadas. La última es `20261130180000_business_indicators_search_path.sql`. No se ejecutó `db reset`.
- Edge Function desplegada: `assistant`. La clave `GEMINI_API_KEY` ya existía y no se volvió a crear ni se mostró.
- Despliegue de la aplicación web: https://nutriland-ai.vercel.app/, commit `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`. El paquete publicado contiene «Límites vigentes».
- SonarQube Cloud: el análisis de `main` sobre `0bf604d` aprobó el Quality Gate el 2026-11-30T19:53:30Z. El plan gratuito solo analiza `main` y los pull requests hacia `main`.
- GitHub Actions: `main` terminó en éxito. El primer `develop` falló en Playwright. La corrección `95759b8` terminó en éxito.

## Comprobado en la fase 03

- 55 tablas, 55 con RLS, 103 políticas, 14 funciones privadas, 29 disparadores, 104 índices.
- Extensiones presentes: `pgcrypto` y `vector`, además de las propias de Supabase.
- Semilla inicial: 11 categorías, 1 marca, 3 canales, 4 asistentes y 3 roles.
- Catálogo público importado el 2026-11-30: la Store API anunció 239 productos en 5 páginas. Se persistieron 237. Dos quedaron excluidos (`wc:2920` sin precio regular y `wc:2338` sin URL de origen). Segunda corrida: 0 inserciones y 237 actualizaciones.
- Conteos reales tras la importación: 237 productos, 237 variantes, 841 imágenes, 34 marcas, 11 categorías, 236 precios promocionales, precios regulares de S/ 14.00 a S/ 1,179.00. Existencias registradas: 0. Las 237 variantes siguen en `unknown`.
- Tres cuentas de prueba en `.env.test.local`, ignorado por Git. No son personas de la empresa.
- Un cliente real de prueba inició sesión y llegó a `/cliente`.
- El intento de asignarle administrador terminó en `role_assignment_forbidden`.

## Comprobado en la fase 06

- Pedido fixture `e05dafdf-e48d-4935-b6bf-9f8ed3fc0b5e` y venta `814b7331-42b4-4d38-b848-bd8a3f40d761` sobre el producto borrador `FIXTURE fase 06`. No es una venta de Nutriland Sport. El catálogo público no devolvió ese slug.
- Saldo conocido 5, pedido a 4, la venta no volvió a descontar, un segundo cumplimiento fue rechazado, el pago pasó de pendiente a verificado por el administrador de prueba, el cliente no pudo verificar el pago ni cambiar precio o stock, una salida de 1000 fue rechazada, una cancelación independiente repuso una unidad y un segundo pedido sin carrito fue rechazado. El evento del pedido quedó con `data_origin` `test`.
- Confirmación de carrito: preparar no agrega la línea, confirmar sí, y la misma operación no se puede confirmar dos veces.
- Dos reclamaciones simultáneas de la misma conversación: una tuvo éxito y la otra devolvió `invalid_conversation_transition`. Una segunda solicitud de handoff fue rechazada. El cliente no leyó `copilot_suggestions`.
- Realtime: sin fijar el token de la sesión, la suscripción llegó a `SUBSCRIBED` y recibió 0 eventos. Con `realtime.setAuth`, recibió 1 inserción de la conversación observada y 0 de otra conversación.
- Llamadas con `providerCalls` devuelto: 17 (3, 3, 2, 1, 3, 2 y 3). Tres respuestas del copiloto terminaron en HTTP 409 sin devolver el contador. Cuatro respuestas anteriores devolvieron 0 porque la reserva de cuota falló antes del modelo. No hubo HTTP 429.
- La consulta administrativa real, antes de corregir el agregado, respondió «237 productos publicados y 1 venta». Después, `commercial_snapshot` devolvió `publishedProducts` 237, `brands` 34, `categories` 11, `unknownVariants` 237, `knownUnits` 0, `salesCount` 0, `fixtureSalesExcluded` 1, `verifiedPayments` 0 y `queuedHandoffs` 0. El cliente no pudo ejecutarlo.
- RAG textual: `search_knowledge_text` recuperó «Datos institucionales verificados» y una respuesta real citó «Jr. Ayacucho 322, Huancayo» tras `search_knowledge_base` con 2 llamadas. No se generaron embeddings ni una búsqueda vectorial. La documentación de precios consultada el 2026-11-30 indica que `gemini-embedding-001` y `gemini-embedding-2` tienen entrada gratuita y admiten 1536 dimensiones.
- Marketing: una generación real repitió afirmaciones de recuperación muscular y función cognitiva que ya están en la descripción importada de CREATINE MICRONIZED de 300 g. No se aprobó ni se publicó en una red.
- Copiloto: una llamada real usó `search_products` dos veces y `get_current_price`. La sugerencia guardada fue el aviso de límite de herramientas, no un texto de precio. El cliente recibió 0 filas. No se envió al cliente.
- La cuota horaria de 40 llamadas vive en `private.ai_call_log` y `reserve_ai_call`, ejecutable solo por `service_role`.

## Comprobado en la fase 07

- `commercial_snapshot` devolvió 237 productos, 0 ventas empresariales y 1 venta fixture excluida.
- Marketing real: 3 llamadas, herramientas `search_products` y `get_current_price`. El texto guardado empieza por el aviso de revisión humana y conserva «S/ 149». No quedaron las frases de recuperación muscular ni función cognitiva.
- Administración real: 2 llamadas. La respuesta dijo 237 productos y 0 ventas empresariales.
- Copiloto real: 3 llamadas. La sugerencia privada citó CREATINE MICRONIZED de 1000 g a 309 PEN y existencia `unknown`. No usó el aviso de límite. El cliente recibió 0 filas. La búsqueda no devolvió la presentación de 300 g pedida.
- No hubo HTTP 429. No se generaron embeddings.

## Comprobado en la fase 07.1

- La propuesta del copiloto compara la presentación pedida con todos los resultados. Si hay una de 300 g, no usa la de 1000 g. Si no hay coincidencia, el texto dice que no encontró la presentación solicitada y nombra la alternativa.
- El contexto de la conversación se pasa al orquestador. La prueba de regresión no llama a Gemini.
- Deno no está instalado en esta máquina. No se generó LCOV de las Edge Functions. La lógica reutilizable del orquestador se midió con Vitest en `shared/src/ai`.
- La función alojada no se volvió a desplegar en esta corrida. El código corregido está en el repositorio.

## Comprobado en la fase 07.2

- El análisis de SonarQube del pull request #1 sobre `0c41dc5` quedó en Quality Gate ERROR. Fiabilidad nueva D (4 bugs). Seguridad A. Mantenibilidad A. Cobertura nueva 72.0 %. Duplicidad nueva 13.1 % (840 de 6433 líneas). Hotspots revisados 100 %. Ese análisis es posterior al PROMPT 007.1 y anterior a las correcciones de esta fase.
- La línea base histórica del commit `12b19ec` sigue siendo la aportada: Quality Gate FAILED, 106 incidencias, fiabilidad D, cobertura nueva 18.2 % y duplicidad nueva 13.86 %.
- La lógica de IA vive en `shared/src/ai`. Las Edge Functions reexportan ese código. El despliegue copia esos archivos dentro de la función porque, sin Docker, la CLI no sigue importaciones fuera de `supabase/functions`.
- `assistant` se desplegó en `kcqnainnntrnmyoqvyna` después de la copia. No se hizo una llamada nueva a Gemini.
- Deno no está instalado. No hay LCOV separado de Edge Functions. La lógica extraída se mide con Vitest.
- `npm run check` terminó con código 0. Vitest: 13 archivos, 75 pruebas, 0 fallos. Líneas 92.53 % (1363/1473), sentencias 86.65 % (1461/1686), ramas 71.26 % (950/1333), funciones 90.59 % (443/489). Playwright: 8 pruebas, 0 fallos, 11.0 s. Índice de producción 241.93 kB, gzip 74.66 kB.
- El análisis de `4b40ed6` en el pull request #1 aprobó el Quality Gate. Fiabilidad, seguridad y mantenibilidad nuevas en A. Cobertura nueva 81.9 %. Duplicidad nueva 0.0 %. Bugs nuevos 0. Vulnerabilidades nuevas 0. Hotspots revisados 100 %. Quedan 94 code smells abiertos. La deuda técnica informada es 492 minutos.

## Comprobado en la fase 08

- La cuenta `74020389@continental.edu.pe` existe, todavía sin confirmar, con los roles activos `administrator` y `customer`. Supabase aceptó el envío del código de acceso con HTTP 200. El ingreso a `/admin` no se pudo comprobar porque la contraseña la define el propietario.
- Siguen activos un administrador de prueba, un empleado de prueba y un cliente de prueba. No se retiró el administrador de prueba.
- `AI_ALLOWED_EMAILS` contiene solo el correo institucional. Las cuentas `@nutriland.invalid` siguen pudiendo llamar al modelo. Un visitante cualquiera no.
- La función `assistant` activa es la versión 14, actualizada el 2026-11-30T11:13:45Z. Una llamada de copiloto devolvió HTTP 200, `providerCalls` 2, y el texto «No encontré ningún producto de creatina de 300 g». No mencionó 1000 g. El catálogo publicado tiene 9 nombres con creatina y 300, y 6 con creatina y 1000.
- Hay 237 productos publicados y 1 borrador fixture. 56 tablas públicas, las 56 con RLS. 26 migraciones.
- `anon` solo puede ejecutar las siete funciones públicas del catálogo. `authenticated` conserva `place_order` y `search_products`.
- Las siete incidencias críticas de SonarQube son complejidad cognitiva. No son bugs ni vulnerabilidades. No se refactorizó el código para el despliegue.
- El pull request #1 está `mergeable` y `clean`. `main` sigue en `93f240b`. No se fusionó ni se etiquetó `v1.0.0`.

## Comprobado en el ajuste previo al despliegue

- La cuenta `74020389@continental.edu.pe` está confirmada, activa y conserva el rol `administrator`. No se cambió su contraseña. Queda 1 administrador activo.
- El rol `administrator` del administrador fixture quedó revocado. La cuenta sigue existiendo, con el rol `customer`. Siguen 1 empleado fixture y 3 clientes fixture, contando el rol `customer` de esas cuentas. No se borraron ventas ni existencias de prueba.
- `commercial_summary()` sin el filtro devuelve 237 publicados, 237 registrados, 0 unidades, 0 ventas y 0 pagos verificados. Excluye 1 venta y 4 unidades fixture. Con `p_include_fixtures` true, un administrador vuelve a ver 238 registrados, 4 unidades, S/ 10.00 en ventas y S/ 10.00 verificados.
- `search_products('creatina de 300 g')` devolvió total 9, 8 presentaciones de 300 g, 0 de 1000 g y 9 existencias `unknown`.
- Las cinco funciones privadas que tenían `search_path` mutable quedaron con `search_path` definido: `assert_origin`, `effective_unit_price`, `require_commercial_write`, `require_conversation_server` y `require_order_transition_function`.
- Un alta o cambio de correo hacia `@nutriland.invalid` hecho por el servicio público de Auth queda rechazado con `fixture_domain_closed`. Las cuentas fixture ya creadas siguen pudiendo llamar a Gemini. `AI_ALLOWED_EMAILS` no se modificó.
- La protección de contraseñas filtradas de Supabase Auth exige el plan Pro o superior, según la documentación oficial de contraseñas y la tabla de precios consultadas el 2026-11-30. No se contrató.
- La función `assistant` no se volvió a desplegar. La búsqueda que ya ejecuta quedó corregida en PostgreSQL.
- `npm run check` terminó con código 0. Vitest: 13 archivos, 77 pruebas, 0 fallos. Líneas 92.70 % (1423/1535), sentencias 86.88 % (1530/1761), ramas 71.98 % (1020/1417), funciones 90.78 % (463/510). Playwright: 8 pruebas, 0 fallos, 11.8 s. Índice de producción 241.98 kB, gzip 74.69 kB.
- Vercel no se desplegó. `main` no se fusionó.
- El Quality Gate del pull request #1 sobre `36a2de0` quedó OK el 2026-11-30T19:05:17Z. Fiabilidad, seguridad y mantenibilidad nuevas en A. Cobertura nueva 82.4 %. Duplicidad nueva 0.0 %. Bugs nuevos 0. Vulnerabilidades nuevas 0. Hotspots revisados 100 %. Quedan 98 code smells abiertos. GitHub Actions del mismo commit terminó en éxito.

## Comprobado en la validación de producción

- `origin/main` es `02baacd28566e07d3e88db52fd8e1653efbc596f`, la fusión del pull request #1. `ae757a4` es ancestro de ese commit. No había etiqueta `v1.0.0`.
- https://nutriland-ai.vercel.app/ respondió HTTPS 200, servidor Vercel, HSTS y `Last-Modified` Mon, 30 Nov 2026 19:20:44 GMT. La portada muestra productos y precios reales. El catálogo anuncia 237 productos. La búsqueda «creatina» dejó 24. El detalle `creatine-micronized-300-g` muestra Bpi Sports, S/ 149, regular S/ 169, «Existencia no registrada» y cinco imágenes cargadas. Sin sesión, `/admin` y `/carrito` redirigen a `/iniciar-sesion`. La recarga directa de `/catalogo` y del detalle renderiza después del estado «Cargando…». El tema claro cambia el control a «Activar tema oscuro». Un ancho de 390 px mantiene la portada usable. No se capturó la consola del navegador. Los filtros de categoría y marca no se releyeron después de cargar sus opciones.
- El panel publicado conserva la sección «Fases posteriores». Esa redacción se corrigió en local a «Límites vigentes» y el plural «1 ventas» pasó a «1 venta». Esa corrección no está en el commit desplegado.
- PostgreSQL: 238 productos, 237 publicados, 56 tablas públicas con RLS, 27 migraciones y 1 administrador activo. La cuenta institucional está confirmada y tiene el rol `administrator`. `commercial_summary(false)` coincide con 237 publicados, 237 registrados, 11 categorías, 34 marcas, 0 unidades conocidas, 237 variantes con existencia desconocida, S/ 0.00 en ventas y pagos, 1 venta de prueba excluida y 4 unidades de prueba excluidas. Las cinco funciones privadas conservan `search_path` fijo.
- El propietario declaró Site URL `https://nutriland-ai.vercel.app` y las redirecciones locales y públicas de `/actualizar-contrasena`. La evidencia visual queda en su poder. No se volvió a leer el panel de Auth ni se pidió la contraseña.
- Gemini, desde el dominio público y con cuentas de prueba, modelo `gemini-3.5-flash-lite`: el asistente comercial devolvió HTTP 200, `providerCalls` 2 y `search_products`, y listó presentaciones de 300 g con precios. El texto no mencionó 1000 g ni la existencia. El copiloto devolvió HTTP 200, `providerCalls` 3, `search_products` y `get_current_price`. Durante `HUMAN_ACTIVE`, la misma llamada comercial quedó bloqueada con `providerCalls` 0. `search_knowledge_text` de «Ayacucho Huancayo» devolvió 1 fila. Estos eventos tienen `data_origin` `test` y no son una muestra académica.
- El handoff de prueba recorrió solicitud, toma de control, mensaje humano visible para ese cliente, aislamiento frente a otro cliente, ausencia de sugerencias de copiloto para el cliente y resolución. Realtime no se volvió a medir en esta corrida. Marketing no se ejecutó en vivo porque exige la sesión del administrador humano.
- GitHub Actions del push a `main` en `02baacd` terminó en éxito: https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/46492892054. El Quality Gate de ese análisis de `main` quedó OK. Fiabilidad, seguridad y mantenibilidad nuevas en A. Cobertura nueva 83.4 %. Duplicidad nueva 0.0 %. Bugs nuevos 0. Vulnerabilidades nuevas 0. Code smells nuevos 19. Hotspots revisados 100 %. El periodo de código nuevo empieza en `93f240b`. Estas cifras no son las del pull request ni las de la corrección de textos.
- La verificación local de la corrección de textos, todavía sin publicar en aquel momento: `npm run check` código 0. Vitest 13 archivos, 77 pruebas, 0 fallos. Líneas 92.70 % (1424/1536), sentencias 86.88 % (1531/1762), ramas 71.95 % (1021/1419), funciones 90.80 % (464/511). Playwright 8 pruebas, 0 fallos, 12.3 s. Índice 241.98 kB, gzip 74.69 kB. El árbol de `bd2d474` y el de `0bf604d` son idénticos, así que esa medición describe el código etiquetado. GitHub Actions de `0bf604d` no publicó esos porcentajes.

## Cierre definitivo

- El pull request #2 se fusionó en `0bf604d8cd790ea8e4e68e0c874192d4cac8a766` el 2026-11-30 14:52:33 -0500. Sus padres son `02baacd` y `bd2d474`.
- https://nutriland-ai.vercel.app/ respondió HTTPS 200, servidor Vercel, HSTS y `Last-Modified` Mon, 30 Nov 2026 19:54:36 GMT. El paquete `AdminDashboard-BPVbRwbN.js` contiene «Límites vigentes» y no contiene «Fases posteriores». El panel de Vercel, el estado Ready, la rama `main`, el SHA corto `0bf604d` y la tasa de errores de 0 % son evidencia visual del propietario; no se leyeron por la API de Vercel.
- El análisis SonarQube de ese SHA, 2026-11-30T19:53:30Z, tiene Quality Gate OK. Cobertura global 83.2 %. Cobertura nueva 83.3 %. Duplicidad global y nueva 0.0 %. Fiabilidad, seguridad y mantenibilidad globales y nuevas en A. Bugs globales y nuevos 0. Vulnerabilidades globales y nuevas 0. Code smells globales 116. Code smells nuevos 19. Security hotspots 0, revisados 100 %. Deuda técnica 602 minutos. Líneas analizadas 6170. El 100 % del pull request #2 es solo la cobertura del código nuevo de ese pull request.
- GitHub Actions: https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/46499999390. Trabajos Calidad y Extremo a extremo en éxito, sin trabajos fallidos. Playwright en CI: 5 aprobadas y 3 omitidas por falta de credenciales. En local, con credenciales, fueron 8 aprobadas.
- La etiqueta anotada `v1.0.0` apunta a ese commit. El objeto de la etiqueta es `1049100ff284b83b7b3e35773d4ef11e18f2ba46`. No se creó GitHub Release desde este entorno. No se movió la etiqueta para la documentación posterior.

## Comprobado en la fase 05

- Proveedor: Gemini, modelo `gemini-3.5-flash-lite`. La página oficial de precios consultada el 2026-11-30 indica entrada y salida gratuitas para ese modelo. No se activó facturación ni otro proveedor.
- La llamada usa `generateContent` con function calling. Una prueba real devolvió creatinas del catálogo, con precios publicados y existencia `unknown`. El modelo dijo que esa existencia no está confirmada.
- Respuestas del proveedor con `providerCalls` informado: 13 en total, repartidas en cinco respuestas (1, 3, 3, 3 y 3). Tres solicitudes anteriores llegaron al proveedor y terminaron en HTTP 409 antes de devolver ese contador. No hubo HTTP 429.
- Quedaron persistidos 5 eventos `ai_response_generated`, 8 `inquiry_received`, 1 `handoff_requested`, 1 `seller_assigned` y 1 `first_human_response`.
- Recuperación de conocimiento: búsqueda textual de PostgreSQL. No se generaron embeddings. Sigue la columna `vector(1536)`. Hay un documento institucional publicado.
- Playwright recorrió la solicitud humana, la bandeja, la respuesta del empleado y la devolución a la IA sin llamar a Gemini. La actualización comprobada es el refresco periódico; la suscripción Realtime está conectada en la pantalla, pero esta prueba no aisló el evento de websocket.
- La prueba integral de pedido, venta y pago quedó pendiente al cerrar la fase 05 y se ejecutó en la fase 06.

## Resultados literales

| Comando                 | Resultado                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck`     | Código 0                                                                                                                                               |
| `npm run lint`          | Código 0 después de declarar los globales de Node en los scripts                                                                                       |
| `npm run test`          | 11 archivos, 63 pruebas, 0 fallos. Se añadieron 11 respecto de las 52 de la fase 07                                                                    |
| `npm run test:coverage` | Sentencias 85.70 % (1151/1343), ramas 69.32 % (696/1004), funciones 89.95 % (394/438), líneas 92.33 % (1084/1174). Partía de líneas 31.61 % (367/1161) |
| `npm run test:e2e`      | 8 pruebas, 0 fallos, 11.0 s                                                                                                                            |
| `npm run build`         | Índice 241.90 kB, gzip 74.64 kB. Supabase 217.49 kB, gzip 56.22 kB. Gráfico diferido 416.62 kB, gzip 118.59 kB. CSS 14.18 kB, gzip 3.83 kB             |

`npm run check` de la fase 07.1 terminó con código 0. La meta de líneas del 85 % quedó en 92.33 %. Ningún archivo medido quedó en 0 % de líneas. La línea 10 de `main.tsx`, el lanzamiento de un error si falta `#root`, sigue sin ejecutarse. El LCOV cubre frontend y `shared`. Las Edge Functions y PostgreSQL no tienen cobertura medida. SonarQube Cloud no tiene un resultado leído.

Líneas por módulo: admin 98.66 % (147/149), asistente comercial 92.31 % (60/65), autenticación 90.51 % (124/137), carrito 87.88 % (29/33), catálogo 81.25 % (65/80), conversaciones 92.86 % (39/42), bandeja 90.32 % (28/31), conocimiento 73.53 % (25/34), marketing 91.46 % (75/82), pedidos 100 % (32/32), consulta administrativa 80.95 % (17/21), supervisión 96.55 % (28/29), `shared/src/ai` 90.48 % (114/126), `shared/src/catalog` 91.25 % (73/80).

## Bloqueos

- El correo de ejemplo.com fue rechazado por Supabase y el envío público quedó limitado. Las cuentas de prueba se aprovisionaron por SQL, con correo ya confirmado. El flujo público de confirmación no se recorrió de punta a punta.
- `claim_initial_administrator` ya se usó para la cuenta de prueba. El alta de una persona real queda en `private.grant_administrator` y requiere su correo, no su contraseña. No se retiró el único administrador activo.
- Al cerrar la fase que escribió este bloqueo, el análisis de SonarQube Cloud todavía no tenía un resultado leído. Ese bloqueo quedó superado: el cierre de v1.0.0 leyó el Quality Gate OK del commit `0bf604d` el 2026-11-30T19:53:30Z. No se borra la frase original; se precisa su fecha.

## Corrección local del 2026-12-03

Estas cifras son de esta computadora. No sustituyen las del 2026-11-30 ni un análisis de SonarQube.

- Node.js 24.15.0, npm 11.12.1, Git 2.53.0 y PowerShell 5.1. El aviso `Unknown env config "devdir"` se reproduce en cada llamada a npm. No hay `.npmrc` en el repositorio. CI sigue en Node.js 26.
- La ruta `/admin/productos`, sola, mostró el encabezado en 760 ms. El fallo de la suite venía del bucle que acumulaba renderizados y superaba el segundo de `findByRole`. No era un encabezado ausente.
- `npm run check` terminó con código 0. Vitest: 14 archivos, 112 pruebas, 0 fallos. Líneas 93.1 % (1444/1551), sentencias 87.29 % (1553/1779), ramas 72.83 % (1051/1443), funciones 91.66 % (473/516).
- `npm run build` terminó con código 0. Índice 241.98 kB, gzip 74.68 kB. Supabase 217.49 kB, gzip 56.22 kB.
- Playwright de extremo a extremo no se ejecutó. La configuración carga credenciales de prueba y `handoff.spec.ts` escribe conversaciones. Las cinco pruebas públicas quedan pendientes de una corrida que no arrastre esas credenciales.
- La migración `20261203180000_public_catalog_filters.sql` se aplicó el 2026-12-03 en `nutriland-ai` (`kcqnainnntrnmyoqvyna`), producción. `assistant` se redesplegó ese día como versión 16.
- 16 diagramas Mermaid parsearon con Mermaid 11. No se exportó SVG de esos diagramas.
- Los 29 mockups tienen SVG y PNG. No se añadieron capturas autenticadas.

## Cierre publicado de v1.0.1

El Pull Request #3 se fusionó el 2026-12-03T23:26:50Z. El commit de fusión es `825b56c2c1883320740abafaa6ab937d657f0e69`. Su segundo padre es `e847840` y el árbol no difiere de ese commit. `origin/main` quedó en ese SHA. La etiqueta `v1.0.0` sigue en `0bf604d`.

Vercel informó `Deployment has completed` sobre `825b56c` a las 23:27:29Z. https://nutriland-ai.vercel.app/ respondió HTTP 200, con HSTS y `Last-Modified` 23:28:03Z. El paquete público contiene el texto de la corrección de filtros. El panel de Vercel pidió autenticación, así que la palabra Ready no se leyó en pantalla.

En el catálogo público se vieron 237 productos, 11 categorías y 34 marcas. Proteínas devolvió 86, Cbum 8, la combinación con la búsqueda «chocolate» devolvió 1 y el restablecimiento volvió a 237. El detalle mostró fotografía, S/ 12.00, precio regular S/ 14.00 y «Existencia no registrada». `/admin` redirigió a `/iniciar-sesion`. El tema oscuro y el ancho de 390 px se comprobaron. No hubo 401 en categorías ni marcas.

Supabase sigue en `kcqnainnntrnmyoqvyna`, con 28 migraciones coincidentes y sin pendientes. `assistant` sigue en la versión 16, ACTIVE y con JWT. No se hizo otra llamada a Gemini.

El Quality Gate de ese análisis de `main` está OK. Cobertura global 83.8 %, cobertura nueva 95.6 %, duplicidad global y nueva 0.0 %, fiabilidad, seguridad y mantenibilidad A, 0 bugs, 0 vulnerabilidades, 117 code smells, 0 security hotspots, deuda 607 min y 6210 líneas. Vitest de la corrección se conserva aparte: 112 pruebas, 0 fallos, líneas 93.10 %, sentencias 87.29 %, ramas 72.83 % y funciones 91.66 %.

GitHub Actions [47227398147](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/47227398147) terminó en éxito. Playwright aprobó. El workflow no define credenciales E2E, así que las 3 pruebas que las exigen se omiten y corren las 5 públicas. La etiqueta anotada `v1.0.1` apunta a `825b56c`.

## Diagnóstico del asistente — 2026-12-04

Producción sigue en `v1.0.1`. `assistant` versión 16 recibió, a las 2026-12-04T00:45:23Z, un `OPTIONS` desde Chrome y respondió HTTP 405. No hubo `POST` posterior ni una reserva en `private.ai_call_log` durante esa hora. La conversación nueva quedó `AI_ACTIVE`, con un mensaje de cliente, cero mensajes del asistente, cero herramientas y cero handoffs. La cuenta no es fixture. La llamada fixture anterior, hecha con Node a las 23:19:45Z, sí respondió HTTP 200.

La pantalla solo muestra el texto devuelto cuando hay handoff. Un fallo de invocación devolvía un texto local y la página lo descartaba. La rama `fix/v1.0.2-chatbot-cors` corrige el preflight y muestra el fallo. No está desplegada. `main` y `v1.0.1` no se movieron.

## Corrección local v1.0.2 — 2026-12-04

La causa del silencio en el navegador es el preflight. `assistant` versión 16 respondió HTTP 405 a `OPTIONS` desde `https://nutriland-ai.vercel.app`, sin cabeceras CORS, y Chrome no envió el `POST`. La llamada fixture de Node no pasa por ese preflight. En la rama, `OPTIONS` de un origen permitido responde 204 y un origen desconocido responde 403 sin reflejar el origen. El `POST` sigue exigiendo JWT. El modo `authenticated_customer` está en el código y no se activó en el secreto remoto. El límite horario sigue en 40.

`npm run check` terminó con código 0. Vitest en la corrida de cobertura: 15 archivos, 121 pruebas, 0 fallos. Sentencias 87.13 % (1740/1997), ramas 73.03 % (1211/1658), funciones 91.32 % (516/565), líneas 92.94 % (1607/1729). La corrida anterior de la corrección de filtros tenía 112 pruebas y líneas 93.10 % (1444/1551). El porcentaje de líneas baja porque el denominador creció con la interfaz; las líneas cubiertas suben de 1444 a 1607. No se excluyeron archivos ni se borraron pruebas.

Playwright ejecutó `tests/e2e/home.spec.ts`: 7 aprobadas. `handoff.spec.ts` no se ejecutó. Una lectura local con la cuenta fixture abrió `/cliente/asistente` y `/equipo/bandeja` sin enviar mensajes, sin crear conversaciones y sin asumir la cola. Las capturas están en `docs/14-diseno-ux-ui/capturas-implementacion/v102-local/`. El recorrido de dos sesiones en producción no se hizo. No hubo llamada a Gemini ni cambio de secretos.

## Cierre publicado de v1.0.2

El Pull Request #4 se fusionó el 2026-12-13. El commit de `main` es `3ad7c18fda4d7e5b391d871c22928557e19f69c3`. Sus padres son `825b56c` y `939fcb6`. La etiqueta anotada `v1.0.2` apunta a ese commit. `v1.0.1` sigue en `825b56c` y `v1.0.0` en `0bf604d`.

Vercel informó `Deployment has completed` sobre `3ad7c18`. https://nutriland-ai.vercel.app/ respondió HTTP 200 y el paquete público contiene «Hablar con una persona». El chatbot está en https://nutriland-ai.vercel.app/cliente/asistente y la bandeja en https://nutriland-ai.vercel.app/equipo/bandeja.

`assistant` sigue en la versión 18, ACTIVE y con JWT. `OPTIONS` desde el origen de producción respondió 204. Un origen desconocido respondió 403.

Hay una sola cuenta que no es fixture y tiene el rol `customer`. También tiene el rol `administrator`. No se modificó `AI_ALLOWED_EMAILS` porque el propietario no confirmó todavía esa incorporación. El límite horario sigue en 40.

El 2026-12-13, con cuentas fixture, el dominio público mostró una respuesta de Gemini con precio del catálogo y existencia no confirmada. Dos `POST` a `assistant` respondieron 200 y no hubo fallo CORS. La solicitud humana apareció en la bandeja, el empleado respondió, el cliente recibió el mensaje y el conteo de respuestas del asistente no aumentó durante la atención humana. Al devolver el control, la conversación quedó en «Atención por IA». Las capturas están en `docs/14-diseno-ux-ui/capturas-implementacion/v102-produccion/`. No muestran correos.

GitHub Actions [49173893562](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/49173893562) terminó en éxito. El Quality Gate de `main` está OK. Cobertura global 83.6 % y cobertura nueva 83.4 %. Duplicación nueva 0.0 %.

## Cierre publicado de v1.0.3

El Pull Request #5 se fusionó el 2026-12-14T01:46:41Z. El commit de `main` es `4343bf36a8cee8afb34070c12684dc10af7ee4e0`. Sus padres son `3ad7c18` y `b4d160a`. `git diff` entre `b4d160a` y ese commit no mostró diferencias. `origin/develop` avanzó en avance rápido de `5810518` a `4343bf3`. La etiqueta anotada `v1.0.3` apunta a `4343bf3`. El objeto de la etiqueta es `e7b4b9f39642f2d1f5cdc3572813285d5ab15199`. `v1.0.2` sigue en `3ad7c18`, `v1.0.1` en `825b56c` y `v1.0.0` en `0bf604d`.

Vercel informó `Deployment has completed` sobre `4343bf3` a las 2026-12-14T01:47:12Z. El enlace del estado es https://vercel.com/plandetesis/nutriland-ai/CX4TG8WWu9QgHJ6aMmvYVjbtvzkc. https://nutriland-ai.vercel.app/ respondió HTTP 200, servidor Vercel, HSTS y `Last-Modified` Mon, 14 Dec 2026 01:47:56 GMT. El paquete `AssistantPage-vnBEbn2b.js` contiene «Esta conversación la atiende una persona».

GitHub Actions [49193944817](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/49193944817) terminó en éxito. Calidad terminó a las 2026-12-14T01:48:17Z y Extremo a extremo a las 2026-12-14T01:47:22Z. La anotación de Playwright dijo 5 aprobadas y 3 omitidas, 3.2 s.

El Quality Gate del análisis `7e85e72f-f316-416e-a14f-9f339a8c6f23`, revisión `4343bf3`, 2026-12-14T01:47:35Z, está OK. Cobertura global 83.8 %. Cobertura nueva 95.9 %. Duplicidad global y nueva 0.0 %. Calificaciones nuevas 1. Bugs 0. Vulnerabilidades 0. Code smells 127 y nuevos 0. Hotspots 0, revisados 100 %. Deuda 693 minutos. Líneas 6781. Líneas nuevas 189. Estas cifras son del análisis de `main`.

`npx.cmd --yes supabase@3.4.0 functions list --project-ref kcqnainnntrnmyoqvyna` mostró solo `assistant`, versión 20, ACTIVE, `verify_jwt` verdadero, id `02d8b518-196d-41fc-8ab7-568465571d57`. No se redesplegó. OPTIONS desde el origen público respondió 204. Un origen desconocido respondió 403 `origin_not_allowed`. POST sin JWT respondió 401. `AI_ALLOWED_EMAILS` sigue en 2026-11-30T11:36:15.137Z. `AI_ADDITIONAL_ALLOWED_EMAILS` sigue en 2026-12-14T00:07:15.106Z. `GEMINI_API_KEY` sigue en 2026-11-30T08:49:26.140Z. No se leyeron los valores ni se modificaron. No existe `AI_ACCESS_MODE`. El correo `74020389@continental.edu.pe` sigue autorizado por la lista adicional no modificada. No se inició su sesión.

En el navegador de producción, la conversación fixture `1ffc933d-bce8-422a-9a9a-6955b6349b51` recibió la respuesta del empleado. El mensaje posterior durante la atención humana no mostró «No se pudo enviar el mensaje.», limpió el borrador y no llamó a `assistant`. Luego volvió a la IA. La pregunta de creatina de 300 g respondió HTTP 200, `providerCalls` 2, precios S/ 149 y S/ 139, y existencia no confirmada. No se creó un pedido. No se observó un websocket distinto del refresco.

La pestaña del navegador estaba en https://nutriland-ai.vercel.app/iniciar-sesion. Quedan pendientes el asistente personal, `/admin` y marketing. Enlaces: https://nutriland-ai.vercel.app/iniciar-sesion, https://nutriland-ai.vercel.app/cliente/asistente y https://nutriland-ai.vercel.app/admin.

Aprobación estricta recalculada: 12 / 38 = 31.6 %. Cobertura de verificación: 27 / 38 = 71.1 %. No se declara el 100 % funcional. Siguen abiertos DEF-004, DEF-006 y DEF-007. Siguen pendientes los 40 artículos, las matrices bibliográfica y de operacionalización validadas, la ficha de observación validada, el BPMN AS-IS, la intervención metodológica, el Anexo 7, el pretest, el postest, la muestra, el análisis estadístico, la tesis y el artículo científico.
