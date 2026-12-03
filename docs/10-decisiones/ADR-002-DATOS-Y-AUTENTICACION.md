# ADR-002 — Datos y autenticación

- Estado: aceptada para la fase 02.
- Fecha: 2026-11-30.

## Decisión

1. El esquema relacional previsto entonces en 55 tablas se versiona en migraciones por dominio. Esta decisión es anterior a la aplicación remota. El cierre contó 56 tablas públicas. No se aplicó en un proyecto remoto en el momento de esta decisión.
2. Supabase Auth con correo y contraseña es el único inicio de sesión. El cliente muestra error si no hay URL ni clave anónima. No hay sesión simulada.
3. El alta pública fuerza el rol `customer` en un disparador. El primer administrador se reclama con `private.claim_initial_administrator` desde una conexión privilegiada, después de que esa persona ya se registró.
4. Los permisos de interfaz usan el rol leído en `user_roles`. Un usuario autenticado sin rol reconocido no entra a un área privada.
5. El SDK de Supabase entra al paquete del frontend porque la autenticación lo necesita.
6. pgvector queda preparado con 1536 dimensiones. Ese tamaño es una reserva técnica, no la elección definitiva del modelo.

## Consecuencias

Sin proyecto Supabase no se puede probar el correo real, RLS ni el enlace de recuperación. Las pruebas de esta fase cubren contratos, formularios y decisiones de acceso con el cliente ausente.
