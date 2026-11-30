# Guía de despliegue

Estado: procedimiento preparado, **no ejecutado**.

## Frontend en Vercel

1. Importar el repositorio cuando exista el remoto.
2. Respetar `vercel.json`: instalación en la raíz, build de `@nutriland/frontend` y salida `frontend/dist`.
3. Definir solo las variables `VITE_` públicas.
4. Comprobar que la recarga de `/` responde la aplicación. Vercel resuelve primero los archivos existentes y después aplica la reescritura SPA.
5. Verificar la pantalla inicial en escritorio y en un ancho móvil.

## Supabase

1. Crear el proyecto en el plan disponible, sin asumir un servicio de pago.
2. Configurar URL del sitio y callbacks con el dominio real.
3. Aplicar migraciones al entorno elegido, nunca como ensayo sobre producción.
4. Cargar secretos de funciones con la CLI o el panel, fuera del repositorio.

## Verificación posterior

`npm run check` en el commit desplegado y una prueba manual de la ruta `/`. No hay todavía una lista de humo de negocio.
