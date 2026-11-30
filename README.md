# Nutriland AI

Sistema web empresarial para Nutriland Sport. Forma parte de una investigación universitaria de Ingeniería de Sistemas e Informática sobre un sistema híbrido de inteligencia artificial y transferencia a atención humana para redes sociales y ventas.

La fase 06 cierra el flujo comercial de prueba, la confirmación del carrito y el asistente con Gemini gratuito. La existencia importada sigue sin registrar. No hay búsqueda vectorial ni publicación automática en redes.

## Confirmado

- Frontend en `frontend/`: React 19, Vite 8, TypeScript 6.0.3, Tailwind CSS 4 y una base de shadcn/ui.
- Contrato compartido en `shared/`.
- Supabase en `backend/supabase/`, con 15 migraciones aplicadas al proyecto de desarrollo.
- Calidad local: ESLint, Prettier, Vitest, Testing Library, Playwright y configuración de SonarQube.

## Pendiente

- Registro real de existencias, administrador humano y embeddings de conocimiento.
- Integración real con proveedores de IA y redes sociales.
- Despliegue en Vercel.
- El hosting público. El Quality Gate del pull request #1 quedó aprobado en `4b40ed6`.

## Requisitos locales

- Node.js 22.12 o superior. El desarrollo de esta fase usó Node.js 26.13.1 y npm 11.20.0.
- npm, para instalar desde la raíz con workspaces.

```bash
npm install
npm run dev
```

La aplicación queda en `http://127.0.0.1:5173`.

## Comandos

| Comando                 | Qué ejecuta                                             |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo del frontend                     |
| `npm run build`         | Comprobación de tipos y compilación de producción       |
| `npm run lint`          | ESLint sobre el repositorio                             |
| `npm run format`        | Prettier escribe el formato                             |
| `npm run format:check`  | Prettier comprueba el formato                           |
| `npm run typecheck`     | TypeScript del paquete compartido y del frontend        |
| `npm run test`          | Vitest, una vez                                         |
| `npm run test:coverage` | Vitest con informe LCOV                                 |
| `npm run test:e2e`      | Playwright. Requiere el navegador Chromium instalado    |
| `npm run check`         | Formato, tipos, ESLint, pruebas unitarias y compilación |

`npm run test:e2e` depende de `npx playwright install chromium`. El análisis SonarQube depende de `SONAR_TOKEN` y `SONAR_HOST_URL`; el flujo de GitHub Actions omite ese paso si los secretos no existen. Ninguno de esos comandos informa éxito sin ejecutar su herramienta.

## Documentación

Empieza por `AGENTS.md`, `ESTADO_PROYECTO.md` y `docs/03-arquitectura/ARQUITECTURA_GENERAL.md`.

## Seguridad

No subas archivos `.env` reales. La plantilla sin secretos es `.env.example`. Más detalle en `SECURITY.md`.
