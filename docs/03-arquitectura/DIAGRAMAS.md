# Diagramas

Los diagramas describen el sistema publicado en v1.0.0 y las correcciones locales que todavía no están desplegadas. No sustituyen el conteo SQL. La fase 03 contó 55 tablas públicas; el cierre contó 56. El diccionario nombra esas 56. Este conjunto es Mermaid editable. No es un modelo UML completo. El 2026-12-03 se analizaron 16 bloques Mermaid de este archivo y de [DIAGRAMAS_COMPLEMENTARIOS.md](DIAGRAMAS_COMPLEMENTARIOS.md) con Mermaid 11 en Node.js. Los 16 parsearon. No se exportó una imagen por diagrama: el validador no sustituye un render en el navegador.

## Contenedores

```mermaid
flowchart LR
  persona[Persona usuaria]
  web[Frontend React]
  auth[Supabase Auth]
  db[(PostgreSQL con RLS)]
  ia[Proveedor de IA]

  persona --> web
  web --> auth
  web --> db
  db --> ia
```

El frontend consulta Auth y PostgreSQL con la clave pública. La Edge Function `assistant` es la única que llama a Gemini y usa la clave de servidor.

## Identidad

```mermaid
erDiagram
  profiles ||--o{ user_roles : tiene
  roles ||--o{ user_roles : asigna
  roles ||--o{ role_permissions : concede
  permissions ||--o{ role_permissions : compone
  profiles ||--|| customers : abre
```

## Catálogo e inventario

```mermaid
erDiagram
  categories ||--o{ products : clasifica
  brands ||--o{ products : marca
  products ||--o{ product_variants : presenta
  product_variants ||--o{ inventory_balances : almacena
  inventory_lots ||--o{ inventory_balances : lote
  product_variants ||--o{ inventory_movements : mueve
```

## Ventas y conversaciones

```mermaid
erDiagram
  customers ||--o{ orders : pide
  orders ||--o{ order_items : detalla
  orders ||--o| sales : puede_registrar
  customers ||--o{ conversations : consulta
  conversations ||--o{ messages : contiene
  conversations ||--o{ handoff_requests : transfiere
  conversations ||--o{ conversation_assignments : asigna
  conversations ||--o{ copilot_suggestions : sugiere
```

## Despliegue

```mermaid
flowchart LR
  develop[develop]
  pr[Pull request 1]
  main[main]
  actions[GitHub Actions]
  sonar[SonarQube Cloud]
  vercel[Vercel Hobby]
  supabase[Supabase]
  gemini[Gemini]

  develop --> pr --> main
  pr --> actions --> sonar
  main --> vercel
  vercel --> supabase
  supabase --> gemini
```

`v1.0.0` está en `main` y en https://nutriland-ai.vercel.app/. Gemini solo lo llama la función `assistant`. Las transiciones completas, incluidas las que llegan a `CLOSED`, están en `private.conversation_transition_allowed`.

## Handoff

```mermaid
stateDiagram-v2
  [*] --> AI_ACTIVE
  AI_ACTIVE --> HANDOFF_REQUESTED
  HANDOFF_REQUESTED --> QUEUED
  QUEUED --> ASSIGNED
  ASSIGNED --> HUMAN_ACTIVE
  HUMAN_ACTIVE --> RESOLVED
  RESOLVED --> AI_RESUMED
  AI_ACTIVE --> CLOSED
```

Durante `HUMAN_ACTIVE` el asistente comercial no responde solo. El copiloto puede dejar una sugerencia privada.

## Arquitectura general

```mermaid
flowchart TB
  persona[Persona]
  web[Frontend React en Vercel]
  auth[Supabase Auth]
  datos[(PostgreSQL con RLS)]
  funcion[Edge Function assistant]
  gemini[Gemini gratuito]

  persona --> web
  web --> auth
  web --> datos
  web --> funcion
  funcion --> datos
  funcion --> gemini
```

La clave pública llega al navegador. La clave de servicio y la clave de Gemini permanecen en el servidor.

## Casos de uso observados

```mermaid
flowchart LR
  visitante[Visitante]
  cliente[Cliente]
  empleado[Empleado]
  administrador[Administrador]
  visitante --> ver[Consultar catálogo publicado]
  cliente --> pedir[Confirmar un carrito]
  cliente --> preguntar[Consultar al asistente]
  empleado --> atender[Atender la bandeja]
  administrador --> supervisar[Supervisar indicadores]
```

Es un mapa de actores y objetivos verificados en las rutas. No usa la notación gráfica UML de casos de uso.

## Actividad de una consulta comercial

```mermaid
flowchart TD
  mensaje[Mensaje del cliente] --> medico{Consulta medica}
  medico -->|Si| limite[Informar el limite de salud]
  medico -->|No| herramienta[Ejecutar la herramienta permitida]
  herramienta --> existencia{Existencia desconocida}
  existencia -->|Si| aviso[Anadir el aviso determinista]
  existencia -->|No| respuesta[Entregar la respuesta]
  aviso --> respuesta
```

El aviso determinista está en el código local de v1.0.1 y no está desplegado.

## CI y despliegue usados para v1.0.0

```mermaid
flowchart LR
  rama[develop]
  pull[Pull request hacia main]
  principal[main]
  actions[GitHub Actions]
  sonar[SonarQube Cloud]
  vercel[Vercel]
  rama --> pull --> principal
  pull --> actions
  principal --> actions
  actions --> sonar
  principal --> vercel
```

`develop` no despliega producción. SonarQube, en el plan usado, analiza `main` y los pull requests hacia `main`.
