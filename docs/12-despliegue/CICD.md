# Integración y despliegue continuos

## Confirmado

`.github/workflows/ci.yml` define dos trabajos:

- Calidad: `npm ci`, Prettier, TypeScript, ESLint, Vitest con cobertura, compilación y SonarQube condicionado a secretos.
- Extremo a extremo: instala Chromium y ejecuta `npm run test:e2e`.

El archivo usa `actions/checkout@v7.0.1` con historial completo en el trabajo de calidad, `actions/setup-node@v7.1.0` con Node.js 26 y `SonarSource/sonarqube-scan-action@v8.5.1`. Las versiones v4 avisaban que Node.js 20 estaba en desuso.

El escáner se ejecuta en un push a `main` o en un pull request hacia `main`. Un push a `develop` no llama al escáner: el plan gratuito no analiza esa rama. Los secretos no se imprimen.

No hay despliegue automático a Vercel.

## Estado

El remoto es `https://github.com/Marvin-Usias-Caldas-Alanya/nutriland-ai.git`. El flujo se publica con `main` y `develop`. No se ejecutó en GitHub antes de este push. SonarQube sigue condicionado a secretos y no marca el trabajo como fallido cuando faltan. Las pruebas de extremo a extremo no reciben credenciales: la cuenta de prueba local se omite.
