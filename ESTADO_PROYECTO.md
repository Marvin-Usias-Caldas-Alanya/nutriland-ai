# Estado del proyecto

- Fase activa: 05, asistente con Gemini gratuito y handoff humano, el 2026-11-30. SonarQube y el administrador humano siguen pendientes.
- Fases 01 y 02: cerradas en local y conservadas en el commit `93f240b` de `main`.
- Rama de trabajo: `develop`.
- Supabase: proyecto `kcqnainnntrnmyoqvyna`, 17 migraciones aplicadas. No se ejecutó `db reset`.
- Edge Function desplegada: `assistant`. La clave `GEMINI_API_KEY` ya existía y no se volvió a crear ni se mostró.
- Despliegue de la aplicación web: no realizado.
- SonarQube: no ejecutado. Faltan secretos.
- GitHub Actions: `main` terminó en éxito. El primer `develop` falló en Playwright. La corrección `95759b8` terminó en éxito.

## Comprobado en la fase 03

- 55 tablas, 55 con RLS, 103 políticas, 14 funciones privadas, 29 disparadores, 104 índices.
- Extensiones presentes: `pgcrypto` y `vector`, además de las propias de Supabase.
- Semilla inicial: 11 categorías, 1 marca, 3 canales, 4 asistentes y 3 roles.
- Catálogo público importado el 2026-11-30: la Store API anunció 239 productos en 5 páginas. Se persistieron 237. Dos quedaron excluidos (`wc:2920` sin precio regular y `wc:2338` sin URL de origen). Segunda corrida: 0 inserciones y 237 actualizaciones.
- Conteos reales tras la importación: 237 productos, 237 variantes, 841 imágenes, 34 marcas, 11 categorías, 236 precios promocionales, precios regulares de S/ 14.00 a S/ 1,179.00. Existencias registradas: 0. Las 237 variantes siguen en `unknown`.
- Tres cuentas de prueba en `.env.test.local`, ignorado por Git. No son personas de la empresa.
- Un cliente real de prueba inició sesión y llegó a `/cliente`.
- El intento de asignarle administrador terminó en `role_assignment_forbidden`.

## Comprobado en la fase 05

- Proveedor: Gemini, modelo `gemini-3.5-flash-lite`. La página oficial de precios consultada el 2026-11-30 indica entrada y salida gratuitas para ese modelo. No se activó facturación ni otro proveedor.
- La llamada usa `generateContent` con function calling. Una prueba real devolvió creatinas del catálogo, con precios publicados y existencia `unknown`. El modelo dijo que esa existencia no está confirmada.
- Respuestas del proveedor con `providerCalls` informado: 13 en total, repartidas en cinco respuestas (1, 3, 3, 3 y 3). Tres solicitudes anteriores llegaron al proveedor y terminaron en HTTP 409 antes de devolver ese contador. No hubo HTTP 429.
- Quedaron persistidos 5 eventos `ai_response_generated`, 8 `inquiry_received`, 1 `handoff_requested`, 1 `seller_assigned` y 1 `first_human_response`.
- Recuperación de conocimiento: búsqueda textual de PostgreSQL. No se generaron embeddings. Sigue la columna `vector(1536)`. Hay un documento institucional publicado.
- Playwright recorrió la solicitud humana, la bandeja, la respuesta del empleado y la devolución a la IA sin llamar a Gemini. La actualización comprobada es el refresco periódico; la suscripción Realtime está conectada en la pantalla, pero esta prueba no aisló el evento de websocket.
- La prueba integral de pedido, venta y pago con un producto fixture no se ejecutó en esta fase.

## Resultados literales

| Comando                 | Resultado                                                                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`     | Código 0                                                                                                                                                              |
| `npm run lint`          | Código 0                                                                                                                                                              |
| `npm run test`          | 9 archivos, 43 pruebas, 0 fallos                                                                                                                                      |
| `npm run test:coverage` | Sentencias 28.63 % (347/1212), ramas 25.19 % (225/893), funciones 19.39 % (77/397), líneas 30.12 % (319/1059). `shared/src/ai` líneas 86.95 %                         |
| `npm run test:e2e`      | 7 pruebas anteriores aprobadas y, después de corregir la espera, la prueba de handoff aprobada en 7.0 s. La corrida conjunta inicial tuvo 1 fallo.                    |
| `npm run build`         | Índice 241.58 kB, gzip 74.59 kB. Supabase 217.49 kB, gzip 56.22 kB. Gráfico diferido 416.62 kB, gzip 118.59 kB. CSS 14.18 kB, gzip 3.83 kB. Sin advertencia de 500 kB |

`npm run check` terminó con código 0. La meta global del 85 % no está cumplida. Las pantallas nuevas quedan dentro del informe. `shared/src/ai` tiene 86.95 % de líneas y `shared/src/catalog` 91.25 %.

## Bloqueos

- El correo de ejemplo.com fue rechazado por Supabase y el envío público quedó limitado. Las cuentas de prueba se aprovisionaron por SQL, con correo ya confirmado. El flujo público de confirmación no se recorrió de punta a punta.
- `claim_initial_administrator` ya se usó para la cuenta de prueba. El alta de una persona real queda en `private.grant_administrator` y requiere su correo, no su contraseña. No se retiró el único administrador activo.
- No hay secretos de SonarQube.
