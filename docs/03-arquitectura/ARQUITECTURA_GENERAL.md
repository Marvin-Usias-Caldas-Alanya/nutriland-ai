# Arquitectura general

## Confirmado

Nutriland AI es un monorepo de un solo sistema, con tres fronteras:

- `frontend/`: presentación, navegación, estado de interfaz y llamadas autorizadas.
- `shared/`: tipos, constantes y esquemas sin acceso a secretos ni a la base de datos.
- `backend/supabase/`: futuro PostgreSQL, Auth, Storage, Realtime y Edge Functions.

La decisión está registrada en `docs/10-decisiones/ADR-001-ARQUITECTURA.md`.

```text
Navegador
  -> React (Vite)
    -> @nutriland/shared
    -> Supabase Auth / PostgREST con RLS, cuando exista el proyecto
    -> Edge Functions para IA, integraciones y reglas que no deban vivir en el cliente
      -> PostgreSQL
```

## Propuesta

Organizar el frontend por módulos dentro de `src/features/`. Reservar Edge Functions con handler, servicio, repositorio y validador solo cuando una función real lo necesite.

## Pendiente

Proyecto Supabase, modelo de datos, proveedor de IA y despliegue.

## Versiones efectivamente instaladas

Entorno local de la fase 01: Node.js 26.13.1, npm 11.20.0, Git 2.56.1. `npm audit` informó 0 vulnerabilidades conocidas después de la instalación.

| Paquete                         | Versión |
| ------------------------------- | ------- |
| react / react-dom               | 19.3.1  |
| vite                            | 8.4.0   |
| typescript                      | 6.0.3   |
| tailwindcss / @tailwindcss/vite | 4.3.5   |
| zod                             | 4.6.7   |
| react-router                    | 8.5.3   |
| @tanstack/react-query           | 5.108.4 |
| react-hook-form                 | 7.92.0  |
| @hookform/resolvers             | 7.0.10  |
| lucide-react                    | 1.84.0  |
| recharts                        | 3.11.3  |
| @supabase/supabase-js           | 2.119.2 |
| vitest / @vitest/coverage-v8    | 5.1.2   |
| eslint                          | 10.16.0 |
| typescript-eslint               | 8.74.0  |
| prettier                        | 3.10.1  |
| @playwright/test                | 1.65.1  |

TypeScript 7.0.2 es la versión `latest` del registro, pero `typescript-eslint@8.74.0` declara compatibilidad con TypeScript anterior a 6.1.0. Por eso el repositorio fija 6.0.3. El detalle está en ADR-001.
