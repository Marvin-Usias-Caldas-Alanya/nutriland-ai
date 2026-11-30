# Guía de despliegue

Estado: procedimiento preparado, **no ejecutado**.

## Frontend en Vercel

El procedimiento sigue sin ejecutarse. El plan Hobby gratuito de Vercel admite un proyecto personal; no se activa un plan de pago.

1. Importar `https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai`.
2. Root Directory: la raíz del repositorio. `vercel.json` ya define `npm install`, `npm run build -w @nutriland/frontend` y `frontend/dist`.
3. Node.js 22 o superior, compatible con `engines` del `package.json`.
4. Variables públicas: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. No crear `GEMINI_API_KEY` en Vercel.
5. En Supabase, agregar la URL de Vercel a Site URL y a los callbacks de Auth, y al CORS permitido. No usar un comodín permanente.
6. La recarga de una ruta interna depende de la reescritura SPA de `vercel.json`.
7. La función `assistant` sigue en Supabase. Una cuenta que no sea de prueba ni esté en `AI_ALLOWED_EMAILS` recibe `ai_limited_to_controlled_accounts` y no consume Gemini.

## Supabase

1. Crear el proyecto en el plan disponible, sin asumir un servicio de pago.
2. Configurar URL del sitio y callbacks con el dominio real.
3. Aplicar migraciones al entorno elegido, nunca como ensayo sobre producción.
4. Cargar secretos de funciones con la CLI o el panel, fuera del repositorio.

## Verificación posterior

`npm run check` en el commit desplegado y una prueba manual de la ruta `/`. No hay todavía una lista de humo de negocio.
