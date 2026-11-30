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

## Pendiente

Estas políticas no se ejecutaron en PostgreSQL durante la fase 02. No hay resultado de pgTAP. El archivo de prueba previsto queda descrito en `docs/06-pruebas/PLAN_PRUEBAS.md` y no se simula como aprobado.
