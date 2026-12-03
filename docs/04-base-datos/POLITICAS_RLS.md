# Políticas RLS

## Lectura el 2026-12-03

No se consultó `pg_policy` en el servidor. La reconstrucción estática cuenta 56 tablas públicas con RLS habilitado en las migraciones. El conteo de 55 tablas y 103 políticas que sigue debajo es el de la fase 03 y se conserva con esa fecha.

La lectura anónima de `categories` y `brands` respondió HTTP 401 el 2026-12-03. PostgreSQL informó permiso denegado sobre `private.has_permission`. La causa es que las políticas de lectura llaman a esa función y la migración `20261130160000` revocó `EXECUTE` a `anon` y a `public`. El `OR` de la política no evita la comprobación de privilegio.

La migración `20261203180000_public_catalog_filters.sql` separa la lectura publicada, que solo compara `publication_status`, de la lectura de personal autenticado, que sí llama a `has_permission('catalog.write')`. No devuelve `EXECUTE` a `anon`, no desactiva RLS y no usa la clave de servicio en el frontend.

Esa migración se aplicó el 2026-12-03. Una consulta de solo lectura mostró RLS habilitado en las tablas comprobadas, `EXECUTE` de `private.has_permission(text)` en false para `anon` y en true para `authenticated`, y las ocho políticas de escritura `*_write` conservadas. Con la clave anónima, categorías y marcas publicadas respondieron HTTP 200. Las filas no publicadas, el fixture en borrador, perfiles, conversaciones, mensajes, inventario, pedidos y ventas devolvieron cero filas. `commercial_snapshot` y `commercial_summary` respondieron HTTP 401, código 42501.

## Confirmado en SQL el 2026-11-30

Las 55 tablas de `public` contadas en la fase 03 tienen `enable row level security`. En esa consulta había 103 políticas. Las comprobaciones de permiso pasan por `private.has_permission`, una función `security definer` con `search_path` vacío, para no reentrar en RLS.

Reglas que el SQL obliga:

- El registro público solo recibe el rol `customer`.
- `private.claim_initial_administrator` solo corre como `postgres`, `supabase_admin` o `service_role`, y solo si no hay otro administrador activo. No contiene contraseñas.
- Un cliente no actualiza precios, inventario, roles ni pagos verificados.
- Un cliente lee sus pedidos, consultas y conversaciones, no los de otra persona.
- Un empleado lee una conversación cuando tiene una asignación activa.
- Las sugerencias del copiloto no son seleccionables por el permiso de cliente.
- Auditoría y eventos de investigación no tienen política de `insert` para `authenticated`.
- Los documentos publicados de conocimiento se leen; sus borradores no.

## Comprobado el 2026-11-30

La base remota, en la consulta de la fase 03, tenía 103 políticas y RLS en las 55 tablas entonces contadas. El cierre posterior contó 56 tablas públicas con RLS. Esta corrección no repitió ese conteo remoto. Con la clave publicable, un anónimo leyó 11 categorías y el nombre legal. No leyó perfiles, conversaciones ni inventario. Un cliente autenticado no insertó productos, auditoría ni eventos. Al simular su sesión, el disparador rechazó el rol administrador con `role_assignment_forbidden` y la transacción no dejó cambios. No hay una suite pgTAP.
