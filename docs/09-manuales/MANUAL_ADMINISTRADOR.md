# Manual del administrador

## Cuenta humana

El correo autorizado es `74020389@continental.edu.pe`. El 2026-11-30 Supabase aceptó el envío de un código de acceso y `private.grant_administrator` le asignó el rol `administrator`. También conserva el rol `customer` que crea el alta automática. La cuenta todavía no está confirmada.

Para definir la contraseña:

1. Abre el mensaje de Supabase en ese correo. No compartas el enlace ni el código.
2. Si el enlace abre `localhost`, ejecuta `npm run dev` en este repositorio y completa el acceso en `http://127.0.0.1:5173`.
3. Entra a `/actualizar-contrasena` y elige la contraseña. No la escribas en el repositorio ni en el chat.
4. Cierra la sesión y vuelve a entrar en `/ingresar`.
5. Abre `/admin`. Si la pantalla no es el panel, el rol no quedó activo.

El registro público crea clientes. No crea administradores. Retirar el último administrador activo produce el error `last_administrator`.

## Qué puede hacer

El panel reúne productos, inventario, pedidos, ventas, clientes, promociones, marketing, calendario, conocimiento, la consulta administrativa, la supervisión y las exportaciones. La existencia importada sigue en `unknown`. No hay publicación automática en redes ni embeddings.

## Cuentas de prueba

Siguen un administrador, un empleado y un cliente de prueba del dominio `@nutriland.invalid`. Sus contraseñas no están en el repositorio. No se retiran hasta comprobar el ingreso humano a `/admin`.

## Gemini

Solo las cuentas `@nutriland.invalid` y el correo institucional pueden llamar al modelo. La clave permanece en los secretos de Supabase.
