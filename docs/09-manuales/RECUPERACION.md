# Recuperación

## Contraseña

En `/recuperar-contrasena` el correo recibe un enlace si la cuenta existe. La nueva contraseña se guarda en `/actualizar-contrasena` solo cuando ese enlace dejó una sesión de recuperación vigente. Sin esa sesión, el formulario no llama a `updateUser` y muestra el motivo. Un error concreto de Auth se muestra saneado, sin tokens ni claves. Supabase puede limitar el envío en el plan gratuito. Si el mensaje no llega, el propietario reenvía la invitación desde Authentication > Users, sin anotar la contraseña en un archivo.

## Aplicación

`main` es la rama de producción. `develop` continúa el trabajo. Un fallo de Vercel se corrige en `develop`, se fusiona el pull request vigente y se vuelve a desplegar. No se usa force push.

## Datos

No se ejecuta `db reset` sobre `kcqnainnntrnmyoqvyna`. Una migración nueva se aplica con `supabase db push`. Las migraciones ya aplicadas no se editan. Las existencias importadas siguen sin registrar: no se inventan unidades para recuperar una cifra.

## Inteligencia artificial

Si Gemini no responde, el catálogo, los pedidos y el handoff humano siguen disponibles. La cuota horaria es de 40 llamadas. La clave no se copia a Vercel.
