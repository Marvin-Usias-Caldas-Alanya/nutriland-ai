-- El catálogo público evalúa private.has_permission dentro de políticas visibles para anon.
-- Sin permiso de ejecución, PostgREST responde 401 aunque la fila esté publicada.
-- La función solo compara el usuario de la sesión y no concede datos por sí misma.

grant execute on function private.has_permission(text) to anon;
