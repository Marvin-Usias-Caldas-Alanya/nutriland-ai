# Procedimiento para las capturas autenticadas pendientes

Hay 28 capturas públicas en `docs/14-diseno-ux-ui/capturas-implementacion/`. Faltan 22 pantallas con sesión. No se fabrican y no se pidió la contraseña del administrador humano.

## Cuentas

Usar solo las cuentas de prueba ya aprovisionadas y autorizadas en el entorno local ignorado por Git. No escribir su correo ni su contraseña en la captura, en el nombre del archivo ni en este documento. No iniciar sesión con la cuenta institucional del propietario.

## Antes de capturar

1. Confirmar que la ruta existe en `frontend/src/routes/AppRouter.tsx`.
2. Entrar con el rol que corresponde: cliente, empleado o administrador de prueba.
3. Ocultar o no mostrar correos, teléfonos, tokens y datos de clientes reales.
4. No crear una conversación, un pedido ni una venta en producción si el propietario no lo autorizó en ese momento.
5. Guardar el PNG en `docs/14-diseno-ux-ui/capturas-implementacion/` solo cuando la captura sea real.

## Pantallas pendientes

| Ruta                  | Actor                      | Pantalla                    | Estado requerido                                                  | Instrucción para el propietario                                    |
| --------------------- | -------------------------- | --------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| `/cliente`            | Cliente de prueba          | Espacio del cliente         | Sesión de cliente                                                 | Abrir la ruta y capturar sin datos personales visibles             |
| `/carrito`            | Cliente de prueba          | Carrito                     | Sesión de cliente y carrito propio o vacío                        | No confirmar un pedido de la empresa                               |
| `/cliente/pedidos`    | Cliente de prueba          | Pedidos propios             | Sesión de cliente                                                 | No abrir pedidos de otra persona                                   |
| `/cuenta`             | Cualquier cuenta de prueba | Perfil                      | Sesión iniciada                                                   | Ocultar el correo antes de guardar la imagen                       |
| `/cliente/asistente`  | Cliente de prueba          | Asistente comercial         | Conversación de prueba ya existente o autorización para una nueva | Prioridad alta. No presentar una respuesta redactada a mano        |
| `/equipo`             | Empleado de prueba         | Operación de tienda         | Sesión de empleado                                                | No registrar una venta empresarial                                 |
| `/equipo/inventario`  | Empleado de prueba         | Inventario                  | Sesión de empleado                                                | La existencia desconocida no se muestra como cero                  |
| `/equipo/pedidos`     | Empleado de prueba         | Pedidos                     | Sesión de empleado                                                | No cambiar el estado de un pedido real                             |
| `/equipo/bandeja`     | Empleado de prueba         | Bandeja, handoff y copiloto | Conversación de prueba en cola o autorización                     | Prioridad alta. El copiloto no debe quedar visible para el cliente |
| `/admin`              | Administrador de prueba    | Resumen                     | Sesión administrativa de prueba                                   | Prioridad alta. Mostrar «Límites vigentes»                         |
| `/admin/productos`    | Administrador de prueba    | Productos                   | Sesión administrativa                                             | No editar el catálogo importado                                    |
| `/admin/inventario`   | Administrador de prueba    | Inventario                  | Sesión administrativa                                             | Prioridad alta                                                     |
| `/admin/pedidos`      | Administrador de prueba    | Pedidos                     | Sesión administrativa                                             | Prioridad alta. No cumplir un pedido real                          |
| `/admin/ventas`       | Administrador de prueba    | Ventas                      | Sesión administrativa                                             | Prioridad alta. No crear una venta                                 |
| `/admin/promociones`  | Administrador de prueba    | Promociones                 | Sesión administrativa                                             | Solo lectura si no hay autorización de escritura                   |
| `/admin/clientes`     | Administrador de prueba    | Clientes                    | Sesión administrativa                                             | Ocultar correos y teléfonos                                        |
| `/admin/conocimiento` | Administrador de prueba    | Conocimiento                | Sesión administrativa                                             | No editar el documento institucional                               |
| `/admin/contenido`    | Administrador de prueba    | Marketing                   | Sesión administrativa y borrador ya existente, o autorización     | Prioridad alta. No publicar en una red                             |
| `/admin/calendario`   | Administrador de prueba    | Calendario                  | Sesión administrativa                                             | La publicación externa sigue siendo manual                         |
| `/admin/consulta`     | Administrador de prueba    | Consulta                    | Autorización si llama a Gemini                                    | Prioridad alta. Si no hay autorización, usar EV-014                |
| `/admin/supervision`  | Administrador de prueba    | Supervisión                 | Sesión administrativa                                             | Prioridad alta. No exportar datos personales                       |
| `/admin/diagnostico`  | Administrador de prueba    | Diagnóstico                 | Sesión administrativa                                             | No mostrar secretos de entorno                                     |

Son 22 rutas. El perfil usa la misma ruta para los tres roles y se cuenta una vez.

## Estado de esta corrección

Ninguna de estas 22 capturas se incorporó el 2026-12-03. Las imágenes de `mockups/png/` son reconstrucciones, no capturas.
