import { Link } from "react-router";

export function CustomerHome() {
  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Espacio del cliente</h1>
      <p className="text-muted-foreground">
        Consulta el catálogo, revisa tu carrito y sigue el estado de tus pedidos.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
          to="/catalogo"
        >
          Ver catálogo
        </Link>
        <Link className="rounded-lg border border-border px-4 py-2 text-sm" to="/carrito">
          Ir al carrito
        </Link>
        <Link className="rounded-lg border border-border px-4 py-2 text-sm" to="/cliente/pedidos">
          Ver pedidos
        </Link>
      </div>
      <p className="text-sm text-muted-foreground">
        El asistente inteligente se habilitará en la fase de inteligencia artificial. Esta pantalla
        no simula respuestas.
      </p>
    </section>
  );
}
