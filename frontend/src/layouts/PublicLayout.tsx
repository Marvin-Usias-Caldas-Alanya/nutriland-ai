import { APP_NAME, APP_ORGANIZATION } from "@nutriland/shared";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { ThemeToggle } from "@/features/shell/components/ThemeToggle.tsx";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
      >
        Saltar al contenido
      </a>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link to="/">
            <p className="text-sm text-muted-foreground">{APP_ORGANIZATION}</p>
            <p className="text-lg font-semibold">{APP_NAME}</p>
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm" aria-label="Principal">
            <Link to="/catalogo">Catálogo</Link>
            <Link to="/carrito">Carrito</Link>
            <Link to="/iniciar-sesion">Ingresar</Link>
            <Link to="/registro">Crear cuenta</Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-2 px-4 py-6 text-sm text-muted-foreground">
          <p>Nutriland Sport · Jr. Ayacucho 322, Huancayo</p>
          <p>ventas@nutrilandsport.pe · +51 983 510 180</p>
          <p>
            Información institucional consultada en nutrilandsport.pe el 30 de noviembre de 2026.
          </p>
        </div>
      </footer>
    </div>
  );
}
