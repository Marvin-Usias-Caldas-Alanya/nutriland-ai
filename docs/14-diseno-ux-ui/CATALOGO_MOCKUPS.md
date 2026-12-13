# Catálogo de mockups

Los 29 archivos conservan los identificadores MK-001 a MK-029. El 2026-12-03 se rehicieron como reconstrucciones visuales de la interfaz publicada en v1.0.0. No son diseños históricos anteriores al desarrollo ni capturas. Las capturas reales siguen siendo solo las públicas de `capturas-implementacion/`.

Cada SVG permanece editable en `mockups/`. El PNG de alta resolución, 2880 px de ancho, está en `mockups/png/` y sirve para insertarlo en Word. Se generó con `@resvg/resvg-js`, herramienta gratuita, fuera de las dependencias del proyecto.

## Público

### MK-001 — Portada

![MK-001 Portada](mockups/png/MK-001.png)

- **Identificador:** MK-001
- **Nombre:** Portada
- **Actor:** Público
- **Ruta:** `/`
- **Objetivo:** Presentar la tienda y el buscador
- **Componentes:** Encabezado, búsqueda, productos
- **Requisitos:** RF-004
- **Interacciones:** La búsqueda es un estado de esta pantalla Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/shell/pages/HomePage.tsx`
- **Mockup editable:** [MK-001.svg](mockups/01-publico/MK-001.svg)
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03

### MK-002 — Catálogo

![MK-002 Catálogo](mockups/png/MK-002.png)

- **Identificador:** MK-002
- **Nombre:** Catálogo
- **Actor:** Público
- **Ruta:** `/catalogo`
- **Objetivo:** Listar productos publicados
- **Componentes:** Búsqueda, categoría, marca, orden y paginación
- **Requisitos:** RF-004
- **Interacciones:** Búsqueda y filtros no tienen ruta propia Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/catalog/pages/CatalogPage.tsx`
- **Mockup editable:** [MK-002.svg](mockups/01-publico/MK-002.svg)
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03

### MK-003 — Detalle de producto

![MK-003 Detalle de producto](mockups/png/MK-003.png)

- **Identificador:** MK-003
- **Nombre:** Detalle de producto
- **Actor:** Público
- **Ruta:** `/catalogo/:slug`
- **Objetivo:** Mostrar precio y existencia
- **Componentes:** Precio, existencia, imágenes y aviso
- **Requisitos:** RF-004, RF-021
- **Interacciones:** La captura usa creatine-micronized-300-g Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/catalog/pages/ProductPage.tsx`
- **Mockup editable:** [MK-003.svg](mockups/01-publico/MK-003.svg)
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03

### MK-004 — Inicio de sesión

![MK-004 Inicio de sesión](mockups/png/MK-004.png)

- **Identificador:** MK-004
- **Nombre:** Inicio de sesión
- **Actor:** Público
- **Ruta:** `/iniciar-sesion`
- **Objetivo:** Abrir una sesión
- **Componentes:** Correo y contraseña
- **Requisitos:** RF-001
- **Interacciones:** No se capturó una sesión iniciada Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup editable:** [MK-004.svg](mockups/02-autenticacion/MK-004.svg)
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03

### MK-005 — Registro

![MK-005 Registro](mockups/png/MK-005.png)

- **Identificador:** MK-005
- **Nombre:** Registro
- **Actor:** Público
- **Ruta:** `/registro`
- **Objetivo:** Crear un cliente
- **Componentes:** Cuenta de cliente
- **Requisitos:** RF-001
- **Interacciones:** El formulario no ofrece elegir rol Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup editable:** [MK-005.svg](mockups/02-autenticacion/MK-005.svg)
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03

### MK-006 — Recuperación de contraseña

![MK-006 Recuperación de contraseña](mockups/png/MK-006.png)

- **Identificador:** MK-006
- **Nombre:** Recuperación de contraseña
- **Actor:** Público
- **Ruta:** `/recuperar-contrasena`
- **Objetivo:** Solicitar el correo de recuperación
- **Componentes:** Correo
- **Requisitos:** RF-019
- **Interacciones:** No se envió un correo en esta captura Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup editable:** [MK-006.svg](mockups/02-autenticacion/MK-006.svg)
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03

### MK-007 — Actualización de contraseña

![MK-007 Actualización de contraseña](mockups/png/MK-007.png)

- **Identificador:** MK-007
- **Nombre:** Actualización de contraseña
- **Actor:** Público
- **Ruta:** `/actualizar-contrasena`
- **Objetivo:** Definir la nueva contraseña
- **Componentes:** Nueva contraseña
- **Requisitos:** RF-019
- **Interacciones:** La captura no completa el enlace de correo Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/auth/components/AuthForms.tsx`
- **Mockup editable:** [MK-007.svg](mockups/02-autenticacion/MK-007.svg)
- **Estado:** Reconstrucción y captura real. Detalle visual del 2026-12-03

## Cliente

### MK-008 — Espacio del cliente

![MK-008 Espacio del cliente](mockups/png/MK-008.png)

- **Identificador:** MK-008
- **Nombre:** Espacio del cliente
- **Actor:** Cliente
- **Ruta:** `/cliente`
- **Objetivo:** Entrar al espacio autenticado
- **Componentes:** Resumen del cliente
- **Requisitos:** RF-001
- **Interacciones:** CP-018 se ejecutó en local y se omite en CI Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/customers/pages/CustomerHome.tsx`
- **Mockup editable:** [MK-008.svg](mockups/03-cliente/MK-008.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-009 — Carrito

![MK-009 Carrito](mockups/png/MK-009.png)

- **Identificador:** MK-009
- **Nombre:** Carrito
- **Actor:** Cliente
- **Ruta:** `/carrito`
- **Objetivo:** Revisar y confirmar productos
- **Componentes:** Líneas y confirmación
- **Requisitos:** RF-007
- **Interacciones:** Sin sesión redirige a iniciar sesión Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/cart/pages/CartPage.tsx`
- **Mockup editable:** [MK-009.svg](mockups/03-cliente/MK-009.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-010 — Pedidos del cliente

![MK-010 Pedidos del cliente](mockups/png/MK-010.png)

- **Identificador:** MK-010
- **Nombre:** Pedidos del cliente
- **Actor:** Cliente
- **Ruta:** `/cliente/pedidos`
- **Objetivo:** Consultar pedidos propios
- **Componentes:** Lista de pedidos
- **Requisitos:** RF-006
- **Interacciones:** No muestra pedidos de otros clientes Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/orders/pages/CustomerOrdersPage.tsx`
- **Mockup editable:** [MK-010.svg](mockups/03-cliente/MK-010.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-012 — Asistente comercial

![MK-012 Asistente comercial](mockups/png/MK-012.png)

- **Identificador:** MK-012
- **Nombre:** Asistente comercial
- **Actor:** Cliente
- **Ruta:** `/cliente/asistente`
- **Objetivo:** Conversar, confirmar y pedir una persona
- **Componentes:** Mensajes, confirmación y handoff
- **Requisitos:** RF-011, RF-027
- **Interacciones:** Historial con título y fecha, burbujas, Markdown, compositor y solicitud humana. El PNG sigue siendo la reconstrucción anterior; el SVG es el del 2026-12-04.
- **Archivo fuente:** `frontend/src/features/ai-assistant/pages/AssistantPage.tsx`
- **Mockup editable:** [MK-012.svg](mockups/03-cliente/MK-012.svg)
- **Estado:** SVG local del 2026-12-04. Captura autenticada pendiente. No está publicada.

## Autenticado

### MK-011 — Perfil

![MK-011 Perfil](mockups/png/MK-011.png)

- **Identificador:** MK-011
- **Nombre:** Perfil
- **Actor:** Autenticado
- **Ruta:** `/cuenta`
- **Objetivo:** Ver el perfil sin editar el rol
- **Componentes:** Datos básicos
- **Requisitos:** RF-020
- **Interacciones:** La misma ruta sirve a los tres roles Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/auth/pages/ProfilePage.tsx`
- **Mockup editable:** [MK-011.svg](mockups/03-cliente/MK-011.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

## Empleado

### MK-013 — Operación de tienda

![MK-013 Operación de tienda](mockups/png/MK-013.png)

- **Identificador:** MK-013
- **Nombre:** Operación de tienda
- **Actor:** Empleado
- **Ruta:** `/equipo`
- **Objetivo:** Operar pedidos y venta de mostrador
- **Componentes:** Escritorio y venta
- **Requisitos:** RF-006
- **Interacciones:** La venta de mostrador no tiene ruta aparte Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/staff/pages/EmployeeDesk.tsx`
- **Mockup editable:** [MK-013.svg](mockups/04-empleado/MK-013.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-014 — Inventario del empleado

![MK-014 Inventario del empleado](mockups/png/MK-014.png)

- **Identificador:** MK-014
- **Nombre:** Inventario del empleado
- **Actor:** Empleado
- **Ruta:** `/equipo/inventario`
- **Objetivo:** Consultar el inventario permitido
- **Componentes:** Existencias y movimientos
- **Requisitos:** RF-005
- **Interacciones:** Comparte componente con el administrador Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminInventoryPage.tsx`
- **Mockup editable:** [MK-014.svg](mockups/04-empleado/MK-014.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-015 — Pedidos del empleado

![MK-015 Pedidos del empleado](mockups/png/MK-015.png)

- **Identificador:** MK-015
- **Nombre:** Pedidos del empleado
- **Actor:** Empleado
- **Ruta:** `/equipo/pedidos`
- **Objetivo:** Gestionar pedidos
- **Componentes:** Lista y transición
- **Requisitos:** RF-006
- **Interacciones:** Comparte componente con el administrador Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminOrdersPage.tsx`
- **Mockup editable:** [MK-015.svg](mockups/04-empleado/MK-015.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-016 — Bandeja

![MK-016 Bandeja](mockups/png/MK-016.png)

- **Identificador:** MK-016
- **Nombre:** Bandeja
- **Actor:** Empleado
- **Ruta:** `/equipo/bandeja`
- **Objetivo:** Atender, usar copiloto y resolver
- **Componentes:** Cola, conversación y copiloto
- **Requisitos:** RF-012, RF-028
- **Interacciones:** Cola con estado legible, respuesta del empleado, resolución, devolución y copiloto privado. El PNG sigue siendo la reconstrucción anterior; el SVG es el del 2026-12-04.
- **Archivo fuente:** `frontend/src/features/employee-inbox/pages/InboxPage.tsx`
- **Mockup editable:** [MK-016.svg](mockups/04-empleado/MK-016.svg)
- **Estado:** SVG local del 2026-12-04. Captura autenticada pendiente. No está publicada.

## Administrador

### MK-017 — Resumen comercial

![MK-017 Resumen comercial](mockups/png/MK-017.png)

- **Identificador:** MK-017
- **Nombre:** Resumen comercial
- **Actor:** Administrador
- **Ruta:** `/admin`
- **Objetivo:** Ver indicadores sin fixtures
- **Componentes:** Métricas, gráfico y límites
- **Requisitos:** RF-014
- **Interacciones:** El propietario conservó la captura de Límites vigentes Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminDashboard.tsx`
- **Mockup editable:** [MK-017.svg](mockups/05-administrador/MK-017.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-018 — Productos

![MK-018 Productos](mockups/png/MK-018.png)

- **Identificador:** MK-018
- **Nombre:** Productos
- **Actor:** Administrador
- **Ruta:** `/admin/productos`
- **Objetivo:** Mantener el catálogo
- **Componentes:** Lista de productos
- **Requisitos:** RF-004
- **Interacciones:** No crea productos fuera del catálogo importado en esta evidencia Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminProductsPage.tsx`
- **Mockup editable:** [MK-018.svg](mockups/05-administrador/MK-018.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-019 — Inventario administrativo

![MK-019 Inventario administrativo](mockups/png/MK-019.png)

- **Identificador:** MK-019
- **Nombre:** Inventario administrativo
- **Actor:** Administrador
- **Ruta:** `/admin/inventario`
- **Objetivo:** Revisar existencias
- **Componentes:** Saldos y filtro de prueba
- **Requisitos:** RF-005, RF-022
- **Interacciones:** La existencia desconocida no se muestra como cero Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminInventoryPage.tsx`
- **Mockup editable:** [MK-019.svg](mockups/05-administrador/MK-019.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-020 — Pedidos administrativos

![MK-020 Pedidos administrativos](mockups/png/MK-020.png)

- **Identificador:** MK-020
- **Nombre:** Pedidos administrativos
- **Actor:** Administrador
- **Ruta:** `/admin/pedidos`
- **Objetivo:** Supervisar pedidos
- **Componentes:** Pedidos
- **Requisitos:** RF-006
- **Interacciones:** Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminOrdersPage.tsx`
- **Mockup editable:** [MK-020.svg](mockups/05-administrador/MK-020.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-021 — Ventas

![MK-021 Ventas](mockups/png/MK-021.png)

- **Identificador:** MK-021
- **Nombre:** Ventas
- **Actor:** Administrador
- **Ruta:** `/admin/ventas`
- **Objetivo:** Consultar y exportar ventas
- **Componentes:** Ventas y CSV
- **Requisitos:** RF-006, RF-015
- **Interacciones:** La exportación es una acción de esta ruta Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminSalesPage.tsx`
- **Mockup editable:** [MK-021.svg](mockups/05-administrador/MK-021.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-022 — Promociones

![MK-022 Promociones](mockups/png/MK-022.png)

- **Identificador:** MK-022
- **Nombre:** Promociones
- **Actor:** Administrador
- **Ruta:** `/admin/promociones`
- **Objetivo:** Gestionar promociones
- **Componentes:** Promociones
- **Requisitos:** RF-008
- **Interacciones:** Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminPromotionsPage.tsx`
- **Mockup editable:** [MK-022.svg](mockups/05-administrador/MK-022.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-023 — Clientes

![MK-023 Clientes](mockups/png/MK-023.png)

- **Identificador:** MK-023
- **Nombre:** Clientes
- **Actor:** Administrador
- **Ruta:** `/admin/clientes`
- **Objetivo:** Consultar clientes y usuarios
- **Componentes:** Clientes
- **Requisitos:** RF-003
- **Interacciones:** No se capturaron datos de clientes Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/admin/pages/AdminCustomersPage.tsx`
- **Mockup editable:** [MK-023.svg](mockups/05-administrador/MK-023.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-024 — Conocimiento

![MK-024 Conocimiento](mockups/png/MK-024.png)

- **Identificador:** MK-024
- **Nombre:** Conocimiento
- **Actor:** Administrador
- **Ruta:** `/admin/conocimiento`
- **Objetivo:** Mantener la base textual
- **Componentes:** Documentos
- **Requisitos:** RF-025
- **Interacciones:** No administra embeddings Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/knowledge-base/pages/KnowledgePage.tsx`
- **Mockup editable:** [MK-024.svg](mockups/05-administrador/MK-024.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-025 — Contenido

![MK-025 Contenido](mockups/png/MK-025.png)

- **Identificador:** MK-025
- **Nombre:** Contenido
- **Actor:** Administrador
- **Ruta:** `/admin/contenido`
- **Objetivo:** Generar y revisar borradores
- **Componentes:** Generación y aprobación
- **Requisitos:** RF-010
- **Interacciones:** No publica en una red Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/marketing-ai/pages/MarketingPage.tsx`
- **Mockup editable:** [MK-025.svg](mockups/05-administrador/MK-025.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-026 — Calendario

![MK-026 Calendario](mockups/png/MK-026.png)

- **Identificador:** MK-026
- **Nombre:** Calendario
- **Actor:** Administrador
- **Ruta:** `/admin/calendario`
- **Objetivo:** Planificar contenido
- **Componentes:** Calendario
- **Requisitos:** RF-009
- **Interacciones:** La publicación externa sigue siendo manual Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/marketing-ai/pages/CalendarPage.tsx`
- **Mockup editable:** [MK-026.svg](mockups/05-administrador/MK-026.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-027 — Consulta administrativa

![MK-027 Consulta administrativa](mockups/png/MK-027.png)

- **Identificador:** MK-027
- **Nombre:** Consulta administrativa
- **Actor:** Administrador
- **Ruta:** `/admin/consulta`
- **Objetivo:** Preguntar por indicadores
- **Componentes:** Consulta
- **Requisitos:** RF-014, RF-026
- **Interacciones:** Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/administrative-ai/pages/AdminAssistantPage.tsx`
- **Mockup editable:** [MK-027.svg](mockups/05-administrador/MK-027.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-028 — Supervisión

![MK-028 Supervisión](mockups/png/MK-028.png)

- **Identificador:** MK-028
- **Nombre:** Supervisión
- **Actor:** Administrador
- **Ruta:** `/admin/supervision`
- **Objetivo:** Filtrar y exportar eventos
- **Componentes:** Eventos y CSV
- **Requisitos:** RF-018, RF-030
- **Interacciones:** La exportación es una acción de esta ruta Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/ai-monitoring/pages/MonitoringPage.tsx`
- **Mockup editable:** [MK-028.svg](mockups/05-administrador/MK-028.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03

### MK-029 — Diagnóstico

![MK-029 Diagnóstico](mockups/png/MK-029.png)

- **Identificador:** MK-029
- **Nombre:** Diagnóstico
- **Actor:** Administrador
- **Ruta:** `/admin/diagnostico`
- **Objetivo:** Revisar el diagnóstico técnico
- **Componentes:** Diagnóstico
- **Requisitos:** RF-016
- **Interacciones:** No sustituye una auditoría Reconstrucción visual de la interfaz publicada. No es un diseño anterior al desarrollo.
- **Archivo fuente:** `frontend/src/features/shell/pages/DiagnosticsPage.tsx`
- **Mockup editable:** [MK-029.svg](mockups/05-administrador/MK-029.svg)
- **Estado:** Reconstrucción. Captura pendiente. Detalle visual del 2026-12-03
