# Reglas de negocio

## Confirmado en el esquema

- El alta pública solo crea el rol cliente.
- Un cliente no cambia su rol, precios, inventario ni el estado verificado de un pago.
- Mientras una conversación está en atención humana, la IA no publica una respuesta visible para el cliente.
- El asistente no debe inventar precios, productos, stock ni beneficios médicos. La frase «todavía no está implementado» correspondía a la fase 02. En v1.0.0 el asistente está implementado y el stock desconocido no se afirma como existencia.
- La semilla de permisos existe y queda pendiente de confirmación con la empresa.

## Propuesta

- Un cliente solo consulta sus propias operaciones.
- Un empleado atiende lo que su permiso autorice, incluidas las conversaciones transferidas.
- El administrador supervisa usuarios, catálogo, ventas, campañas, IA, auditoría y reportes.
- Una publicación generada por IA no se emite sin revisión humana.
- El personal puede asumir una conversación cuando el asistente detecte esa necesidad o el cliente la solicite.

## Pendiente de validación

Umbrales de stock, políticas de precio, devoluciones, horarios de atención, claims permitidos sobre suplementos y criterios exactos de transferencia a un humano.
