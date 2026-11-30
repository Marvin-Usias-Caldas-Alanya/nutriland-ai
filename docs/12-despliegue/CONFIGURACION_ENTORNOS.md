# Configuración de entornos

## Confirmado

| Variable                        | Dónde vive                                   | Expuesta al navegador              |
| ------------------------------- | -------------------------------------------- | ---------------------------------- |
| `VITE_SUPABASE_URL`             | `.env` de la raíz, leída por Vite            | Sí, cuando tenga valor             |
| `VITE_SUPABASE_ANON_KEY`        | `.env` de la raíz                            | Sí. Debe ser solo la clave anónima |
| `VITE_APP_ENV`                  | `.env`; `development`, `test` o `production` | Sí                                 |
| `SUPABASE_URL`                  | Servidor o Edge Function                     | No                                 |
| `SUPABASE_ANON_KEY`             | Servidor                                     | No                                 |
| `SUPABASE_SERVICE_ROLE_KEY`     | Servidor                                     | No                                 |
| `AI_PROVIDER_API_KEY`           | Servidor                                     | No                                 |
| `SONAR_TOKEN`, `SONAR_HOST_URL` | Secretos de GitHub Actions                   | No                                 |

`.env.example` replica los nombres con valores vacíos. Git ignora `.env` y `.env.*`, excepto el ejemplo.

## Supabase de desarrollo

El proyecto `kcqnainnntrnmyoqvyna` está vinculado desde `backend`. La clave publicable vive en `VITE_SUPABASE_ANON_KEY` y no se versiona. La confirmación de correo sigue activa. El proveedor predeterminado de Supabase tiene límite de envío; producción necesitará SMTP propio. Las cuentas de prueba locales están en `.env.test.local`.

`private.claim_initial_administrator` ya asignó el administrador de prueba. Para la persona responsable hay que registrarla y conceder el rol con una conexión `postgres`, o revocar antes el rol de prueba si se quiere usar esa función de un solo uso.

## Supabase, pasos originales

1. Crear un proyecto y copiar la URL y la clave anónima a `.env`. No copiar la service role al frontend.
2. Aplicar las migraciones de `backend/supabase/migrations/` en orden, con la CLI vinculada a ese proyecto.
3. En Authentication, habilitar correo y contraseña.
4. Agregar `http://127.0.0.1:5173/actualizar-contrasena` como URL de redirección. En producción, usar el dominio real.
5. Registrar una cuenta de cliente desde la aplicación.
6. En el editor SQL, como conexión privilegiada, ejecutar `select private.claim_initial_administrator('<uuid del perfil>');` una sola vez.
7. Confirmar que esa persona ve `/admin` y que un cliente no entra allí.

## Pendiente

URLs de producción, callbacks definitivos y orígenes CORS. No se configuraron servicios de pago ni proyectos cloud.
