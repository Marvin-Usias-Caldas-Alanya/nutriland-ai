# Matriz de permisos

Estado: implementada como datos semilla de `permissions` y `role_permissions`, sujeta a validación con el negocio. No es la matriz oficial de la tesis.

| Permiso                             | Administrador | Empleado  | Cliente        |
| ----------------------------------- | ------------- | --------- | -------------- |
| Catálogo leído                      | Sí            | Sí        | Sí, publicado  |
| Catálogo escrito                    | Sí            | No        | No             |
| Inventario leído y escrito          | Sí            | Sí        | No             |
| Pedidos de toda la tienda y gestión | Sí            | Sí        | No             |
| Pedido propio                       | Sí            | No aplica | Sí             |
| Verificar pagos                     | Sí            | No        | No             |
| Clientes y oportunidades            | Sí            | Sí        | Solo lo propio |
| Conversación propia                 | Sí            | No        | Sí             |
| Conversación asignada y copiloto    | Sí            | Sí        | No             |
| Administrar bandeja                 | Sí            | No        | No             |
| Borradores de contenido             | Sí            | Sí        | No             |
| Aprobar y registrar publicación     | Sí            | No        | No             |
| Conocimiento publicado              | Sí            | Sí        | Sí             |
| Gestionar conocimiento              | Sí            | No        | No             |
| Leer o exportar investigación       | Sí            | No        | No             |
| Roles y configuración               | Sí            | No        | No             |

La interfaz no es la fuente del permiso. RLS y los disparadores lo son.
