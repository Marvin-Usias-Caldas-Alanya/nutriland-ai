# Diagramas complementarios

Completan [DIAGRAMAS.md](DIAGRAMAS.md). Describen v1.0.0. No agregan microservicios, embeddings ni publicación automática.

## Contexto

```mermaid
flowchart LR
  cliente[Cliente]
  empleado[Empleado]
  administrador[Administrador]
  app[Nutriland AI]
  tienda[Nutriland Sport publica el catálogo]
  cliente --> app
  empleado --> app
  administrador --> app
  tienda --> app
```

## Componentes del frontend

```mermaid
flowchart TB
  router[AppRouter]
  router --> publico[Portada y catálogo]
  router --> auth[Formularios de acceso]
  router --> cliente[Cliente carrito pedidos asistente]
  router --> empleado[Equipo e bandeja]
  router --> admin[Panel administrativo]
```

## Tool Calling y RAG textual

```mermaid
sequenceDiagram
  participant Persona
  participant Web
  participant Funcion as assistant
  participant Modelo as Gemini
  participant Datos as PostgreSQL
  Persona->>Web: Consulta
  Web->>Funcion: Sesión y mensaje
  Funcion->>Modelo: Prompt y herramientas
  Modelo->>Funcion: search_products o search_knowledge_base
  Funcion->>Datos: Consulta textual o de catálogo
  Datos-->>Funcion: Filas
  Funcion-->>Persona: Respuesta
```

## Handoff

```mermaid
sequenceDiagram
  participant Cliente
  participant Datos as PostgreSQL
  participant Empleado
  Cliente->>Datos: request_handoff
  Empleado->>Datos: claim_conversation
  Note over Datos: HUMAN_ACTIVE bloquea la respuesta autónoma
  Empleado->>Datos: Mensaje humano
  Datos-->>Cliente: Mensaje visible
```

## Comercio y marketing

```mermaid
flowchart LR
  catalogo[Catálogo publicado]
  carrito[Carrito confirmado]
  pedido[Pedido]
  venta[Venta interna]
  borrador[Borrador de contenido]
  persona[Aprobación humana]
  red[Red social externa]
  catalogo --> carrito --> pedido --> venta
  catalogo --> borrador --> persona
  persona -.-> red
```

La flecha punteada no es una integración. La publicación se hace fuera del sistema.

## CI

```mermaid
flowchart LR
  develop[develop]
  main[main]
  actions[GitHub Actions]
  sonar[SonarQube Cloud]
  vercel[Vercel Hobby]
  develop --> main
  main --> actions --> sonar
  main --> vercel
```

`develop` no despliega producción. La etiqueta `v1.0.0` está en `main`.
