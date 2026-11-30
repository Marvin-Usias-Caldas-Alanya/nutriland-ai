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

Estado: hecha el 2026-11-30 con Gemini gratuito y handoff independiente del proveedor.

## Fase 06 — Cierre funcional

Estado: hecha en local el 2026-11-30. La prueba fixture, la confirmación de carrito, Realtime autenticado y una respuesta RAG quedaron comprobadas. No hay embeddings almacenados, no hay publicación automática en redes y no se desplegó la aplicación web.

## Fase 07 — Calidad y estabilización

Estado: en curso el 2026-11-30. El análisis del pull request #1 sobre `0c41dc5` falló el Quality Gate: fiabilidad D, cobertura nueva 72.0 % y duplicidad nueva 13.1 %. Seguridad y mantenibilidad estaban en A. Las correcciones de fiabilidad y de la copia duplicada quedan publicadas en `develop`; su nuevo análisis depende de GitHub Actions.

## Fase 07 — Redes, reportes y evidencia de investigación

Propuesta: campañas, aprobación humana, tablero, exportación y la instrumentación que defina el instrumento oficial.

## Transversal

- Primer commit, remoto y ejecución real de GitHub Actions.
- Análisis SonarQube cuando existan los secretos.
- Despliegue en Vercel y Supabase, sin hacerlo durante la fase 01.
