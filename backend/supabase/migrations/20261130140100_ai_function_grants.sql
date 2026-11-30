-- La función invocada con service_role necesita ejecutar la comprobación de acceso.

grant execute on function private.actor_can_access_conversation(uuid, uuid) to service_role;
