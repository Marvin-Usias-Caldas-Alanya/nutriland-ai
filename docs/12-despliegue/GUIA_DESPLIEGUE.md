# Guía de despliegue

Estado: https://nutriland-ai.vercel.app/ sirve el commit `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`, etiqueta `v1.0.0`. Supabase y la función `assistant` están en `kcqnainnntrnmyoqvyna`. Vercel permanece en el plan Hobby.

## Frontend en Vercel

El plan Hobby gratuito publicó la rama `main`. No se activó un plan de pago. GitHub Actions no despliega la aplicación; Vercel lo hizo desde su proyecto.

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
2. El pull request #1 ya está fusionado en `02baacd`. Una corrección posterior de textos del panel requiere otro pull request hacia `main` y la autorización del propietario. No se fusiona desde el agente.
3. Vercel ya publicó `main`. No agregues `GEMINI_API_KEY` ni `service_role`.
4. El propietario declaró Site URL `https://nutriland-ai.vercel.app` y estas redirecciones: `http://127.0.0.1:5173/actualizar-contrasena`, `https://nutriland-ai.vercel.app`, `https://nutriland-ai.vercel.app/` y `https://nutriland-ai.vercel.app/actualizar-contrasena`.
5. No uses un comodín de cualquier dominio.
6. El administrador de prueba ya no tiene el rol `administrator`. El último administrador activo es la cuenta institucional y no se puede retirar.
7. La protección de contraseñas filtradas requiere el plan Pro de Supabase o uno superior. No se activa en este presupuesto.

## Verificación posterior

El 2026-11-30, `/`, `/catalogo` y la recarga de una ruta interna respondieron en https://nutriland-ai.vercel.app/. La etiqueta `v1.0.0` quedó en `0bf604d`. Una actualización posterior se fusiona a `main` solo con autorización; no se mueve la etiqueta ya publicada. No existe un manual de mantenimiento separado: el mantenimiento de esta entrega es no añadir funciones, conservar las migraciones y repetir `npm run check` antes de otro cambio autorizado.
