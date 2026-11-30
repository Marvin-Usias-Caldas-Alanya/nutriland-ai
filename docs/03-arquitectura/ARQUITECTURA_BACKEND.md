# Arquitectura backend

## Confirmado

- El backend previsto es Supabase: PostgreSQL, Auth, Storage, Realtime y Edge Functions en TypeScript sobre Deno.
- `backend/supabase/functions/deno.json` activa el compilador estricto.
- No existe un servidor Express.
- No hay funciones implementadas ni secretos de proveedor.

## Propuesta

Cuando una Edge Function exista, separar:

- `index.ts` como handler HTTP.
- validación del cuerpo y de la identidad.
- servicio de negocio.
- repositorio de datos.
- utilidades repetidas en `functions/_shared/`.

La integración de IA quedará detrás de un puerto propio para poder cambiar de proveedor sin reescribir el negocio.

## Pendiente

Inicializar la CLI de Supabase, vincular el proyecto cloud y escribir la primera función real. `npx supabase init` no se ejecutó: no hay proyecto ni se verificó Docker en esta fase.
