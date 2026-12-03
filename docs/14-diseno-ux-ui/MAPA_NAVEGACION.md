# Mapa de navegación

```mermaid
flowchart TD
  inicio["/"]
  catalogo["/catalogo"]
  detalle["/catalogo/:slug"]
  ingreso["/iniciar-sesion"]
  registro["/registro"]
  recuperar["/recuperar-contrasena"]
  actualizar["/actualizar-contrasena"]
  cliente["/cliente"]
  carrito["/carrito"]
  pedidos["/cliente/pedidos"]
  asistente["/cliente/asistente"]
  equipo["/equipo"]
  admin["/admin"]
  cuenta["/cuenta"]
  inicio --> catalogo --> detalle
  inicio --> ingreso --> cliente
  inicio --> registro
  ingreso --> recuperar --> actualizar
  cliente --> carrito
  cliente --> pedidos
  cliente --> asistente
  cliente --> cuenta
  equipo --> cuenta
  admin --> cuenta
```

`/cliente/catalogo` redirige a `/catalogo`. Una ruta desconocida vuelve a `/`. Las rutas de empleado y administrador que no aparecen en este esquema están listadas en [MATRIZ_MOCKUPS.md](MATRIZ_MOCKUPS.md).
