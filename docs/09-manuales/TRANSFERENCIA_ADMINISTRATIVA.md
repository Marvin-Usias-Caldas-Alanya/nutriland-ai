# Transferencia administrativa

Este procedimiento transfiere permisos dentro de Nutriland AI. No transfiere la propiedad de GitHub, Supabase, Google AI Studio ni Vercel. Esas cuentas se cambian en el panel de cada proveedor.

## Dentro de Nutriland AI

1. La persona nueva se registra con su propio correo. El sistema le asigna `customer`.
2. Con una conexión `postgres`, `supabase_admin` o `service_role`, se ejecuta `select private.grant_administrator('<uuid del perfil>');`.
3. Esa persona define su propia contraseña y entra a `/admin`.
4. Si debe usar Gemini, se añade su correo a `AI_ADDITIONAL_ALLOWED_EMAILS`. `AI_ALLOWED_EMAILS` no se sobrescribe: su valor no se puede recuperar desde la CLI. No se comparte la cuenta anterior.
5. Cuando el nuevo acceso esté comprobado, se revoca el rol anterior. El disparador `last_administrator` impide dejar el sistema sin ningún administrador activo.
6. Productos, pedidos, conversaciones, pagos y auditoría permanecen. No se ejecuta `db reset`.

## Fuera del sistema

- GitHub: invitar al nuevo propietario y transferir el repositorio desde Settings.
- Supabase: invitar al proyecto `kcqnainnntrnmyoqvyna` y cambiar el owner de la organización.
- Google AI Studio: crear una clave nueva en la cuenta de la empresa y sustituir `GEMINI_API_KEY` sin copiarla al frontend.
- Vercel: transferir el proyecto Hobby o crear uno nuevo con las mismas variables públicas.

Nada de eso se ejecutó el 2026-11-30.
