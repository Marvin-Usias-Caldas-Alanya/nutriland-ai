import { APP_NAME, APP_ORGANIZATION, APP_SLOGAN } from "@nutriland/shared";
import { Link } from "react-router";

import { PublicLayout } from "@/layouts/PublicLayout.tsx";

const categories = [
  "Proteínas",
  "Ganador de peso",
  "Aminoácidos",
  "Pre-entreno",
  "Quemador de grasa",
  "Vitaminas y minerales",
  "Accesorios",
];

type HomePageProps = {
  supabaseConfigured: boolean;
  environment: string;
};

export function HomePage({ supabaseConfigured, environment }: HomePageProps) {
  return (
    <PublicLayout environment={environment}>
      <section className="grid gap-6" aria-labelledby="home-title">
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="text-sm font-medium text-primary">{APP_ORGANIZATION} · Huancayo</p>
          <h1 id="home-title" className="mt-2 text-3xl font-semibold tracking-tight">
            {APP_NAME}
          </h1>
          <p className="mt-2 text-lg">{APP_SLOGAN}</p>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Sistema independiente para la gestión comercial y digital de la tienda. El catálogo
            operativo, el inventario y la atención con inteligencia artificial todavía están
            pendientes.
          </p>
          <p className="mt-4 text-sm" role="status">
            {supabaseConfigured ? "Supabase configurado" : "Supabase no configurado"}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/registro"
              className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Crear cuenta de cliente
            </Link>
            <Link
              to="/iniciar-sesion"
              className="rounded-lg border border-border px-4 py-2 text-sm"
            >
              Ingresar
            </Link>
          </div>
        </div>
        <section aria-labelledby="categories-title">
          <h2 id="categories-title" className="font-medium">
            Categorías publicadas en la tienda
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category} className="rounded-full bg-muted px-3 py-1 text-sm">
                {category}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            Consulta pública del 30 de noviembre de 2026. No incluye precios ni existencias en esta
            pantalla.
          </p>
        </section>
      </section>
    </PublicLayout>
  );
}
