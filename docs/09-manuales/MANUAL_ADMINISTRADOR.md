# Manual del administrador

## Confirmado

Todavía no hay funciones de administración. Un administrador no puede crear usuarios ni productos desde esta versión.

## Cuando exista el proyecto Supabase

- Las cuentas se administrarán por Supabase Auth y por tablas con RLS.
- Las claves privadas se cargarán como secretos del entorno, nunca en el frontend.
- Las migraciones se aplicarán al entorno que corresponda, con respaldo y sin usar producción como ensayo.

Ese procedimiento queda pendiente en `docs/12-despliegue/GUIA_DESPLIEGUE.md`.
