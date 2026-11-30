# Backend Supabase

Estructura preparada para PostgreSQL, Auth, Storage, Realtime y Edge Functions.

## Confirmado

- El backend de negocio se apoyará en Supabase.
- No se agrega un servidor Express en esta fase.
- No existen tablas, políticas RLS ni funciones desplegadas.

## Pendiente

Validar esta carpeta con la CLI oficial cuando Docker y un proyecto Supabase estén disponibles:

```bash
npx supabase init
```

Ejecutar ese comando puede completar `config.toml`. No se inventó un archivo de configuración completo porque una versión incompatible impediría el arranque posterior.

No ejecutar migraciones contra producción durante la fase 01.
