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

Estado: cerrada el 2026-11-30. https://nutriland-ai.vercel.app/ sirve `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`, etiqueta `v1.0.0`. No hay una fase de desarrollo funcional siguiente. La preparación local de 1.0.1, del 2026-12-03, corrige filtros, una prueba y el aviso de existencia, y no está publicada ni etiquetada.

## Fase posterior — Evidencia de la intervención

Propuesta: la recolección se hace con el instrumento oficial. No forma parte de esta entrega técnica.

## Transversal

- Primer commit, remoto y ejecución real de GitHub Actions.
- Análisis SonarQube cuando existan los secretos. El análisis de `v1.0.0` sobre `0bf604d` aprobó el Quality Gate el 2026-11-30. El de `v1.0.1` sobre `825b56c` lo aprobó el 2026-12-03.
- Despliegue en Vercel y Supabase, sin hacerlo durante la fase 01. Vercel sirve `v1.0.1` en el commit `825b56c`. La migración `20261203180000` está aplicada. `assistant` está en la versión 16. El 2026-12-04 el navegador recibió HTTP 405 en el preflight. La corrección de pantalla, errores y CORS está en `fix/v1.0.2-chatbot-cors` y no está desplegada. El modo de clientes autenticados permanece apagado. En local, `npm run check` aprobó 121 pruebas y Playwright aprobó las 7 de `home.spec.ts`. `handoff.spec.ts` y el recorrido de dos sesiones no se ejecutaron.
