# Guía de despliegue

Estado: Supabase y la función `assistant` están en el proyecto de desarrollo. Vercel todavía no tiene un despliegue verificado.

## Frontend en Vercel

El procedimiento sigue sin ejecutarse. El plan Hobby gratuito de Vercel admite un proyecto personal; no se activa un plan de pago.

1. Importar `https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai`.
2. Root Directory: la raíz del repositorio. `vercel.json` define `npm ci`, `npm run build -w @nutriland/frontend`, `frontend/dist` y la reescritura de la SPA.
3. Node.js 22 o superior, compatible con `engines` del `package.json`.
4. Variables públicas: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. No crear `GEMINI_API_KEY` en Vercel.
5. En Supabase, agregar la URL de Vercel a Site URL y a los callbacks de Auth, y al CORS permitido. No usar un comodín permanente.
6. La recarga de una ruta interna depende de la reescritura SPA de `vercel.json`.
7. La función `assistant` sigue en Supabase. Una cuenta que no sea fixture ya creada ni esté en `AI_ALLOWED_EMAILS` recibe `ai_limited_to_controlled_accounts` y no consume Gemini. El alta pública no acepta `@nutriland.invalid`.

## Supabase

1. Crear el proyecto en el plan disponible, sin asumir un servicio de pago.
2. Configurar URL del sitio y callbacks con el dominio real.
3. Aplicar migraciones al entorno elegido, nunca como ensayo sobre producción.
4. Cargar secretos de funciones con la CLI o el panel, fuera del repositorio.

## Pasos del propietario

1. El correo institucional ya está confirmado y el ingreso a `/admin` ya ocurrió. No hace falta repetir la contraseña.
2. En GitHub, abre el pull request #1 y pulsa Merge. No se fusionó desde el agente.
3. En Vercel, con la rama `main`, pulsa Deploy. Las variables públicas ya están. No agregues `GEMINI_API_KEY` ni `service_role`.
4. Copia la URL real. En Supabase Authentication > URL Configuration, pon esa URL como Site URL y agrega estos callbacks, además de `http://127.0.0.1:5173`:
   - `https://<dominio-real>/`
   - `https://<dominio-real>/actualizar-contrasena`
5. No uses un comodín de cualquier dominio.
6. El administrador de prueba ya no tiene el rol `administrator`. El último administrador activo es la cuenta institucional y no se puede retirar.
7. La protección de contraseñas filtradas requiere el plan Pro de Supabase o uno superior. No se activa en este presupuesto.

## Verificación posterior

`npm run check` en el commit desplegado y una prueba de `/`, `/catalogo` y una ruta interna recargada. La URL pública no se declara hasta verla.
