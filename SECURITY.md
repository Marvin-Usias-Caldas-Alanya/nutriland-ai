# Seguridad

## Confirmado

- Las credenciales no se almacenan en el código.
- `.env` real está ignorado por Git. `.env.example` no contiene secretos.
- La clave `service_role` y la clave de un proveedor de IA, cuando existan, serán variables de servidor. No llevarán prefijo `VITE_`.
- El frontend solo podrá recibir la URL de Supabase y la clave anónima.
- El cliente de Supabase no se importa en el arranque de la interfaz, para no exponer ni cargar ese canal antes de que un módulo lo necesite.
- Una URL o un entorno inválidos hacen que la configuración pública se considere no disponible.
- Las rutas de la interfaz no se documentan como mecanismo de autorización.

## Propuesta

Aplicar prácticas alineadas con OWASP: validación de servidor, consultas parametrizadas, prevención de XSS, CORS con orígenes explícitos, mínimo privilegio, RLS y ausencia de contraseñas o tokens en los registros.

## Comprobado en la versión etiquetada

- 56 tablas públicas tienen RLS. El detalle está en `docs/04-base-datos/POLITICAS_RLS.md`.
- El propietario configuró Site URL `https://nutriland-ai.vercel.app` y las cuatro redirecciones registradas en `docs/12-despliegue/GUIA_DESPLIEGUE.md`.
- Gemini solo atiende cuentas controladas y tiene cuota horaria. La protección de contraseñas filtradas de Supabase Auth no está disponible en el plan gratuito usado y no se contrató.
- SonarQube del commit `0bf604d` aprobó el Quality Gate. Esa lectura no sustituye una auditoría de seguridad. No hay una suite en `tests/security/`.

## Reporte

Reporta una vulnerabilidad por el canal que defina el equipo de la investigación, sin incluir datos de clientes ni exploit funcional. No abras un issue público con detalles de explotación.
