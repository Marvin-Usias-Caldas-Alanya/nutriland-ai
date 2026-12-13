# Nutriland AI

Sistema web empresarial para Nutriland Sport. Forma parte de una investigación universitaria de Ingeniería de Sistemas e Informática sobre un sistema híbrido de inteligencia artificial y transferencia a atención humana para redes sociales y ventas.

La aplicación pública es https://nutriland-ai.vercel.app/, etiqueta `v1.0.1`, commit `825b56c2c1883320740abafaa6ab937d657f0e69`. La etiqueta `v1.0.0` permanece en `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`. La existencia importada sigue sin registrar. No hay búsqueda vectorial ni publicación automática en redes. Esta demostración académica no equivale a un sistema comercial completamente validado. El punto de entrada para la tesis es `docs/09-investigacion/PAQUETE_TECNICO.md`.

## Confirmado

- Frontend en `frontend/`: React 19, Vite 8, TypeScript 6.0.3, Tailwind CSS 4 y una base de shadcn/ui.
- Contrato compartido en `shared/`.
- Supabase en `backend/supabase/`, con 28 migraciones aplicadas al proyecto `kcqnainnntrnmyoqvyna`. La número 28, `20261203180000_public_catalog_filters.sql`, se aplicó el 2026-12-03.
- Los paquetes npm y la etiqueta Git publicada son `1.0.1`. La etiqueta `v1.0.0` no se movió.
- Calidad local: ESLint, Prettier, Vitest, Testing Library, Playwright y configuración de SonarQube.
- El análisis de SonarQube de `main` sobre `825b56c` aprobó el Quality Gate el 2026-12-03T23:27:53Z. La cobertura global fue 83.8 % y la cobertura nueva 95.6 %. El análisis de `v1.0.0` sobre `0bf604d` conserva su cobertura global de 83.2 %. Ninguna de las dos es la cobertura de líneas de Vitest.

## Pendiente de la investigación, fuera de esta entrega

- Registro real de existencias y embeddings de conocimiento.
- Observación académica de la intervención. No forma parte del software etiquetado.

## Requisitos locales

- Node.js 22.12 o superior. El cierre de v1.0.0 usó Node.js 26 en CI. Esta corrección se comprobó con Node.js 24.15.0, npm 11.12.1 y Git 2.53.0. El aviso `Unknown env config "devdir"` aparece porque el entorno inyecta `npm_config_devdir`. El repositorio no tiene `.npmrc`.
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

- Aplicación: https://nutriland-ai.vercel.app/
- Versión: etiqueta `v1.0.0`.
- Índice de la tesis: `docs/09-investigacion/INDICE_MAESTRO_TESIS.md`.
- Arquitectura: `docs/03-arquitectura/ARQUITECTURA_GENERAL.md`.
- Requisitos: `docs/02-requisitos/REQUISITOS_FUNCIONALES.md`.
- Mockups y capturas: `docs/14-diseno-ux-ui/`.
- Proceso y uso de IA: `docs/15-proceso-desarrollo/`.
- Pruebas y SonarQube: `docs/06-pruebas/`.
- Manuales: `docs/09-manuales/MANUAL_USUARIO.md`.
- Investigación: `docs/09-investigacion/PAQUETE_TECNICO.md`.

Empieza por `AGENTS.md` y `ESTADO_PROYECTO.md`.

## Seguridad

No subas archivos `.env` reales. La plantilla sin secretos es `.env.example`. Más detalle en `SECURITY.md`.
