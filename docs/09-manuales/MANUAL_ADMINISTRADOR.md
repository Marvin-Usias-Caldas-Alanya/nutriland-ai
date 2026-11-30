# Manual del administrador

## Cuenta humana

El correo autorizado es `74020389@continental.edu.pe`. El panel público está en https://nutriland-ai.vercel.app/admin. El 2026-11-30 la cuenta quedó confirmada y activa, con el rol `administrator`, y el propietario ingresó al panel. También conserva el rol `customer` que crea el alta automática. La contraseña no está en el repositorio. La versión desplegada todavía muestra «Fases posteriores»; la redacción corregida llega después de fusionar y desplegar el cambio de `develop`.

El registro público crea clientes. No crea administradores. Retirar el último administrador activo produce el error `last_administrator`.

## Qué puede hacer

El panel reúne productos, inventario, pedidos, ventas, clientes, promociones, marketing, calendario, conocimiento, la consulta administrativa, la supervisión y las exportaciones. La existencia importada sigue en `unknown`. No hay publicación automática en redes ni embeddings.

## Cuentas de prueba

Siguen un empleado y un cliente de prueba del dominio `@nutriland.invalid`. La cuenta que era administradora de prueba conserva solo el rol `customer`. Sus contraseñas no están en el repositorio. Los pedidos, ventas y existencias de prueba no se borraron.

El resumen comercial, las ventas, los pagos, el inventario y la exportación omiten los productos cuyo nombre empieza por `FIXTURE`. Un administrador puede marcar «Incluir datos de prueba» para verlos.

## Gemini

Las cuentas fixture ya creadas y el correo institucional pueden llamar al modelo. Un registro nuevo no puede usar `@nutriland.invalid`. La clave permanece en los secretos de Supabase.

La revisión de contraseñas filtradas de Supabase Auth está documentada para el plan Pro o superior. Este proyecto permanece en el plan gratuito y no contrata ese servicio.
