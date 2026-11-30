# Estado del proyecto

- Fase activa: 03, cerrada en local el 2026-11-30 con un bloqueo externo de SonarQube y del administrador humano.
- Fases 01 y 02: cerradas en local y conservadas en el commit `93f240b` de `main`.
- Rama de trabajo: `develop`.
- Supabase: proyecto `kcqnainnntrnmyoqvyna`, 11 migraciones aplicadas. No se ejecutó `db reset`.
- Despliegue: no realizado.
- SonarQube: no ejecutado. Faltan secretos.
- GitHub Actions: `main` terminó en éxito. El primer `develop` falló en Playwright. La corrección `95759b8` terminó en éxito.

## Comprobado en la fase 03

- 55 tablas, 55 con RLS, 103 políticas, 14 funciones privadas, 29 disparadores, 104 índices.
- Extensiones presentes: `pgcrypto` y `vector`, además de las propias de Supabase.
- Semilla: 11 categorías, 1 marca, 3 canales, 4 asistentes, 3 roles y 0 productos.
- Tres cuentas de prueba en `.env.test.local`, ignorado por Git. No son personas de la empresa.
- Un cliente real de prueba inició sesión y llegó a `/cliente`.
- El intento de asignarle administrador terminó en `role_assignment_forbidden`.

## Resultados literales

| Comando                 | Resultado                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck`     | Código 0                                                                                                     |
| `npm run lint`          | Código 0                                                                                                     |
| `npm run test`          | 7 archivos, 29 pruebas, 0 fallos                                                                             |
| `npm run test:coverage` | Sentencias 59.33 %, ramas 54.31 %, funciones 50 %, líneas 60.55 %                                            |
| `npm run test:e2e`      | 5 pruebas de Chromium, 0 fallos, 7.0 s                                                                       |
| `npm run build`         | Fragmento mayor 289.12 kB. SDK de Supabase 217.49 kB, gzip 56.22 kB. CSS 10.37 kB. Sin advertencia de 500 kB |
| `npm run check`         | Código 0. Incluyó formato, tipos, ESLint, 29 pruebas y la compilación                                        |

La meta de cobertura del 85 % no está cumplida.

## Bloqueos

- El correo de ejemplo.com fue rechazado por Supabase y el envío público quedó limitado. Las cuentas de prueba se aprovisionaron por SQL, con correo ya confirmado. El flujo público de confirmación no se recorrió de punta a punta.
- `claim_initial_administrator` ya se usó para la cuenta de prueba. Una persona real necesita otro alta privilegiada o la revocación de ese rol de prueba.
- No hay secretos de SonarQube.
