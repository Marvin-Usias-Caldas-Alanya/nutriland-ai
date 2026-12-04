# Matriz de mockups

Los SVG son reconstrucciones visuales de la versión publicada, rehechas el 2026-12-03. No son wireframes previos ni capturas. Las capturas reales están en `capturas-implementacion/` y solo cubren pantallas públicas. La galería está en [CATALOGO_MOCKUPS.md](CATALOGO_MOCKUPS.md). Los datos coinciden con [MATRIZ_MOCKUPS.csv](MATRIZ_MOCKUPS.csv).

## MK-001 — Portada

- **Actor:** Público
- **Ruta:** /
- **Objetivo:** Presentar la tienda y el buscador
- **Requisito:** RF-004
- **Historia:** HU-002
- **Componentes:** Encabezado, búsqueda, productos
- **Fuente:** `frontend/src/features/shell/pages/HomePage.tsx`
- **Mockup:** [MK-001](mockups/01-publico/MK-001.svg)
- **Imagen:** [PNG](mockups/png/MK-001.png)
- **Captura:** [capturas-implementacion/portada-escritorio-light.png](capturas-implementacion/portada-escritorio-light.png)
- **Prueba:** CP-015
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03
- **Observaciones:** La búsqueda es un estado de esta pantalla Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-002 — Catálogo

- **Actor:** Público
- **Ruta:** /catalogo
- **Objetivo:** Listar productos publicados
- **Requisito:** RF-004
- **Historia:** HU-002
- **Componentes:** Búsqueda, categoría, marca, orden y paginación
- **Fuente:** `frontend/src/features/catalog/pages/CatalogPage.tsx`
- **Mockup:** [MK-002](mockups/01-publico/MK-002.svg)
- **Imagen:** [PNG](mockups/png/MK-002.png)
- **Captura:** [capturas-implementacion/catalogo-escritorio-light.png](capturas-implementacion/catalogo-escritorio-light.png)
- **Prueba:** CP-007
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03
- **Observaciones:** Búsqueda y filtros no tienen ruta propia Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-003 — Detalle de producto

- **Actor:** Público
- **Ruta:** /catalogo/:slug
- **Objetivo:** Mostrar precio y existencia
- **Requisito:** RF-004, RF-021
- **Historia:** HU-002
- **Componentes:** Precio, existencia, imágenes y aviso
- **Fuente:** `frontend/src/features/catalog/pages/ProductPage.tsx`
- **Mockup:** [MK-003](mockups/01-publico/MK-003.svg)
- **Imagen:** [PNG](mockups/png/MK-003.png)
- **Captura:** [capturas-implementacion/detalle-escritorio-light.png](capturas-implementacion/detalle-escritorio-light.png)
- **Prueba:** No hay CP dedicado al detalle
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03
- **Observaciones:** La captura usa creatine-micronized-300-g Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-004 — Inicio de sesión

- **Actor:** Público
- **Ruta:** /iniciar-sesion
- **Objetivo:** Abrir una sesión
- **Requisito:** RF-001
- **Historia:** HU-001
- **Componentes:** Correo y contraseña
- **Fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup:** [MK-004](mockups/02-autenticacion/MK-004.svg)
- **Imagen:** [PNG](mockups/png/MK-004.png)
- **Captura:** [capturas-implementacion/iniciar-sesion-escritorio-light.png](capturas-implementacion/iniciar-sesion-escritorio-light.png)
- **Prueba:** CP-016
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03
- **Observaciones:** No se capturó una sesión iniciada Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-005 — Registro

- **Actor:** Público
- **Ruta:** /registro
- **Objetivo:** Crear un cliente
- **Requisito:** RF-001
- **Historia:** HU-001
- **Componentes:** Cuenta de cliente
- **Fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup:** [MK-005](mockups/02-autenticacion/MK-005.svg)
- **Imagen:** [PNG](mockups/png/MK-005.png)
- **Captura:** [capturas-implementacion/registro-escritorio-light.png](capturas-implementacion/registro-escritorio-light.png)
- **Prueba:** CP-008
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03
- **Observaciones:** El formulario no ofrece elegir rol Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-006 — Recuperación de contraseña

- **Actor:** Público
- **Ruta:** /recuperar-contrasena
- **Objetivo:** Solicitar el correo de recuperación
- **Requisito:** RF-019
- **Historia:** HU-006
- **Componentes:** Correo
- **Fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup:** [MK-006](mockups/02-autenticacion/MK-006.svg)
- **Imagen:** [PNG](mockups/png/MK-006.png)
- **Captura:** [capturas-implementacion/recuperar-escritorio-light.png](capturas-implementacion/recuperar-escritorio-light.png)
- **Prueba:** No hay CP de correo enviado
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03
- **Observaciones:** No se envió un correo en esta captura Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-007 — Actualización de contraseña

- **Actor:** Público
- **Ruta:** /actualizar-contrasena
- **Objetivo:** Definir la nueva contraseña
- **Requisito:** RF-019
- **Historia:** HU-006
- **Componentes:** Nueva contraseña
- **Fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup:** [MK-007](mockups/02-autenticacion/MK-007.svg)
- **Imagen:** [PNG](mockups/png/MK-007.png)
- **Captura:** [capturas-implementacion/actualizar-escritorio-light.png](capturas-implementacion/actualizar-escritorio-light.png)
- **Prueba:** No hay CP de actualización
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03
- **Observaciones:** La captura no completa el enlace de correo Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-008 — Espacio del cliente

- **Actor:** Cliente
- **Ruta:** /cliente
- **Objetivo:** Entrar al espacio autenticado
- **Requisito:** RF-001
- **Historia:** HU-001
- **Componentes:** Resumen del cliente
- **Fuente:** `frontend/src/features/customers/pages/CustomerHome.tsx`
- **Mockup:** [MK-008](mockups/03-cliente/MK-008.svg)
- **Imagen:** [PNG](mockups/png/MK-008.png)
- **Captura:** Pendiente del propietario
- **Prueba:** CP-018
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** CP-018 se ejecutó en local y se omite en CI Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-009 — Carrito

- **Actor:** Cliente
- **Ruta:** /carrito
- **Objetivo:** Revisar y confirmar productos
- **Requisito:** RF-007
- **Historia:** HU-002
- **Componentes:** Líneas y confirmación
- **Fuente:** `frontend/src/features/cart/pages/CartPage.tsx`
- **Mockup:** [MK-009](mockups/03-cliente/MK-009.svg)
- **Imagen:** [PNG](mockups/png/MK-009.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual del carrito
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** Sin sesión redirige a iniciar sesión Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-010 — Pedidos del cliente

- **Actor:** Cliente
- **Ruta:** /cliente/pedidos
- **Objetivo:** Consultar pedidos propios
- **Requisito:** RF-006
- **Historia:** HU-002
- **Componentes:** Lista de pedidos
- **Fuente:** `frontend/src/features/orders/pages/CustomerOrdersPage.tsx`
- **Mockup:** [MK-010](mockups/03-cliente/MK-010.svg)
- **Imagen:** [PNG](mockups/png/MK-010.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** No muestra pedidos de otros clientes Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-011 — Perfil

- **Actor:** Autenticado
- **Ruta:** /cuenta
- **Objetivo:** Ver el perfil sin editar el rol
- **Requisito:** RF-020
- **Historia:** HU-006
- **Componentes:** Datos básicos
- **Fuente:** `frontend/src/features/auth/pages/ProfilePage.tsx`
- **Mockup:** [MK-011](mockups/03-cliente/MK-011.svg)
- **Imagen:** [PNG](mockups/png/MK-011.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** La misma ruta sirve a los tres roles Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-012 — Asistente comercial

- **Actor:** Cliente
- **Ruta:** /cliente/asistente
- **Objetivo:** Conversar, confirmar y pedir una persona
- **Requisito:** RF-011, RF-027
- **Historia:** HU-007, HU-008
- **Componentes:** Mensajes, confirmación y handoff
- **Fuente:** `frontend/src/features/ai-assistant/pages/AssistantPage.tsx`
- **Mockup:** [MK-012](mockups/03-cliente/MK-012.svg)
- **Imagen:** [PNG](mockups/png/MK-012.png)
- **Captura:** Pendiente del propietario
- **Prueba:** CP-021 y EV-015
- **Estado:** Reconstrucción local del 2026-12-04. Captura autenticada pendiente. No está publicada.
- **Observaciones:** Historial con título y fecha, burbujas, Markdown, compositor y solicitud humana. El SVG se actualizó con la interfaz local. El PNG anterior no se regeneró en esta corrida.

## MK-013 — Operación de tienda

- **Actor:** Empleado
- **Ruta:** /equipo
- **Objetivo:** Operar pedidos y venta de mostrador
- **Requisito:** RF-006
- **Historia:** HU-003
- **Componentes:** Escritorio y venta
- **Fuente:** `frontend/src/features/staff/pages/EmployeeDesk.tsx`
- **Mockup:** [MK-013](mockups/04-empleado/MK-013.svg)
- **Imagen:** [PNG](mockups/png/MK-013.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** La venta de mostrador no tiene ruta aparte Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-014 — Inventario del empleado

- **Actor:** Empleado
- **Ruta:** /equipo/inventario
- **Objetivo:** Consultar el inventario permitido
- **Requisito:** RF-005
- **Historia:** HU-003
- **Componentes:** Existencias y movimientos
- **Fuente:** `frontend/src/features/admin/pages/AdminInventoryPage.tsx`
- **Mockup:** [MK-014](mockups/04-empleado/MK-014.svg)
- **Imagen:** [PNG](mockups/png/MK-014.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** Comparte componente con el administrador Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-015 — Pedidos del empleado

- **Actor:** Empleado
- **Ruta:** /equipo/pedidos
- **Objetivo:** Gestionar pedidos
- **Requisito:** RF-006
- **Historia:** HU-003
- **Componentes:** Lista y transición
- **Fuente:** `frontend/src/features/admin/pages/AdminOrdersPage.tsx`
- **Mockup:** [MK-015](mockups/04-empleado/MK-015.svg)
- **Imagen:** [PNG](mockups/png/MK-015.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** Comparte componente con el administrador Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-016 — Bandeja

- **Actor:** Empleado
- **Ruta:** /equipo/bandeja
- **Objetivo:** Atender, usar copiloto y resolver
- **Requisito:** RF-012, RF-028
- **Historia:** HU-003, HU-009
- **Componentes:** Cola, conversación y copiloto
- **Fuente:** `frontend/src/features/employee-inbox/pages/InboxPage.tsx`
- **Mockup:** [MK-016](mockups/04-empleado/MK-016.svg)
- **Imagen:** [PNG](mockups/png/MK-016.png)
- **Captura:** Pendiente del propietario
- **Prueba:** Prueba E2E de handoff
- **Estado:** Reconstrucción local del 2026-12-04. Captura autenticada pendiente. No está publicada.
- **Observaciones:** Cola con estado legible, conversación, respuesta, resolución, devolución y copiloto privado. El SVG se actualizó. El PNG anterior no se regeneró en esta corrida.

## MK-017 — Resumen comercial

- **Actor:** Administrador
- **Ruta:** /admin
- **Objetivo:** Ver indicadores sin fixtures
- **Requisito:** RF-014
- **Historia:** HU-005
- **Componentes:** Métricas, gráfico y límites
- **Fuente:** `frontend/src/features/admin/pages/AdminDashboard.tsx`
- **Mockup:** [MK-017](mockups/05-administrador/MK-017.svg)
- **Imagen:** [PNG](mockups/png/MK-017.png)
- **Captura:** Pendiente del propietario
- **Prueba:** EV-014, EV-024
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** El propietario conservó la captura de Límites vigentes Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-018 — Productos

- **Actor:** Administrador
- **Ruta:** /admin/productos
- **Objetivo:** Mantener el catálogo
- **Requisito:** RF-004
- **Historia:** HU-010
- **Componentes:** Lista de productos
- **Fuente:** `frontend/src/features/admin/pages/AdminProductsPage.tsx`
- **Mockup:** [MK-018](mockups/05-administrador/MK-018.svg)
- **Imagen:** [PNG](mockups/png/MK-018.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** No crea productos fuera del catálogo importado en esta evidencia Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-019 — Inventario administrativo

- **Actor:** Administrador
- **Ruta:** /admin/inventario
- **Objetivo:** Revisar existencias
- **Requisito:** RF-005, RF-022
- **Historia:** HU-010
- **Componentes:** Saldos y filtro de prueba
- **Fuente:** `frontend/src/features/admin/pages/AdminInventoryPage.tsx`
- **Mockup:** [MK-019](mockups/05-administrador/MK-019.svg)
- **Imagen:** [PNG](mockups/png/MK-019.png)
- **Captura:** Pendiente del propietario
- **Prueba:** EV-014
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** La existencia desconocida no se muestra como cero Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-020 — Pedidos administrativos

- **Actor:** Administrador
- **Ruta:** /admin/pedidos
- **Objetivo:** Supervisar pedidos
- **Requisito:** RF-006
- **Historia:** HU-005
- **Componentes:** Pedidos
- **Fuente:** `frontend/src/features/admin/pages/AdminOrdersPage.tsx`
- **Mockup:** [MK-020](mockups/05-administrador/MK-020.svg)
- **Imagen:** [PNG](mockups/png/MK-020.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-021 — Ventas

- **Actor:** Administrador
- **Ruta:** /admin/ventas
- **Objetivo:** Consultar y exportar ventas
- **Requisito:** RF-006, RF-015
- **Historia:** HU-005
- **Componentes:** Ventas y CSV
- **Fuente:** `frontend/src/features/admin/pages/AdminSalesPage.tsx`
- **Mockup:** [MK-021](mockups/05-administrador/MK-021.svg)
- **Imagen:** [PNG](mockups/png/MK-021.png)
- **Captura:** Pendiente del propietario
- **Prueba:** EV-014
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** La exportación es una acción de esta ruta Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-022 — Promociones

- **Actor:** Administrador
- **Ruta:** /admin/promociones
- **Objetivo:** Gestionar promociones
- **Requisito:** RF-008
- **Historia:** No hay HU específica
- **Componentes:** Promociones
- **Fuente:** `frontend/src/features/admin/pages/AdminPromotionsPage.tsx`
- **Mockup:** [MK-022](mockups/05-administrador/MK-022.svg)
- **Imagen:** [PNG](mockups/png/MK-022.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-023 — Clientes

- **Actor:** Administrador
- **Ruta:** /admin/clientes
- **Objetivo:** Consultar clientes y usuarios
- **Requisito:** RF-003
- **Historia:** HU-005
- **Componentes:** Clientes
- **Fuente:** `frontend/src/features/admin/pages/AdminCustomersPage.tsx`
- **Mockup:** [MK-023](mockups/05-administrador/MK-023.svg)
- **Imagen:** [PNG](mockups/png/MK-023.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** No se capturaron datos de clientes Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-024 — Conocimiento

- **Actor:** Administrador
- **Ruta:** /admin/conocimiento
- **Objetivo:** Mantener la base textual
- **Requisito:** RF-025
- **Historia:** No hay HU específica
- **Componentes:** Documentos
- **Fuente:** `frontend/src/features/knowledge-base/pages/KnowledgePage.tsx`
- **Mockup:** [MK-024](mockups/05-administrador/MK-024.svg)
- **Imagen:** [PNG](mockups/png/MK-024.png)
- **Captura:** Pendiente del propietario
- **Prueba:** EV-016
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** No administra embeddings Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-025 — Contenido

- **Actor:** Administrador
- **Ruta:** /admin/contenido
- **Objetivo:** Generar y revisar borradores
- **Requisito:** RF-010
- **Historia:** HU-004
- **Componentes:** Generación y aprobación
- **Fuente:** `frontend/src/features/marketing-ai/pages/MarketingPage.tsx`
- **Mockup:** [MK-025](mockups/05-administrador/MK-025.svg)
- **Imagen:** [PNG](mockups/png/MK-025.png)
- **Captura:** Pendiente del propietario
- **Prueba:** EV-018
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** No publica en una red Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-026 — Calendario

- **Actor:** Administrador
- **Ruta:** /admin/calendario
- **Objetivo:** Planificar contenido
- **Requisito:** RF-009
- **Historia:** HU-004
- **Componentes:** Calendario
- **Fuente:** `frontend/src/features/marketing-ai/pages/CalendarPage.tsx`
- **Mockup:** [MK-026](mockups/05-administrador/MK-026.svg)
- **Imagen:** [PNG](mockups/png/MK-026.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** La publicación externa sigue siendo manual Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-027 — Consulta administrativa

- **Actor:** Administrador
- **Ruta:** /admin/consulta
- **Objetivo:** Preguntar por indicadores
- **Requisito:** RF-014, RF-026
- **Historia:** HU-007
- **Componentes:** Consulta
- **Fuente:** `frontend/src/features/administrative-ai/pages/AdminAssistantPage.tsx`
- **Mockup:** [MK-027](mockups/05-administrador/MK-027.svg)
- **Imagen:** [PNG](mockups/png/MK-027.png)
- **Captura:** Pendiente del propietario
- **Prueba:** EV-014
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-028 — Supervisión

- **Actor:** Administrador
- **Ruta:** /admin/supervision
- **Objetivo:** Filtrar y exportar eventos
- **Requisito:** RF-018, RF-030
- **Historia:** HU-005
- **Componentes:** Eventos y CSV
- **Fuente:** `frontend/src/features/ai-monitoring/pages/MonitoringPage.tsx`
- **Mockup:** [MK-028](mockups/05-administrador/MK-028.svg)
- **Imagen:** [PNG](mockups/png/MK-028.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** La exportación es una acción de esta ruta Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.

## MK-029 — Diagnóstico

- **Actor:** Administrador
- **Ruta:** /admin/diagnostico
- **Objetivo:** Revisar el diagnóstico técnico
- **Requisito:** RF-016
- **Historia:** HU-005
- **Componentes:** Diagnóstico
- **Fuente:** `frontend/src/features/shell/pages/DiagnosticsPage.tsx`
- **Mockup:** [MK-029](mockups/05-administrador/MK-029.svg)
- **Imagen:** [PNG](mockups/png/MK-029.png)
- **Captura:** Pendiente del propietario
- **Prueba:** No hay CP visual
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
- **Observaciones:** No sustituye una auditoría Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
