# Requisitos funcionales

La tabla siguiente conserva el estado de **propuesta** con el que se redactó en la fase 02. No se acepta como requisito definitivo de la tesis. Al cierre de v1.0.0 la mayoría tiene implementación técnica; el estado por identificador está en [MATRIZ_TRAZABILIDAD_INTEGRAL.md](MATRIZ_TRAZABILIDAD_INTEGRAL.md). RF-013 sigue sin pantalla.

| ID     | Capacidad propuesta                                       | Módulo previsto    |
| ------ | --------------------------------------------------------- | ------------------ |
| RF-001 | Registrarse e iniciar sesión                              | Autenticación      |
| RF-002 | Autorizar acciones según rol                              | Autorización       |
| RF-003 | Administrar usuarios, clientes y empleados                | Usuarios           |
| RF-004 | Consultar y mantener el catálogo, sus categorías y marcas | Catálogo           |
| RF-005 | Controlar inventario                                      | Inventario         |
| RF-006 | Registrar ventas y pedidos                                | Ventas y pedidos   |
| RF-007 | Armar un carrito                                          | Carrito            |
| RF-008 | Gestionar promociones y campañas                          | Promociones        |
| RF-009 | Programar contenido de redes sociales                     | Redes y calendario |
| RF-010 | Generar contenido y someterlo a aprobación humana         | IA editorial       |
| RF-011 | Atender por chatbot y transferir a una persona            | Chatbot y handoff  |
| RF-012 | Revisar una bandeja de conversaciones                     | Bandeja            |
| RF-013 | Recibir notificaciones                                    | Notificaciones     |
| RF-014 | Ver un tablero administrativo                             | Dashboard          |
| RF-015 | Exportar reportes                                         | Reportes           |
| RF-016 | Auditar operaciones                                       | Auditoría          |
| RF-017 | Configurar datos de la empresa                            | Configuración      |
| RF-018 | Instrumentar indicadores de la investigación              | Instrumentación    |

| RF-019 | Recuperar y actualizar la contraseña | Autenticación |
| RF-020 | Mantener un perfil básico sin editar el rol | Perfiles |
| RF-021 | Registrar variantes, imágenes y nutrición cuando exista | Catálogo |
| RF-022 | Controlar lotes, vencimiento y movimientos | Inventario |
| RF-023 | Registrar consultas, leads y oportunidades | Clientes |
| RF-024 | Informar un pago sin marcarlo verificado desde el cliente | Ventas |
| RF-025 | Conservar conocimiento empresarial versionado | IA |
| RF-026 | Limitar las herramientas de cada asistente | IA |
| RF-027 | Transicionar conversaciones y handoff con motivo | Handoff |
| RF-028 | Guardar sugerencias privadas del copiloto | Handoff |
| RF-029 | Importar catálogo de forma idempotente y en dry-run | Catálogo |
| RF-030 | Registrar eventos con origen de prueba, demostración u observación | Investigación |

## Confirmado en la fase 02

En la fase 02 estaban implementadas las pantallas de autenticación y la protección de rutas. El esquema cubría RF-001 a RF-030 como estructura. El registro solo crea clientes. Aquella frase «sin credenciales de Supabase no hay una sesión real» describe esa fase. Después hubo sesión de cuentas de prueba y un administrador humano. RF-013 sigue sin ruta.
