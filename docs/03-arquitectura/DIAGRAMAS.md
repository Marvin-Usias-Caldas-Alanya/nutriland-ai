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

La flecha hacia el proveedor sigue siendo una previsión. No hay integración en esta fase.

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
