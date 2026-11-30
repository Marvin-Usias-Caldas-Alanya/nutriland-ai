# Políticas RLS

## Confirmado en SQL

Las 55 tablas de `public` tienen `enable row level security`. Hay 103 políticas. Las comprobaciones de permiso pasan por `private.has_permission`, una función `security definer` con `search_path` vacío, para no reentrar en RLS.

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

La base remota tiene 103 políticas y RLS en las 55 tablas. Con la clave publicable, un anónimo leyó 11 categorías y el nombre legal. No leyó perfiles, conversaciones ni inventario. Un cliente autenticado no insertó productos, auditoría ni eventos. Al simular su sesión, el disparador rechazó el rol administrador con `role_assignment_forbidden` y la transacción no dejó cambios. No hay una suite pgTAP.
