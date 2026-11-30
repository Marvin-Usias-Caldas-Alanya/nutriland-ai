# Hoja de ruta

Las fases posteriores son una propuesta de orden. No están estimadas ni autorizadas para empezar solas.

## Fase 01 — Inicialización

Estado: hecha en local el 2026-11-30.

Incluye monorepo, herramientas, documentación base e interfaz mínima verificable. No incluye negocio ni base de datos.

## Fase 02 — Identidad, datos y contratos

Estado: hecha en local el 2026-11-30.

Incluye el esquema, RLS, pantallas de autenticación y los contratos de IA, handoff e importación. No incluye la aplicación remota de migraciones ni el agente funcionando.

## Fase 03 — Supabase, seguridad y versionamiento

Estado: hecha en local el 2026-11-30, con SonarQube y el administrador humano pendientes.

Incluye la aplicación real de las migraciones, la autenticación comprobable, las pruebas de acceso y la publicación prevista en GitHub. No incluye el catálogo operativo.

## Fase 04 — Operación comercial

Estado: hecha en local el 2026-11-30.

Incluye la importación verificable del catálogo público, el catálogo navegable, el carrito, los pedidos, las ventas controladas y el inventario por movimientos. No incluye existencias reales de tienda ni un pago verificado.

## Fase 05 — Inteligencia artificial agéntica

Estado: núcleo comprobado el 2026-11-30 con Gemini gratuito y handoff independiente del proveedor. Siguen pendientes la prueba comercial fixture, los embeddings y la generación de contenido verificada con el modelo.

## Fase 06 — Cierre de evidencia

Propuesta: completar la prueba de pedido fixture, la supervisión con datos separados de prueba y observación, y la evidencia de la tesis. No reabre el proveedor de pago.

## Fase 07 — Redes, reportes y evidencia de investigación

Propuesta: campañas, aprobación humana, tablero, exportación y la instrumentación que defina el instrumento oficial.

## Transversal

- Primer commit, remoto y ejecución real de GitHub Actions.
- Análisis SonarQube cuando existan los secretos.
- Despliegue en Vercel y Supabase, sin hacerlo durante la fase 01.
