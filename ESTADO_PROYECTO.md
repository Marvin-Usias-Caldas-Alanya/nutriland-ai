# Estado del proyecto

- Fase activa: 04, operación comercial en local el 2026-11-30. SonarQube y el administrador humano siguen pendientes.
- Fases 01 y 02: cerradas en local y conservadas en el commit `93f240b` de `main`.
- Rama de trabajo: `develop`.
- Supabase: proyecto `kcqnainnntrnmyoqvyna`, 15 migraciones aplicadas. No se ejecutó `db reset`.
- Despliegue: no realizado.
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

## Resultados literales

| Comando                 | Resultado                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`     | Código 0                                                                                                                                                |
| `npm run lint`          | Código 0                                                                                                                                                |
| `npm run test`          | 8 archivos, 35 pruebas, 0 fallos                                                                                                                        |
| `npm run test:coverage` | Sentencias 33.45 % (282/843), ramas 29.78 % (193/648), funciones 23.94 % (68/284), líneas 35.35 % (257/727)                                             |
| `npm run test:e2e`      | 7 pruebas de Chromium, 0 fallos, 3.8 s.                                                                                                                 |
| `npm run build`         | Índice 239.56 kB, gzip 74.22 kB. Supabase 217.49 kB, gzip 56.22 kB. Gráfico diferido 416.62 kB, gzip 118.59 kB. CSS 12.14 kB. Sin advertencia de 500 kB |

`npm run check` terminó con código 0. La meta de cobertura del 85 % no está cumplida. La baja respecto de la fase 03 se debe a las pantallas comerciales nuevas, que no se excluyeron del informe. La lógica de normalización en `shared/src/catalog` quedó en 91.25 % de líneas.

## Bloqueos

- El correo de ejemplo.com fue rechazado por Supabase y el envío público quedó limitado. Las cuentas de prueba se aprovisionaron por SQL, con correo ya confirmado. El flujo público de confirmación no se recorrió de punta a punta.
- `claim_initial_administrator` ya se usó para la cuenta de prueba. El alta de una persona real queda en `private.grant_administrator` y requiere su correo, no su contraseña. No se retiró el único administrador activo.
- No hay secretos de SonarQube.
