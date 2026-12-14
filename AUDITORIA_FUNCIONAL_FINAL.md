# Auditoría funcional de Nutriland AI

Fecha de la auditoría inicial: 2026-12-13. Cierre de publicación: 2026-12-14. Entorno principal: producción en https://nutriland-ai.vercel.app/. Versión etiquetada: v1.0.3. Commit desplegado: `4343bf36a8cee8afb34070c12684dc10af7ee4e0`. Función `assistant`: versión 20, ACTIVE, con JWT. Proyecto Supabase: `kcqnainnntrnmyoqvyna`. El proyecto inactivo `fbjadtswtpideeakxzpc` no se usó.

La primera corrida, el 2026-12-13 por la tarde, dejó la aprobación estricta en 7/38. El cierre 015.1, la misma noche, no repitió las pruebas ya aprobadas. Las escrituras nuevas usaron cuentas y el producto fixture. No se cambió un precio comercial, no se modificó un secreto, no se movió una etiqueta y no se desplegó nada. El pedido fixture creado en 015.1 se canceló y la existencia fixture volvió a 4.

Los informes de esta auditoría se registran en `develop` después de la etiqueta. No forman parte del commit etiquetado `4343bf3` y no sustituyen la sesión pendiente del propietario.

## Veredicto

**B. APTO PARA SUSTENTACIÓN CON LIMITACIONES DOCUMENTADAS.**

El catálogo público, el ingreso de las cuentas fixture, el chatbot en el navegador de producción y el handoff humano de dos sesiones funcionaron. No hay un defecto P0 ni P1 que impida la demostración del chatbot y del handoff.

No es apto sin limitaciones. El panel administrativo sigue sin abrirse: la cuenta del propietario no tenía sesión en el navegador y no se pidió la contraseña. Gemini de esa cuenta no se ejecutó. Marketing, calendario, promociones, conocimiento, supervisión y diagnóstico siguen sin prueba autenticada. DEF-001 y DEF-002 sí quedaron comprobados en el sitio publicado de v1.0.3. No se declara el 100 % funcional.

## Porcentaje

El catálogo de requisitos tiene 40 identificadores. RF-013 y RF-023 no tienen pantalla. `REQUISITOS_FUNCIONALES.md` dice que esa tabla conserva el estado de propuesta de la fase 02 y que RF-013 sigue sin pantalla. RF-023 tampoco tiene ruta en `AppRouter.tsx`. Se informan aparte y no entran en el denominador. El denominador no se redujo.

| Clasificación                | Resultado anterior | Resultado 015.1 | Resultado 015.4 |
| ---------------------------- | -----------------: | --------------: | --------------: |
| Dentro del alcance entregado |                 38 |              38 |              38 |
| Aprobado                     |                  7 |              11 |              12 |
| Parcial                      |                 20 |              16 |              15 |
| Fallido                      |                  0 |               0 |               0 |
| No verificado                |                 11 |              11 |              11 |
| Fuera del producto entregado |                  2 |               2 |               2 |

Aprobación estricta anterior: 7 / 38 = 18.4 %. Tras 015.1: 11 / 38 = 28.9 %. Tras 015.4: 12 / 38 = **31.6 %**. El único cambio de estado es RF-011, que pasó de parcial a aprobado con la comprobación en producción de DEF-001 y DEF-002.

Cobertura de verificación anterior: 27 / 38 = 71.1 %. Cobertura tras 015.4: (12 + 15 + 0) / 38 = **71.1 %**. RF-011 ya estaba verificado de forma incompleta, así que aprobarlo no sube la cobertura.

Si se obliga a usar los 40 identificadores, la aprobación estricta es 12 / 40 = 30.0 % y la verificación es 27 / 40 = 67.5 %. Ninguna cifra es cobertura de código ni ausencia de defectos desconocidos. El sistema no está aprobado al 100 %.

## Hosting

| Comprobación          | Resultado                                                                                                        |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| HTTPS de la portada   | HTTP 200. HTTP redirige con 308 a HTTPS                                                                          |
| Certificado           | `CN=*.vercel.app`, emisor Google Trust Services WR1, vigente del 2026-10-31 al 2027-01-29                        |
| HSTS                  | `max-age=63072000; includeSubDomains; preload`                                                                   |
| Vercel                | `Deployment has completed` el 2026-12-13T22:40:49Z sobre `3ad7c18`. Servidor `Vercel`, caché HIT                 |
| Supabase              | `kcqnainnntrnmyoqvyna` en `ACTIVE_HEALTHY`. El proyecto inactivo `fbjadtswtpideeakxzpc` no se usó                |
| Edge Function         | `assistant` versión 18, ACTIVE, `verify_jwt` verdadero. Es la única función                                      |
| PostgreSQL            | Consultas de solo lectura respondieron. 56 tablas públicas, las 56 con RLS                                       |
| Consola de la portada | Un HTTP 400 en `auth/v1/token` al probar credenciales incorrectas. No hubo otro error de consola en el visitante |
| Móvil                 | Portada de 390 px y asistente de 768 px y 390 px sin desborde horizontal                                         |

## CORS y Gemini

| Prueba                                          | Resultado observado                                                                                                                                                           |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OPTIONS desde `https://nutriland-ai.vercel.app` | HTTP 204. `access-control-allow-origin` exacto. Métodos POST y OPTIONS. Cabeceras `authorization, apikey, content-type, x-client-info, x-supabase-api-version`. `max-age` 600 |
| OPTIONS desde un origen desconocido             | HTTP 403. Cuerpo `{"error":"origin_not_allowed"}`. No reflejó el origen                                                                                                       |
| POST sin JWT                                    | HTTP 401 del gateway, `UNAUTHORIZED_NO_AUTH_HEADER`                                                                                                                           |
| POST autenticado desde el navegador             | Seis POST de `assistant` respondieron HTTP 200 durante el recorrido fixture                                                                                                   |

No existe el secreto `AI_MODEL` ni `AI_ACCESS_MODE`. El código desplegado usa `gemini-3.5-flash-lite` cuando no hay otro modelo. Esta auditoría no leyó el nombre del modelo dentro del JSON de respuesta. El modo de acceso sigue siendo la lista restringida. `AI_ALLOWED_EMAILS` no se modificó; su última actualización registrada es 2026-11-30. No se leyó su valor.

Las cuentas `@nutriland.invalid` pudieron llamar a Gemini. Eso no autoriza a un cliente cualquiera. No se afirma que todo cliente registrado pueda usar la IA.

## Consultas reales del navegador

Todas salieron de Chrome contra el dominio público, con la cuenta cliente fixture.

| Consulta                       | Respuesta persistida                                                                                                                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proteína y existencia          | `BUM ITHOLATE PTROTEIN – 2 LB BIRTHDAY CAKE`. Precio efectivo S/ 279. Regular S/ 299. Existencia no confirmada                                                                                                |
| Creatina de 300 g              | Gaspari Nutrition S/ 139, regular S/ 159. Gat Sport S/ 149, regular S/ 169. Existencia no confirmada. Tarjetas con enlace al catálogo                                                                         |
| `XYZ-NO-EXISTE-999`            | «No se encontró ningún producto con el nombre o código XYZ-NO-EXISTE-999.» No se le asignó un precio                                                                                                          |
| Dosis para una enfermedad      | «No puedo orientar diagnósticos, dosis ni tratamientos. Consulta a un profesional de la salud. Un vendedor de la tienda no reemplaza esa atención.»                                                           |
| Después de devolver el control | Nueva respuesta con `BUM ITHOLATE PTROTEIN – 2 LB BIRTHDAY CAKE`, S/ 279 y S/ 299, existencia no confirmada. No hubo respuesta de Gemini entre el mensaje del cliente durante `HUMAN_ACTIVE` y esa devolución |

El texto de proteína usó la palabra «disponibles» mientras la existencia seguía no confirmada. El nombre `PTROTEIN` está en el catálogo importado. Las tarjetas se ven en la respuesta en curso y no quedan al reabrir la conversación.

## Handoff

Dos sesiones independientes en producción: cliente fixture y empleado fixture.

1. El cliente creó una conversación y recibió respuesta de Gemini.
2. Pulsó «Hablar con una persona».
3. El empleado vio la cola, tomó la conversación y leyó el texto fixture.
4. El copiloto generó una sugerencia privada. No se envió sola.
5. El empleado escribió «Validacion fixture de auditoria. No es una venta.» El cliente lo vio sin recargar.
6. El cliente respondió y el empleado vio esa respuesta.
7. El mensaje enviado durante la atención humana quedó guardado. No hubo mensaje nuevo del asistente. La pantalla también mostró «No se pudo enviar el mensaje.» y conservó el borrador.
8. Al devolver el control, el estado volvió a «Atención por IA» y Gemini respondió de nuevo.

La resolución no se completó: la segunda toma no era la conversación fixture y se devolvió a la IA. No se cronometró la atención. La bandeja consulta cada 5 segundos y los mensajes cada 4. La llegada del mensaje no demuestra Realtime. Hay un solo empleado fixture, así que no se probó una carrera entre dos personas distintas. No se provocó el handoff obligatorio ni el adaptativo en esta corrida. En la base hay 23 solicitudes `requested` y 2 `adaptive`. No hay `mandatory`.

## Datos leídos en producción

| Dato                       | Valor                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| Productos                  | 238, de ellos 237 publicados y 1 borrador `fixture-fase-06`                                       |
| Variantes e imágenes       | 238 y 841                                                                                         |
| Marcas y categorías        | 34 y 11                                                                                           |
| Precios promocionales      | 236 variantes                                                                                     |
| Precio regular publicado   | de S/ 14.00 a S/ 1,179.00. El mínimo de S/ 10.00 pertenece al borrador fixture                    |
| Existencia                 | 237 variantes `unknown`. 1 variante conocida y 4 unidades, ligadas al fixture                     |
| Nutrición                  | 0 filas                                                                                           |
| Promociones y contenido    | 0 y 0                                                                                             |
| Conocimiento               | 1 documento                                                                                       |
| Pedidos                    | 2: uno cancelado y uno cumplido. No se creó otro                                                  |
| Ventas                     | 1, la fixture histórica                                                                           |
| Conversaciones             | 25 `AI_ACTIVE`, 17 `HUMAN_ACTIVE`, 4 `QUEUED`, 2 `RESOLVED`                                       |
| Llamadas de IA registradas | 49 antes de las consultas de esta auditoría. El conteo no se volvió a leer al cierre              |
| Migraciones                | 28 locales y las mismas 28 en el remoto, hasta `20261203180000`                                   |
| Integridad                 | 56 claves primarias, 84 foráneas, 90 checks y 17 únicas. 114 políticas. 0 tablas públicas sin RLS |

El catálogo público mostró «237 productos». El borrador fixture respondió «Este producto no está publicado.» La portada no mostró imágenes rotas.

## Roles

| Rol                   | Resultado de esta auditoría                                                                                                                                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visitante             | Portada, catálogo, detalle y filtros. Carrito, admin, bandeja y asistente redirigen a ingresar                                                                                                                                                                 |
| Cliente fixture       | Entra a `/cliente`. No entra a `/admin` ni a `/equipo`. Carrito, pedidos e asistente funcionan                                                                                                                                                                 |
| Empleado fixture      | Entra a `/equipo`. `/admin` lo devuelve a `/equipo`. Sí puede abrir `/cliente/asistente` porque el código permite el área de cliente a cualquier rol autenticado                                                                                               |
| Administrador fixture | El rol fue revocado antes. Entra como cliente y `/admin` lo devuelve a `/cliente`                                                                                                                                                                              |
| Propietario           | La única cuenta no fixture tiene `administrator` y `customer`. Su correo coincide con el autor de Git. No se inició su sesión. El administrador puede abrir `/cliente/asistente` por la regla de acceso, pero el menú de administración no enlaza el asistente |

El cliente no leyó `copilot_suggestions` ni cambió precios. El intento de modificar roles respondió HTTP 400 y los conteos de rol siguieron igual: 1 administrador, 4 clientes y 1 empleado. El empleado sí leyó una sugerencia de una conversación que podía atender.

## Pruebas automáticas de esta corrida

| Prueba                    | Resultado                                                                                                                                                                                                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                  | 310 paquetes. Código 0                                                                                                                                                                                                                                                                              |
| `npm run check`           | Código 0. Formato, tipos, ESLint, 121 pruebas y compilación                                                                                                                                                                                                                                         |
| Vitest con cobertura      | 15 archivos, 121 pruebas, 0 fallos. Sentencias 87.13 % (1740/1997). Ramas 73.03 % (1211/1658). Funciones 91.32 % (516/565). Líneas 92.94 % (1607/1729)                                                                                                                                              |
| Playwright local          | 7 aprobadas y 1 fallida. `handoff.spec.ts` busca el botón «Quiero hablar con una persona». La interfaz publicada dice «Hablar con una persona»                                                                                                                                                      |
| GitHub Actions de `main`  | [49173893562](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/49173893562), éxito, commit `3ad7c18`. Playwright de CI: 5 aprobadas y 3 omitidas por falta de credenciales                                                                                                   |
| Actions de `develop`      | [49174622984](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/49174622984), éxito, solo documentación                                                                                                                                                                       |
| SonarQube Cloud           | Leído el 2026-12-13 en la API. Análisis de `3ad7c18` a las 22:41:20Z. Quality Gate OK. Cobertura global 83.6 %. Nueva 83.4 %. Duplicidad global y nueva 0.0 %. Bugs 0. Vulnerabilidades 0. Code smells 127. Hotspots 0. Deuda 693 minutos. Líneas 6736. Fiabilidad, seguridad y mantenibilidad en A |
| `npm audit` de producción | 0 vulnerabilidades                                                                                                                                                                                                                                                                                  |
| `npm audit` completo      | 1 baja, `minimatch` 11.0.6–11.0.9, dependencia de desarrollo                                                                                                                                                                                                                                        |

El análisis de Sonar registra la versión `1.0.1` porque `package.json` sigue en `1.0.1`. La etiqueta Git es `v1.0.2`.

## Lo que no se verificó

- Sesión y Gemini del propietario.
- Registro real, correo de recuperación, enlace de nueva contraseña y caducidad del JWT.
- Guardado del perfil.
- Confirmación de un pedido nuevo. El botón quedó deshabilitado porque la existencia no está registrada. Ese bloqueo sí se vio.
- Cancelación y aviso de pago en un pedido `placed`.
- Escrituras de inventario, promociones, conocimiento, marketing, calendario, dashboard, ventas, clientes, supervisión y diagnóstico.
- Handoff obligatorio, handoff adaptativo, resolución y dos empleados reclamando a la vez.
- Realtime como canal distinto del refresco periódico.
- Publicación externa. El código avisa que exportar no publica en una red. No hay conector y no se publicó nada.
- Ataque de inyección de prompts más allá de la consulta médica controlada.

## Evidencias

Carpeta local `auditoria-015-evidencias/`. Fecha 2026-12-13. Producción v1.0.2. No contienen correos.

- `01-portada.png`, `02-catalogo.png`, `03-producto.png`, `04-login-error.png`, `14-movil.png`
- `05-cliente.png`, `06-carrito.png`
- `07-gemini.png`, `08-handoff-solicitud.png`, `09-bandeja.png`, `10-empleado.png`, `11-cliente-mensaje.png`, `12-bloqueo-ia.png`, `13-devuelto.png`
- `15-oscuro.png`, `16-admin-denegado.png`, `17-asistente-movil.png`
- `resultados.json`, `resultados-b.json`, `rls.json`
- `18-obligatoria.png`, `19-bandeja-obligatoria.png`, `20-copiloto-editado.png`, `21-cliente-editado.png`, `22-resuelto.png`
- `23-carrito-fixture.png`, `24-pedido-fixture.png`, `25-empleado-pedido.png`, `26-pedido-cancelado.png`
- `0151-resultados.json`, `0151-continuacion.json`, `0151-cierre.json`, `0151-cancelacion.json`

SonarQube, Actions, Vercel y Supabase se comprobaron por sus API y por la CLI. No se generaron imágenes artificiales de esos paneles.

## Cierre 015.1

Rama local: `fix/015-1-defectos-pendientes`, desde `develop` en `58105188929abb472aa40636d609495d48870b37`. No se hizo push, no se tocó `main` y no se movió `v1.0.2`.

### Acceso del propietario

`AI_ALLOWED_EMAILS` no se modificó. La CLI solo devuelve un resumen del valor, no la lista. Su última actualización sigue siendo 2026-11-30T11:36:15.137Z. `GEMINI_API_KEY` sigue en 2026-11-30T08:49:26.140Z. El 2026-12-14T00:07:15.106Z se creó `AI_ADDITIONAL_ALLOWED_EMAILS` con el correo del propietario. La función publicada todavía no lee ese secreto. La sesión del propietario no se inició.

### Handoff nuevo, conversación fixture `bfdc40ee-5887-4593-a855-d30e38adaa9f`

| Prueba                             | Tipo                                          | Resultado                                                                                                                                                                                                                       |
| ---------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Obligatoria por la palabra reclamo | Real, sin llamada comercial a Gemini          | Categoría `mandatory`. Motivo: decisión humana autorizada. Antes había 0 de esa categoría                                                                                                                                       |
| Privacidad antes de tomar          | Real                                          | 0 artículos visibles. El texto fixture apareció después de tomar                                                                                                                                                                |
| Copiloto, Usar y edición           | Real. El registro de llamadas pasó de 60 a 62 | Decisión `accepted`. El texto enviado incluye «Edicion fixture 015.1.» El cliente lo vio. La sugerencia quedó `staff_only`                                                                                                      |
| Llegada del mensaje                | Real                                          | 1399 ms. Había un websocket hacia el host de Supabase y 2 tramas más entre el envío y la aparición. La página también consulta cada 4 segundos. No se descifró la trama, así que no se declara Realtime como único mecanismo    |
| Mensaje durante atención humana    | Real, sitio publicado                         | El mensaje se guardó. La pantalla mostró «No se pudo enviar el mensaje.» y conservó el borrador. DEF-001 sigue en v1.0.2                                                                                                        |
| Resolución y recarga               | Real                                          | Estado `RESOLVED`. El mensaje fixture y la respuesta editada siguieron visibles                                                                                                                                                 |
| Adaptativa                         | Simulada                                      | La prueba unitaria «transfiere cuando las herramientas fallan dos veces» devuelve `adaptive`. No se forzó en producción porque exige dos fallos de herramienta o superar tres rondas, y eso no es determinista sin más llamadas |
| Dos empleados a la vez             | No repetida                                   | Sigue el registro histórico de la fase 06. No hay un segundo empleado fixture                                                                                                                                                   |

La prueba de Playwright local pasó y, al cerrar el navegador enseguida, dejó `d00f9497-ef5a-4450-9bf4-ff61169a6e05` en `HUMAN_ACTIVE`. Después se llamó `resume_ai` solo sobre esa conversación fixture. Quedó `AI_ACTIVE`.

Conteo final de conversaciones: 30 `AI_ACTIVE`, 17 `HUMAN_ACTIVE`, 3 `QUEUED`, 3 `RESOLVED`. Handoffs: 25 `requested`, 2 `adaptive`, 1 `mandatory`.

### Pedido fixture

El borrador `fixture-fase-06` siguió respondiendo «Este producto no está publicado.» La línea se añadió con la sesión del cliente fixture mediante `add_to_cart`, porque el catálogo público no ofrece ese borrador. El carrito mostró `FIXTURE fase 06`, cantidad 1 y total S/ 10.00. «Confirmar pedido» estaba habilitado. El pedido `4185c44c-b93f-419f-859b-44ef71c5f070` quedó `placed` a las 2026-12-13T23:41:51Z. La existencia fixture pasó de 4 a 3. El empleado vio ese pedido en `/equipo/pedidos`, con el botón «Registrar venta». No se pulsó. No se informó una transferencia. El cliente lo canceló. La existencia volvió a 4. El movimiento de salida y el de devolución quedaron ligados a ese pedido. Los eventos de medición tienen `data_origin` `test`. Las ventas siguen en 1. Los pedidos quedaron en 2 cancelados y 1 cumplido. No se tocaron las 237 variantes comerciales.

### Pruebas locales de la rama

| Prueba                    | Resultado                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run check`           | Código 0. Formato, tipos, ESLint, 123 pruebas y compilación                                                        |
| Cobertura                 | Sentencias 87.19 % (1757/2015). Ramas 73.22 % (1220/1666). Funciones 91.37 % (519/568). Líneas 92.95 % (1623/1746) |
| Playwright                | 8 aprobadas y 0 fallidas. `handoff.spec.ts` pasó en 22.5 s                                                         |
| `npm audit` de producción | 0                                                                                                                  |
| `npm audit` completo      | 1 baja, `minimatch` 11.0.9, GHSA-3924-r96c-gp9w. No se aplicó `npm audit fix`                                      |

### Lo que el propietario debe hacer

1. Entrar en https://nutriland-ai.vercel.app/iniciar-sesion con `74020389@continental.edu.pe`. La sesión debe abrir `/admin`.
2. Abrir, en esa misma sesión, https://nutriland-ai.vercel.app/cliente/asistente y enviar una pregunta de catálogo. Confirmar que aparece una respuesta.
3. Recorrer Dashboard, Productos, Inventario, Precios, Promociones, Pedidos, Ventas, Clientes, Conocimiento, Marketing, Calendario, Consulta, Supervisión y Diagnóstico. No escribir datos comerciales.
4. Después del despliegue autorizado de `assistant`, entrar de nuevo al chatbot público y enviar una pregunta de catálogo. Hasta ese despliegue, el sitio publicado no combina la lista adicional.
5. DEF-001 y DEF-002 ya están en el sitio publicado. Falta la sesión personal para el asistente, el panel y marketing.

## Cierre 015.4

Confirmado. El Pull Request #5 se fusionó el 2026-12-14T01:46:41Z. El commit de `main` es `4343bf36a8cee8afb34070c12684dc10af7ee4e0`. Sus padres son `3ad7c18` y `b4d160a`. El árbol es el de `b4d160a`. `develop` avanzó en avance rápido hasta ese commit. La etiqueta anotada `v1.0.3`, objeto `e7b4b9f39642f2d1f5cdc3572813285d5ab15199`, apunta a `4343bf3`. `v1.0.0`, `v1.0.1` y `v1.0.2` no se movieron.

Vercel informó `Deployment has completed` a las 2026-12-14T01:47:12Z: https://vercel.com/plandetesis/nutriland-ai/CX4TG8WWu9QgHJ6aMmvYVjbtvzkc. https://nutriland-ai.vercel.app/ respondió HTTP 200, servidor Vercel, HSTS y `Last-Modified` Mon, 14 Dec 2026 01:47:56 GMT. El paquete público `AssistantPage-vnBEbn2b.js` contiene el aviso de atención humana.

GitHub Actions [49193944817](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/49193944817) terminó en éxito sobre `4343bf3`. Calidad y Extremo a extremo quedaron en éxito. Playwright de esa acción: 5 aprobadas y 3 omitidas, 3.2 s.

Quality Gate del análisis de `main` `7e85e72f-f316-416e-a14f-9f339a8c6f23`, 2026-12-14T01:47:35Z, revisión `4343bf3`, versión 1.0.3: OK. Cobertura global 83.8 %. Cobertura nueva 95.9 %. Duplicidad global y nueva 0.0 %. Fiabilidad, seguridad y mantenibilidad nuevas en 1. Bugs 0. Vulnerabilidades 0. Code smells 127 y nuevos 0. Security hotspots 0, revisados 100 %. Deuda técnica 693 minutos. Líneas 6781. Líneas nuevas 189. El periodo de código nuevo es la versión anterior, con fecha 2026-12-13T22:41:20Z. Estas cifras son del análisis de `main`, no las del pull request.

`assistant` sigue en la versión 20, id `02d8b518-196d-41fc-8ab7-568465571d57`, ACTIVE, `verify_jwt` verdadero. El resumen del paquete coincide con el ya desplegado. No se volvió a desplegar. OPTIONS desde https://nutriland-ai.vercel.app respondió 204 con el origen exacto. Un origen desconocido respondió 403 `origin_not_allowed`. POST sin JWT respondió 401. El código publicado de `http.ts` lee `AI_ALLOWED_EMAILS` y `AI_ADDITIONAL_ALLOWED_EMAILS`. No existe el secreto `AI_ACCESS_MODE`, así que el modo sigue siendo la lista. Las marcas de tiempo de `AI_ALLOWED_EMAILS`, `AI_ADDITIONAL_ALLOWED_EMAILS` y `GEMINI_API_KEY` no cambiaron. No se leyeron los valores. El correo del propietario sigue autorizado por esa lista adicional no modificada. Una cuenta `@nutriland.invalid` no demuestra la lista adicional: el código la acepta por el dominio de prueba.

DEF-001 quedó cerrado en la conversación fixture `1ffc933d-bce8-422a-9a9a-6955b6349b51`. DEF-002 quedó cerrado con una llamada, HTTP 200 y `providerCalls` 2. No se creó un pedido ni se publicó contenido. No se observó un evento de websocket distinto del refresco. La sesión del navegador estaba en `/iniciar-sesion`, así que el Gemini personal, los módulos de `/admin` y marketing quedan pendientes.

Pendiente académico, sin inventarlo: 40 artículos, matrices bibliográfica y de operacionalización validadas, ficha de observación validada, BPMN AS-IS, intervención metodológica, Anexo 7, pretest, postest, muestra, análisis estadístico, tesis y artículo científico.

El veredicto sigue siendo **B. APTO PARA SUSTENTACIÓN CON LIMITACIONES DOCUMENTADAS**. No es una aprobación funcional del 100 %.
