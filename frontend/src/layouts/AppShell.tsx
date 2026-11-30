import { APP_NAME } from "@nutriland/shared";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { signOut } from "@/features/auth/auth-service.ts";
import { getPasswordAuthClient } from "@/features/auth/supabase-auth.ts";
import { ThemeToggle } from "@/features/shell/components/ThemeToggle.tsx";

import { Button } from "@/components/ui/button.tsx";

type ShellLink = { to: string; label: string };

export function AppShell({
  title,
  links,
  children,
}: {
  title: string;
  links: readonly ShellLink[];
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-sm text-muted-foreground">{APP_NAME}</p>
            <p className="text-lg font-semibold">{title}</p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              variant="outline"
              onClick={() => {
                void signOut(getPasswordAuthClient());
              }}
            >
              Cerrar sesión
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <nav aria-label={title} className="grid content-start gap-2 text-sm">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="rounded-lg px-3 py-2 hover:bg-muted">
              {link.label}
            </Link>
          ))}
        </nav>
        <main id="contenido">{children}</main>
      </div>
    </div>
  );
}
