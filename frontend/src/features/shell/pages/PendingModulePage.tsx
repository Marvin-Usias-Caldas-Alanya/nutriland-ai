export function PendingModulePage({ title }: { title: string }) {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-3 text-muted-foreground" role="status">
        Módulo pendiente. Esta pantalla no muestra datos comerciales.
      </p>
    </section>
  );
}
