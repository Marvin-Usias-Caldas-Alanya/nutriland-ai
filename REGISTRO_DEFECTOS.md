# Registro de defectos — auditoría del 2026-12-13, cierre 015.4 el 2026-12-14

Versión observada: v1.0.3. Commit desplegado: `4343bf36a8cee8afb34070c12684dc10af7ee4e0`. Entorno: https://nutriland-ai.vercel.app/. El Pull Request #5 está fusionado. La etiqueta anotada `v1.0.3` apunta a ese commit. `v1.0.2` sigue en `3ad7c18`.

DEF-001 y DEF-002 quedaron cerrados en el sitio publicado. DEF-003 y DEF-005 quedaron cerrados con la publicación. DEF-004, DEF-006 y DEF-007 siguen abiertos.

| Severidad | Abiertos en el sitio publicado | Cerrados |
| --------- | -----------------------------: | -------: |
| P0        |                              0 |        0 |
| P1        |                              0 |        0 |
| P2        |                              0 |        3 |
| P3        |                              3 |        1 |

`AI_ALLOWED_EMAILS` no se sobrescribe. El correo del propietario se autoriza en `AI_ADDITIONAL_ALLOWED_EMAILS`. El acceso público de esa cuenta se comprueba después del despliegue autorizado.

## DEF-001 — P2

**Descripción.** Durante la atención humana, el mensaje del cliente se guarda y la pantalla dice que no se pudo enviar.

**Pasos.** En producción, con la cuenta cliente fixture, pedir atención humana, esperar a que el empleado tome la conversación y enviar otro mensaje.

**Esperado.** El mensaje queda visible y el aviso dice que el asistente no responde mientras atiende una persona.

**Observado.** El mensaje «Durante atencion humana no debe responder Gemini.» quedó en `messages` a las 2026-12-13T23:16:18Z. No hubo respuesta del asistente. La pantalla mostró «No se pudo enviar el mensaje.» y dejó el texto en el borrador. Evidencia: `auditoria-015-evidencias/12-bloqueo-ia.png`.

**Causa.** `sendCustomerMessage` guarda el mensaje y después invoca `assistant`. Si esa invocación falla, la página trata todo el envío como fallido. En esta corrida no se capturó el código HTTP de esa invocación concreta. Las otras seis invocaciones respondieron 200.

**Impacto.** El cliente puede repetir el mensaje. No reabre a Gemini durante `HUMAN_ACTIVE`.

**Estado 015.1.** Reproducido en producción: el mensaje «Mensaje durante atencion humana 015.1.» se guardó y la pantalla volvió a mostrar el fallo y el borrador. En la rama local, si la conversación ya está en atención humana, la página solo registra el mensaje, limpia el borrador y muestra el aviso de bloqueo. Si la invocación falla y el estado ya es `HUMAN_ACTIVE` o `ASSIGNED`, el servicio devuelve el bloqueo en lugar del error de envío. La prueba de pantalla cubre ese caso. No está desplegado.

**Estado 015.4.** Cerrado en producción. Conversación fixture `1ffc933d-bce8-422a-9a9a-6955b6349b51`. El empleado respondió, el cliente vio la respuesta y envió «Mensaje durante atencion humana FIXTURE-0154-1797213185425.» La pantalla mostró el aviso de atención humana, limpió el borrador y no mostró «No se pudo enviar el mensaje.». El navegador no envió POST a `assistant` durante ese envío. Después la conversación volvió a la IA. Evidencia: `auditoria-015-evidencias/0154-def001-hilo.png`.

## DEF-002 — P2

**Descripción.** Gemini dice que hay proteínas «disponibles» cuando la existencia no está confirmada.

**Pasos.** Preguntar en el asistente público por proteína y un precio publicado.

**Esperado.** El precio sale del catálogo y la existencia desconocida no se presenta como disponibilidad.

**Observado.** La respuesta persistida dice «opciones de proteína disponibles» y, en cada producto, «Disponibilidad: no está confirmada». Precios S/ 279.00 y regular S/ 299.00.

**Causa.** El modelo redacta disponibilidad a partir de resultados de catálogo cuyo estado es `unknown`.

**Impacto.** En la sustentación puede interpretarse que hay stock.

**Estado 015.1.** No se volvió a llamar a Gemini para repetir la frase. En la rama local, cuando una herramienta devuelve existencia `unknown`, el texto del modelo sustituye «disponible» o «disponibles» por «en el catálogo», salvo que vaya precedido de «no», «unidades» o «herramientas». Dos pruebas unitarias cubren el caso observado y la conservación de «unidades disponibles» en el aviso. No está desplegado.

**Estado 015.4.** Cerrado en producción. Una pregunta fixture sobre creatinas de 300 g respondió HTTP 200, con `providerCalls` 2 y un solo POST del navegador. El texto listó Gat Sport a S/ 149 y Gaspari Nutrition a S/ 139, dijo «No está confirmada» y las tarjetas dijeron «Existencia no registrada». No usó «disponibles» como stock confirmado. Evidencia: `auditoria-015-evidencias/0154-def002.json`.

## DEF-003 — P2

**Descripción.** La prueba de extremo a extremo del handoff no encuentra el botón actual.

**Pasos.** Ejecutar `npx playwright test` en local, con las cuentas fixture.

**Esperado.** `handoff.spec.ts` completa el recorrido.

**Observado.** El 2026-12-13 falló a los 30 segundos. Busca «Quiero hablar con una persona». La interfaz usa «Hablar con una persona». Las otras 7 pruebas de `home.spec.ts` pasaron.

**Causa.** El texto del botón cambió en v1.0.2 y la prueba no.

**Impacto.** La suite local no protege el handoff. En CI esas pruebas se omiten porque no hay credenciales, así que Actions puede quedar en verde sin ejecutar este caso.

**Estado 015.1.** Cerrado en la rama local. La prueba busca «Hablar con una persona», «Solicitud enviada», «No hay un tiempo de espera confirmado» y «En espera de un empleado». Mantiene la exigencia de que el cliente vea «Te atiende el equipo de prueba.» Playwright local: 8 aprobadas, 0 fallidas. No se eliminó ninguna prueba.

**Estado 015.4.** Sigue cerrado. El selector está en el commit publicado. En GitHub Actions de `main`, Playwright informó 5 aprobadas y 3 omitidas por falta de credenciales. La prueba con credenciales no corre en esa acción.

## DEF-004 — P3

**Descripción.** El nombre importado «BUM ITHOLATE PTROTEIN» aparece en la respuesta.

**Observado.** La primera respuesta y la respuesta posterior al retorno usan `PTROTEIN`. Otra respuesta de la misma sesión escribió `PROTEIN`. El texto sale del catálogo, no de un producto inventado.

**Impacto.** Visual. No cambia el precio ni la existencia.

**Estado 015.1.** Abierto. No se cambió el nombre comercial.

**Estado 015.4.** Abierto. Sigue siendo una grafía de la fuente importada. No se modificó el catálogo comercial.

## DEF-005 — P3

**Descripción.** `package.json` y SonarQube dicen 1.0.1 mientras la etiqueta es v1.0.2.

**Observado.** El análisis de Sonar del commit `3ad7c18` tiene `projectVersion` `1.0.1`. La etiqueta Git `v1.0.2` apunta a ese commit.

**Impacto.** Confunde la versión en el informe de calidad. No cambia el sitio publicado.

**Estado 015.1.** Abierto. No se cambió `package.json` y no se movió la etiqueta.

**Estado 015.4.** Cerrado. El análisis de `main` sobre `4343bf3` informa `projectVersion` 1.0.3. La etiqueta `v1.0.3` apunta a ese commit. `v1.0.2` no se movió.

## DEF-006 — P3

**Descripción.** La bandeja acumula solicitudes fixture sin cerrar.

**Observado.** 17 conversaciones `HUMAN_ACTIVE`, 4 `QUEUED` y 21 tarjetas visibles en la cola. Varias solo muestran «El cliente solicitó atención de una persona.» La segunda toma de esta auditoría no era la conversación fixture y se devolvió a la IA.

**Impacto.** Un empleado puede abrir una conversación equivocada si elige por el motivo genérico.

**Estado 015.1.** Abierto. No se borró ninguna conversación. El conteo final es 30 `AI_ACTIVE`, 17 `HUMAN_ACTIVE`, 3 `QUEUED` y 3 `RESOLVED`. La conversación obligatoria fixture se resolvió. La conversación de Playwright se devolvió a la IA después de comprobar que seguía en atención humana.

**Estado 015.4.** Abierto. La bandeja mostró 21 tarjetas. Se devolvió a la IA solo la conversación fixture tomada, `1ffc933d-bce8-422a-9a9a-6955b6349b51`. No se borró ninguna. Durante la identificación se creó otra solicitud fixture con el mismo texto y no se tomó, porque el mensaje no es visible antes de la asignación. Esa solicitud no se eliminó.

## DEF-007 — P3

**Descripción.** `npm audit` informa una vulnerabilidad baja de desarrollo.

**Observado.** `minimatch` 11.0.6–11.0.9, GHSA-3924-r96c-gp9w. El audit de dependencias de producción devolvió 0.

**Impacto.** No se demostró un abuso en la aplicación publicada.

**Estado 015.1.** Abierto y no aplicado. `minimatch` instalado es 11.0.9, solo en desarrollo. El audit de producción sigue en 0. La corrección que ofrece npm cambiaría el árbol de dependencias de desarrollo por una vulnerabilidad baja de caché de globs. No es necesaria para el sitio publicado y no se ejecutó `npm audit fix`.

**Estado 015.4.** Abierto. No se ejecutó `npm audit fix` y no se repitió el audit. Sigue el resultado de 015.1.
