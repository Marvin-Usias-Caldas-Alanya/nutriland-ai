# ADR-001 — Arquitectura de la fase 01

- Estado: aceptada para la fase 01.
- Fecha: 2026-11-30.

## Contexto

Hay que iniciar un sistema desplegable, con frontend y backend separados, sin implementar todavía el negocio ni inventar el modelo de datos.

## Decisión

1. Monorepo npm workspaces con `frontend` y `shared`. Supabase permanece en `backend/supabase` y no entra como paquete npm de Deno.
2. No se crea un servidor Express.
3. TypeScript se fija en 6.0.3. La 7.0.2 es más reciente, pero `typescript-eslint@8.74.0` solo admite TypeScript anterior a 6.1.0.
4. Vite 8.4.0 y Tailwind CSS 4.3.5 se usan juntos porque el plugin oficial declara compatibilidad con Vite 8 desde Tailwind 4.2.2.
5. El tema y el botón base siguen el modelo de shadcn/ui sin ejecutar su CLI interactiva, para no alterar la estructura del monorepo ni depender de respuestas manuales.
6. El shell no importa `@supabase/supabase-js`. La fábrica `getSupabaseClient` existe y solo usa la clave anónima.
7. Las variables públicas se leen desde la raíz mediante `envDir`, de modo que hay un solo `.env.example`.
8. `npm run check` no incluye Playwright ni SonarQube. Esas herramientas tienen comandos propios y dependen de un navegador o de secretos.

## Consecuencias

La fase 02 puede agregar Auth y el primer esquema sin rehacer el esqueleto. Cambiar a TypeScript 7 exigirá un `typescript-eslint` compatible. El paquete inicial de producción pesa 404.46 kB sin comprimir y 125.25 kB en gzip; no emite la advertencia de fragmento superior a 500 kB.

## Alternativas descartadas

- Datos estáticos en el frontend como sustituto del backend.
- TypeScript 7.0.2 con el linter actual.
- Dejar que la CLI de shadcn generara otro monorepo `apps/web`.
