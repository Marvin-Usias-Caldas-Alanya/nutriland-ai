# API

## Confirmado

No hay API de negocio ni Edge Functions publicadas.

## Propuesta

Las operaciones sensibles se expondrán como:

- API de Supabase protegida por RLS para CRUD del usuario autenticado;
- Edge Functions para IA, integraciones externas y transacciones que requieran un secreto.

Cada función documentará método, ruta, autenticación, cuerpo validado, respuestas de error y datos que no se envían al proveedor de IA.

## Pendiente

El primer contrato real. No se inventan rutas ni códigos de ejemplo ejecutables.
