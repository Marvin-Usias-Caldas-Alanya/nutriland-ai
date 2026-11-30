# Diagramas

El diagrama describe el esquema aplicado. No sustituye el conteo SQL de 55 tablas.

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
