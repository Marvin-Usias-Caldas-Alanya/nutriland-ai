import { isSupabaseConfigured, getPublicEnv } from "@/config/env.ts";

export function DiagnosticsPage() {
  const configured = isSupabaseConfigured(getPublicEnv());
  return (
    <section className="grid gap-3">
      <h1 className="text-2xl font-semibold">Diagnóstico</h1>
      <p role="status">
        {configured ? "La conexión pública está configurada." : "Falta la configuración pública."}
      </p>
      <p className="text-sm text-muted-foreground">
        Esta información queda en el área administrativa. No se muestran claves ni datos de
        clientes.
      </p>
    </section>
  );
}
