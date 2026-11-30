# Hoja de ruta

Las fases posteriores son una propuesta de orden. No están estimadas ni autorizadas para empezar solas.

## Fase 01 — Inicialización

Estado: hecha en local el 2026-11-30.

Incluye monorepo, herramientas, documentación base e interfaz mínima verificable. No incluye negocio ni base de datos.

## Fase 02 — Identidad, datos y contratos

Estado: hecha en local el 2026-11-30.

Incluye el esquema, RLS, pantallas de autenticación y los contratos de IA, handoff e importación. No incluye la aplicación remota de migraciones ni el agente funcionando.

## Fase 03 — Catálogo e inventario

Propuesta: productos, categorías, marcas y stock, con datos de desarrollo separados de producción.

## Fase 04 — Carrito, pedidos y ventas

Propuesta: operación del cliente y del personal según la matriz de permisos definitiva.

## Fase 05 — Conversaciones e inteligencia artificial

Propuesta: chatbot, handoff, bandeja y registro de tiempos. Depende de una clave real y de reglas que impidan inventar precios, stock o beneficios médicos.

## Fase 06 — Redes, reportes y evidencia de investigación

Propuesta: campañas, aprobación humana, tablero, exportación y la instrumentación que defina el instrumento oficial.

## Transversal

- Primer commit, remoto y ejecución real de GitHub Actions.
- Análisis SonarQube cuando existan los secretos.
- Despliegue en Vercel y Supabase, sin hacerlo durante la fase 01.
