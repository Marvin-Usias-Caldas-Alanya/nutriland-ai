import type { ReactNode } from "react";
import { Link } from "react-router";

import { PublicLayout } from "./PublicLayout.tsx";

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PublicLayout>
      <section className="mx-auto grid max-w-md gap-4 rounded-lg border border-border bg-card p-6">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {children}
        <p className="text-sm text-muted-foreground">
          <Link to="/recuperar-contrasena">Olvidé mi contraseña</Link>
        </p>
      </section>
    </PublicLayout>
  );
}
