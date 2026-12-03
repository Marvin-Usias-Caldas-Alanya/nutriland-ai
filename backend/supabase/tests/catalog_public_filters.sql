-- Verificación de solo lectura. Ejecutarla después de aplicar
-- 20261203180000_public_catalog_filters.sql. No inserta, no actualiza y no borra.
-- No se ejecutó contra producción en la preparación de v1.0.1.

-- Como anon, las filas publicadas deben leerse y un borrador no debe aparecer.
-- select name, slug from public.categories where publication_status = 'published';
-- select name, slug from public.brands where publication_status = 'published';
-- select count(*) from public.categories where publication_status <> 'published';
-- El conteo anterior, con el rol anon, debe ser 0.

-- anon no recupera el permiso de la función privada.
-- select has_function_privilege('anon', 'private.has_permission(text)', 'execute');
-- El resultado esperado es false.

-- Un anónimo sigue sin leer perfiles ni ejecutar el resumen comercial.
-- select count(*) from public.profiles;
-- select public.commercial_snapshot();
