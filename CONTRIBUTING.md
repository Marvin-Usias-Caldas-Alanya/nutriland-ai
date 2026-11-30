# Contribución

## Ramas

Estrategia prevista, todavía sin remoto:

- `main`: estado publicable.
- `develop`: integración.
- `feature/*`: una capacidad.
- `fix/*`: una corrección.

Git local se inicializó en `main`. `develop` se creará con el primer commit, cuando se solicite.

## Flujo

1. Revisa `ESTADO_PROYECTO.md` y el documento del área que vas a modificar.
2. Mantén el cambio dentro de una fase y de un módulo.
3. Ejecuta `npm run check` antes de pedir revisión.
4. Si el cambio toca un flujo visible, ejecuta también la prueba de extremo a extremo que corresponda.
5. Actualiza la documentación afectada y el registro de la fase.
6. No incluyas `.env`, datos personales, instrumentos firmados ni documentos privados de la tesis.

## Commits

Mensajes en español, concretos, que expliquen el motivo del cambio. No se crean commits automáticos.

## Revisión

La revisión humana comprueba autorización, datos personales, ausencia de secretos y que las pruebas reportadas se hayan ejecutado.
