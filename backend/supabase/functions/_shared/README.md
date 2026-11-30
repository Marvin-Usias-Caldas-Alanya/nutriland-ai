# Utilidades compartidas de Edge Functions

Estos archivos reexportan `shared/src/ai`. La lógica se mantiene en un solo lugar.

`scripts/deploy-assistant.mjs` copia esa lógica dentro de esta carpeta antes de subir `assistant` y restaura las reexportaciones al terminar. Sin Docker, la CLI de Supabase no sigue una importación que sale de `supabase/functions`.
