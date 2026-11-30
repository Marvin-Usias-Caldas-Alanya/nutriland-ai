# Arquitectura frontend

## Confirmado

- React 19, Vite 8 y TypeScript estricto.
- Tailwind CSS 4 con tokens en `frontend/src/styles/index.css`. No hay `tailwind.config.js`: el tema vive en CSS.
- Alias `@` hacia `frontend/src`.
- Variables de Vite leídas desde la raíz del monorepo (`envDir`).
- React Router en la ruta `/`.
- TanStack Query envuelve la aplicación, todavía sin consultas.
- El componente `Button` sigue el patrón de shadcn/ui: variantes con `class-variance-authority`, composición con `@radix-ui/react-slot` y utilidades `clsx` + `tailwind-merge`. `components.json` deja el directorio listo para agregar componentes después.
- Tema claro/oscuro persistido en `localStorage` con la clave `nutriland.theme`.
- React Hook Form, Recharts y el SDK de Supabase están instalados. El shell no los importa: Recharts y React Hook Form esperan un módulo real, y el SDK queda fuera del paquete inicial hasta que una función lo use.

## Propuesta

Colocar cada módulo en `frontend/src/features/<modulo>/{components,hooks,services,types}` y componer las páginas desde `src/routes` y `src/layouts`.

## Pendiente

Flujos por rol, tablas, gráficos, formularios de negocio y carga diferida de esos módulos.
