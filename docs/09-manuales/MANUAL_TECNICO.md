# Manual técnico

## Arranque

```bash
npm install
npm run dev
```

Copia `.env.example` a `.env` en la raíz solo cuando tengas una URL y una clave anónima reales. Déjalas vacías para ver el estado "Supabase no configurado".

## Verificación

```bash
npm run check
npm run test:coverage
```

`npm run test:e2e` necesita Chromium:

```bash
npx playwright install chromium
npm run test:e2e
```

## Fronteras

- Presentación: `frontend/src`.
- Contrato: `shared/src`.
- Datos y funciones futuras: `backend/supabase`.
- No importes `getSupabaseClient` en el shell si el módulo todavía no consulta datos. El paquete de producción debe seguir sin el SDK hasta esa necesidad.

## Publicado

https://nutriland-ai.vercel.app/ sirve el commit `02baacd`. La función `assistant` sigue en Supabase. Deno no está instalado en la máquina de desarrollo, así que el adaptador de la función no tiene LCOV.
