# Controles de seguridad y datos comprobados

Estos controles están aplicados o fueron comprobados. No forman una auditoría de ciberseguridad. SonarQube no la sustituye.

- 56 tablas públicas con RLS y 27 migraciones.
- El registro público crea clientes y rechaza `@nutriland.invalid`.
- Un administrador activo. El último no puede retirarse.
- `/admin` y `/carrito` sin sesión vuelven al inicio de sesión.
- Las conversaciones y las sugerencias del copiloto no se leen entre clientes.
- Inventario, pedidos y pagos no quedan ejecutables por `anon`.
- Las operaciones de cambio exigen la función o la confirmación prevista.
- La confirmación de carrito no se repite.
- Dos reclamaciones simultáneas de una conversación no quedan ambas activas.
- Los fixtures salen de los indicadores empresariales.
- Gemini tiene cuota y lista de cuentas controladas.
- Los secretos no están en el código ni en variables `VITE_`.
- Cinco funciones privadas conservan `search_path` fijo.

Sigue fuera del plan gratuito la revisión de contraseñas filtradas. No hay suite en `tests/security/` ni pgTAP.
