# Registro de cambios

El formato se inspira en Keep a Changelog. La aplicación publicada es la etiqueta `v1.0.3`, commit `4343bf36a8cee8afb34070c12684dc10af7ee4e0`. La etiqueta `v1.0.2` permanece en `3ad7c18fda4d7e5b391d871c22928557e19f69c3`. La etiqueta `v1.0.1` permanece en `825b56c2c1883320740abafaa6ab937d657f0e69`. La etiqueta `v1.0.0` permanece en `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`.

## [1.0.3] — 2026-12-14

Publicada en https://nutriland-ai.vercel.app/. El Pull Request #5 se fusionó en `4343bf36a8cee8afb34070c12684dc10af7ee4e0` el 2026-12-14T01:46:41Z. El árbol coincide con `b4d160a`. No mueve `v1.0.2`, `v1.0.1` ni `v1.0.0`. `AI_ALLOWED_EMAILS` no se sobrescribió. El límite horario sigue en 40.

### Corregido

- Durante la atención humana, el mensaje del cliente se registra y el aviso ya no dice que el envío falló.
- Si la existencia consultada es `unknown`, la respuesta no presenta esos productos como disponibles.
- La prueba de handoff usa el botón y los avisos reales, y sigue exigiendo que el cliente vea la respuesta del equipo.
- Gemini acepta un correo de `AI_ALLOWED_EMAILS` o de `AI_ADDITIONAL_ALLOWED_EMAILS`. Un correo ajeno a ambas listas sigue rechazado. El modo que abriría a cualquier cliente autenticado permanece apagado.
- `package.json`, el lockfile y `sonar.projectVersion` quedan en `1.0.3`.

### Verificado en local

- `npm ci` instaló 310 paquetes.
- `npm run check` terminó con código 0: formato, tipos, ESLint, 124 pruebas y compilación.
- Cobertura de Vitest: 15 archivos, 124 pruebas, 0 fallos. Sentencias 87.2 % (1758/2016), ramas 73.3 % (1225/1671), funciones 91.38 % (520/569), líneas 92.95 % (1624/1747).
- Playwright local: 8 aprobadas. La corrida simultánea con la cobertura dejó el ingreso fixture sin completar en 5 segundos; repetida sola, `handoff.spec.ts` pasó en 18.6 segundos.

### Verificado en producción el 2026-12-14

- Vercel informó `Deployment has completed` sobre `4343bf3` a las 2026-12-14T01:47:12Z. https://nutriland-ai.vercel.app/ respondió HTTP 200. El paquete `AssistantPage-vnBEbn2b.js` contiene el aviso de atención humana.
- GitHub Actions [49193944817](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/49193944817) terminó en éxito. Calidad y Extremo a extremo quedaron en éxito.
- Quality Gate de `main` sobre `4343bf3`: OK. Cobertura global 83.8 %. Cobertura nueva 95.9 %. Duplicidad nueva 0.0 %. Calificaciones nuevas 1. Hotspots revisados 100 %.
- `assistant` sigue en la versión 20, ACTIVE y con JWT. OPTIONS del origen público respondió 204. Un origen desconocido respondió 403 `origin_not_allowed`. POST sin JWT respondió 401.
- DEF-001, conversación fixture `1ffc933d-bce8-422a-9a9a-6955b6349b51`: el mensaje durante atención humana quedó visible, el borrador se limpió, no apareció «No se pudo enviar el mensaje.» y el navegador no llamó a `assistant`. Después se devolvió a la IA.
- DEF-002: una pregunta fixture de creatina de 300 g respondió HTTP 200, `providerCalls` 2. El texto dijo «No está confirmada» y «Existencia no registrada». No afirmó «disponibles» como stock.
- La sesión personal del propietario no estaba iniciada. Administración y marketing quedan pendientes. No se declara el 100 % funcional.

## [1.0.2] — 2026-12-13

Publicada en https://nutriland-ai.vercel.app/. El Pull Request #4 se fusionó en `3ad7c18`. `assistant` está en la versión 18. El Quality Gate de `main` quedó OK. No se cambió `AI_ALLOWED_EMAILS` ni el límite de 40 llamadas por hora.

### Corregido

- El preflight `OPTIONS` de un origen permitido responde 204. Un origen desconocido recibe 403 sin reflejar ese origen.
- Un fallo de invocación queda visible en el chatbot.
- La pantalla del cliente y la bandeja muestran historial, estados, Markdown seguro y el handoff sin anunciar un tiempo de espera.

### Verificado

- En producción, una cuenta fixture recibió respuesta de Gemini con precio publicado y existencia no confirmada. El handoff llegó a la bandeja, el cliente recibió la respuesta del empleado y Gemini no intervino durante la atención humana. El control volvió a la IA.
- GitHub Actions [49173893562](https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai/actions/runs/49173893562) terminó en éxito. Cobertura global de SonarQube Cloud 83.6 % y cobertura nueva 83.4 %.

### Corregido en la rama

- La función `assistant` responde al preflight `OPTIONS` del navegador. En producción, la versión 16 respondió 405 y el `POST` no se envió.
- Un fallo de invocación queda visible. Un 403 explica que la cuenta no está habilitada para la intervención.
- El modo `authenticated_customer` existe en el código y permanece apagado. El valor por defecto sigue siendo la lista de cuentas controladas.
- La pantalla del cliente y la bandeja muestran historial, estados, Markdown seguro y el handoff sin anunciar un tiempo de espera.
- El marco de la aplicación usa la altura visible. El compositor y el botón de atención humana quedan dentro de la pantalla en escritorio, laptop y teléfono.

### Verificado en local el 2026-12-04

- `npm run check` terminó con código 0: formato, tipos, ESLint, 121 pruebas unitarias y compilación.
- Cobertura de Vitest, en una corrida aparte: 15 archivos, 121 pruebas, 0 fallos. Sentencias 87.13 % (1740/1997), ramas 73.03 % (1211/1658), funciones 91.32 % (516/565), líneas 92.94 % (1607/1729).
- Playwright `tests/e2e/home.spec.ts`: 7 pruebas aprobadas. `handoff.spec.ts` no se ejecutó porque escribe conversaciones.
- Lectura con la cuenta fixture en `127.0.0.1:5173`, sin enviar mensajes ni asumir conversaciones. Las imágenes están en `docs/14-diseno-ux-ui/capturas-implementacion/v102-local/`.
- No se hizo el recorrido de dos sesiones en producción ni se llamó a Gemini desde esta corrección.

## [1.0.1] — 2026-12-03

Publicada en https://nutriland-ai.vercel.app/. El Quality Gate de `main` sobre `825b56c` quedó OK el 2026-12-03T23:27:53Z.

### Corregido

- Las políticas de lectura del catálogo publicado dejan de llamar a `private.has_permission` para el rol anónimo. La migración `20261203180000_public_catalog_filters.sql` está aplicada en `kcqnainnntrnmyoqvyna`.
- El orquestador añade un aviso determinista cuando una herramienta devuelve existencia `unknown`. `assistant` está redesplegada como versión 16.
- El recorrido de rutas de la prueba unitaria queda aislado por pantalla. En Node.js 24.15.0 la ruta `/admin/productos` resolvió sola en 760 ms y el bucle único superaba el segundo de espera.

### Documentado

- Mockups MK-001 a MK-029 rehechos, catálogo visual, matriz integral, diagramas, BPMN técnico y diccionario nominal de 56 tablas.

## [Sin publicar en Vercel] — organización documental del PROMPT 009 — 2026-11-30

## [Sin publicar en Vercel] — organización documental del PROMPT 009 — 2026-11-30

### Documentado

- Matrices de desarrollo, uso de IA, mockups, pruebas y evolución de calidad.
- 28 capturas públicas y 29 reconstrucciones de pantalla.
- La literatura de los 40 artículos queda pendiente porque no hay fuentes en las carpetas de la tesis.

La etiqueta `v1.0.0` no se mueve.

## [Sin publicar en Vercel] — documentación posterior a v1.0.0 — 2026-11-30

### Documentado

- El paquete técnico, el índice maestro y el registro de evidencias quedan alineados con el commit etiquetado.
- La etiqueta no se mueve por este cambio documental.

## [Sin publicar] — corrección posterior a `02baacd` — 2026-11-30

Esta corrección se escribió primero en `develop`. El cierre posterior la publicó: el paquete de Vercel del commit `0bf604d` contiene «Límites vigentes». El texto de abajo conserva lo que era cierto antes de esa fusión.

### Corregido

- El panel administrativo deja de anunciar marketing, redes, inteligencia artificial y copiloto como una fase posterior. Conserva los límites reales: existencia no confirmada, publicación manual, Gemini controlado y observación académica pendiente.
- «1 ventas» queda en «1 venta».

### Verificado

- `npm run check` terminó con código 0. Vitest: 77 pruebas. Líneas 92.70 % (1424/1536), sentencias 86.88 % (1531/1762), ramas 71.95 % (1021/1419), funciones 90.80 % (464/511). Playwright: 8 pruebas, 12.3 s.

## [1.0.0] — desplegado sin etiqueta — 2026-11-30

El pull request #1 se fusionó en `02baacd28566e07d3e88db52fd8e1653efbc596f`. Vercel publicó https://nutriland-ai.vercel.app/. La etiqueta Git queda pendiente hasta que la corrección de textos también esté desplegada.

### Seguridad

- El visitante anónimo ya no puede ejecutar funciones de pedidos, pagos, inventario ni conversaciones. Conserva la consulta pública del catálogo.
- El correo institucional autorizado quedó como administrador y como única dirección adicional admitida por Gemini.
- El administrador fixture ya no tiene el rol `administrator`. La cuenta humana confirmada sigue siendo el único administrador activo.
- El alta pública no puede usar el dominio `@nutriland.invalid`.
- Cinco funciones privadas quedaron con `search_path` fijo. La protección de contraseñas filtradas sigue fuera del plan gratuito y no se contrató.

### Corregido

- El resumen, el gráfico, las ventas, los pagos, el inventario y la exportación excluyen los productos `FIXTURE` salvo que un administrador active «Incluir datos de prueba».
- La búsqueda de «creatina de 300 g» recupera los productos publicados `CREATINE` de 300 g y no los sustituye por 1000 g. Una existencia `unknown` se informa como no confirmada.

### Cambiado

- Vercel instala con `npm ci`.

### Verificado

- El Quality Gate del pull request #1 quedó aprobado en `36a2de0`: fiabilidad A, cobertura nueva 82.4 % y duplicidad nueva 0.0 %.

## [Sin publicar] — 0.7.1 — 2026-11-30

### Corregido

- El ordenamiento de las claves de herramientas usa `localeCompare` con locale `en`.
- La redacción de correos, teléfonos y documentos ya no depende de expresiones con retroceso superlineal.
- La navegación autenticada y la búsqueda de portada esperan el resultado del enrutador.
- Las acciones de GitHub dejan de usar `checkout` y `setup-node` de Node.js 20.

### Cambiado

- La lógica del asistente tiene una sola implementación en `shared/src/ai`. El despliegue de `assistant` la copia dentro de la función.
- La solicitud HTTP del asistente se prueba sin Deno ni Gemini. La función alojada solo adapta el entorno.

### Verificado

- El Quality Gate del pull request #1 quedó aprobado en `4b40ed6`: fiabilidad A, cobertura nueva 81.9 % y duplicidad nueva 0.0 %.

## [Sin publicar] — 0.7.0 — 2026-11-30

### Añadido

- Proyecto y organización de SonarQube Cloud en `sonar-project.properties`.
- El escáner queda limitado a `main` y a los pull requests hacia `main`, que es el alcance del plan gratuito.
- El asistente rechaza cuentas que no son de prueba ni están en `AI_ALLOWED_EMAILS`.

### Corregido

- El copiloto reutiliza una herramienta repetida y, si agota las rondas, guarda una propuesta con el dato ya obtenido.
- La propuesta del copiloto respeta la presentación pedida. Si no hay coincidencia, informa que no la encontró y muestra alternativas.

### Cambiado

- La cobertura de líneas pasó de 31.61 % (367/1161) a 92.33 % (1084/1174), con 63 pruebas unitarias.
- El borrador de marketing omite afirmaciones de salud no confirmadas y exige revisión humana.

## [Sin publicar] — 0.6.0 — 2026-11-30

### Añadido

- Confirmación de carrito por operación pendiente, con caducidad y un solo uso.
- Cuota horaria de llamadas en PostgreSQL, supervisión filtrable y calendario de contenido.
- Separación de eventos de cuentas `@nutriland.invalid` como `test`.

### Corregido

- `place_order` ya no choca con la columna `product_id`.
- El agregado administrativo excluye el producto de prueba FIXTURE.
- La búsqueda de conocimiento coincide por términos y la suscripción Realtime usa el token de la sesión.

## [Sin publicar] — 0.5.0 — 2026-11-30

### Añadido

- Asistente comercial con Gemini `gemini-3.5-flash-lite` en la Edge Function `assistant`, herramientas del catálogo y memoria de conversación.
- Handoff solicitado, bandeja del empleado y bloqueo de una respuesta autónoma mientras atiende una persona.
- Búsqueda textual de conocimiento. No hay embeddings generados.

## [Sin publicar] — 0.4.0 — 2026-11-30

### Añadido

- Importación idempotente desde la Store API pública de Nutriland Sport.
- Catálogo, carrito, pedidos, ventas, inventario, promociones locales y paneles por rol.
- Funciones de servidor para precio, stock, pedido y pago. Un pedido no se confirma si la existencia es desconocida.

## [Sin publicar] — 0.3.0 — 2026-11-30

### Añadido

- Esquema aplicado en Supabase y tipos generados desde PostgreSQL.
- Cuentas de prueba locales, no versionadas, para cliente, empleado y administrador.
- División del paquete del navegador y redirección tras un inicio de sesión real.

### Corregido

- El catálogo publicado respondía 401 al visitante anónimo porque la política no podía ejecutar `private.has_permission`.
- La comprobación de sesión queda limitada a 8 segundos para no dejar una ruta protegida en carga indefinida.

## [Sin publicar] — 0.2.0 — 2026-11-30

### Añadido

- Esquema PostgreSQL de 55 tablas, permisos semilla y RLS.
- Autenticación con Supabase Auth sin sesión simulada.
- Contratos de handoff, herramientas, eventos de investigación e importación.
- Documentación de Nutriland Sport a partir de la web pública consultada el 2026-11-30.

### Decisiones

- El alta pública solo crea clientes. El primer administrador se reclama con una conexión privilegiada.
- No se cargaron productos ni precios operativos.

## [Sin publicar] — 0.1.0 — 2026-11-30

### Añadido

- Monorepo de Nutriland AI con frontend React, contrato compartido y estructura Supabase.
- Pantalla inicial de la fase 01, tema claro/oscuro y lectura segura de la configuración pública.
- ESLint, Prettier, Vitest, Testing Library, Playwright, SonarQube, GitHub Actions y configuración de Vercel.
- Documentación técnica en español y reglas persistentes de Cursor.
- Pruebas CP-001 a CP-007 ejecutadas en local. Ver `docs/06-pruebas/RESULTADOS_PRUEBAS.md`.

### Decisiones

- TypeScript 6.0.3, no 7.0.2, por la compatibilidad actual de `typescript-eslint`.
- Sin servidor Express y sin modelo de datos definitivo.
