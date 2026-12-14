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
- Despliegue en Vercel y Supabase, sin hacerlo durante la fase 01. Vercel sirve `v1.0.2` en el commit `3ad7c18`. `assistant` está en la versión 18. El Quality Gate de `main` está OK, con cobertura global 83.6 % y nueva 83.4 %. El modo de clientes autenticados permanece apagado y el límite horario sigue en 40.

## Hotfix v1.0.4

Estado: preparado el 2026-12-14 en `fix/v1.0.4-auth-recovery`, desde `4343bf3`. Corrige la sesión de recuperación y el mensaje concreto de Auth. No está fusionado. `assistant` sigue en la versión 20 y la cuota horaria sigue en 40.
