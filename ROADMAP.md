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

Estado: el 2026-11-30 el pull request #1 aprobó el Quality Gate en el commit `4b40ed6`. Fiabilidad, seguridad y mantenibilidad nuevas quedaron en A. Cobertura nueva 81.9 %. Duplicidad nueva 0.0 %. El análisis anterior, `0c41dc5`, había fallado con fiabilidad D, cobertura nueva 72.0 % y duplicidad nueva 13.1 %.

## Fase 08 — Publicación

Estado: publicada el 2026-11-30 en https://nutriland-ai.vercel.app/, commit `02baacd`. El administrador humano está confirmado. Queda pendiente fusionar la corrección de textos del panel y, después del despliegue de ese commit, crear la etiqueta `v1.0.0`.

## Fase posterior — Evidencia de la intervención

Propuesta: la recolección se hace con el instrumento oficial. No forma parte de esta entrega técnica.

## Transversal

- Primer commit, remoto y ejecución real de GitHub Actions.
- Análisis SonarQube cuando existan los secretos.
- Despliegue en Vercel y Supabase, sin hacerlo durante la fase 01.
