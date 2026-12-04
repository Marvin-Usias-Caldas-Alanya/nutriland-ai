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
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <header className="shrink-0 border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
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
      <div className="mx-auto grid h-full min-h-0 w-full max-w-5xl flex-1 grid-rows-[auto_minmax(0,1fr)] gap-3 px-4 py-3 md:grid-cols-[11rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
        <nav
          aria-label={title}
          className="flex flex-wrap gap-1 text-sm md:grid md:content-start md:gap-2 md:overflow-y-auto"
        >
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="shrink-0 rounded-lg px-3 py-2 hover:bg-muted"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <main id="contenido" className="flex min-h-0 flex-col overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
