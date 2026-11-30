# Integración y despliegue continuos

## Confirmado

`.github/workflows/ci.yml` define dos trabajos:

- Calidad: `npm ci`, Prettier, TypeScript, ESLint, Vitest con cobertura, compilación y SonarQube condicionado a secretos.
- Extremo a extremo: instala Chromium y ejecuta `npm run test:e2e`.

El archivo usa `actions/checkout@v4`, `actions/setup-node@v4` con Node.js 26 y `SonarSource/sonarqube-scan-action@v8.5.1`.

No hay despliegue automático a Vercel.

## Pendiente

El flujo no se ha ejecutado en GitHub porque no hay remoto ni se autorizó un push. Las ramas `develop`, `feature/*` y `fix/*` están definidas en `CONTRIBUTING.md`; `develop` todavía no existe porque el repositorio no tiene commits.
