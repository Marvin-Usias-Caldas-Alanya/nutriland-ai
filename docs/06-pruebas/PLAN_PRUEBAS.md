# Plan de pruebas

## Fase 01

1. Probar el contrato de roles y de fase.
2. Probar el cierre seguro de la configuración pública.
3. Probar el tema y el render de la pantalla inicial, incluido el teclado mediante la acción del botón.
4. Compilar y comprobar tipos y lint.
5. Ejecutar Playwright cuando el navegador esté instalado.
6. Dejar SonarQube, rendimiento, seguridad y RLS para cuando existan secretos, tráfico real o tablas.

## Fases siguientes

Cada historia aceptada agrega sus casos `CP-` antes de darse por terminada. Las pruebas de RLS se ejecutan contra una base local, no contra producción.
