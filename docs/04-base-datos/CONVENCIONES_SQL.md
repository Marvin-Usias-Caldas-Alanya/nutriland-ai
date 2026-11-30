# Convenciones SQL

## Propuesta adoptada para las próximas migraciones

- Archivos en `backend/supabase/migrations/`, con prefijo temporal `YYYYMMDDHHMMSS_descripcion.sql`.
- Tablas y columnas en `snake_case`, plural para tablas de negocio.
- Clave primaria `id uuid` con `gen_random_uuid()`, salvo una excepción justificada.
- Integridad con claves foráneas, `unique` y `check`.
- Índices solo para consultas o restricciones reales.
- Auditoría mínima propuesta: `created_at timestamptz not null default now()` y `updated_at timestamptz` cuando la fila se edite.
- RLS activada en toda tabla expuesta a la API.
- Semillas únicamente en entorno de desarrollo y con un comentario que lo indique.
- Una migración aplicada no se reescribe.

## Confirmado

Las migraciones de la fase 02 usan estas convenciones: UUID, `snake_case`, `timestamptz`, `numeric` para importes PEN, claves foráneas, `unique`, `check`, RLS y semilla identificada.
