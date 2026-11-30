# Casos de prueba

| ID     | Qué protege                                                                           | Prueba                                                       | Estado  |
| ------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------- |
| CP-001 | Solo existen los tres roles preliminares                                              | `frontend/tests/unit/roles.test.ts`                          | Escrito |
| CP-002 | El identificador de fase tiene dos dígitos                                            | `frontend/tests/unit/roles.test.ts`                          | Escrito |
| CP-003 | La configuración pública rechaza URL, entorno o clave inválidos                       | `frontend/tests/unit/public-env.test.ts`                     | Escrito |
| CP-004 | El cliente anónimo no se crea sin credenciales y sí con URL y clave pública de prueba | `frontend/tests/unit/public-env.test.ts`                     | Escrito |
| CP-005 | El tema respeta el valor guardado y no asume oscuro sin `matchMedia`                  | `frontend/tests/unit/theme.test.ts`                          | Escrito |
| CP-006 | La pantalla inicial informa el estado y el botón de tema cambia a oscuro              | `frontend/tests/components/home-page.test.tsx`               | Escrito |
| CP-007 | La ruta `/` muestra el mismo estado en un navegador                                   | `tests/e2e/home.spec.ts`                                     | Escrito |
| CP-008 | El registro rechaza un campo de rol                                                   | `frontend/tests/unit/access.test.ts`                         | Escrito |
| CP-009 | La decisión de acceso no eleva privilegios ni inventa rol                             | `frontend/tests/unit/access.test.ts` y `login-form.test.tsx` | Escrito |
| CP-010 | El inicio de sesión sin cliente no informa éxito                                      | `frontend/tests/unit/access.test.ts` y `login-form.test.tsx` | Escrito |
| CP-011 | La validación del formulario bloquea un envío vacío                                   | `frontend/tests/components/login-form.test.tsx`              | Escrito |
| CP-012 | Las transiciones de conversación prohibidas se rechazan en el contrato                | `frontend/tests/unit/access.test.ts`                         | Escrito |
| CP-013 | El precio público en unidades menores se convierte a PEN                              | `frontend/tests/unit/access.test.ts`                         | Escrito |

RLS no tiene un caso ejecutado: no hay PostgreSQL de prueba en esta fase.
