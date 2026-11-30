# Importación del catálogo

Fuente consultada: Store API pública de WooCommerce en `https://nutrilandsport.pe/wp-json/wc/store/v1/products`.

No usa credenciales, no escribe en la tienda oficial y no convierte `is_in_stock` en una existencia contada. Los productos quedan con disponibilidad `unknown` hasta que un usuario autorizado registre un movimiento.

```txt
node --experimental-strip-types scripts/import-catalog/run.ts
node --experimental-strip-types scripts/import-catalog/run.ts --apply
```

La primera ejecución es un dry-run. `--apply` persiste mediante `private.import_store_batch` con una conexión privilegiada de Supabase. La salida temporal queda en `scripts/import-catalog/output/` y no se versiona.

Un producto con `manual_lock` no se sobrescribe. La segunda ejecución del mismo lote debe actualizar, no insertar de nuevo.
