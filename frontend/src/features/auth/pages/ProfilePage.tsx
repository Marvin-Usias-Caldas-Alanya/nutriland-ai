import { zodResolver } from "@hookform/resolvers/zod";
import { profileUpdateSchema } from "@nutriland/shared";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button.tsx";
import { FormMessage, TextField } from "@/components/ui/input.tsx";
import { getSupabaseClient } from "@/config/supabase.ts";
import { useAuth } from "@/features/auth/use-auth.ts";

export function ProfilePage() {
  const auth = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: { fullName: "", phone: "" },
  });

  return (
    <section className="grid max-w-md gap-4">
      <h1 className="text-2xl font-semibold">Perfil</h1>
      <p className="text-sm text-muted-foreground">{auth.email ?? "Sin correo en la sesión"}</p>
      <p className="text-sm">Rol reconocido: {auth.role ?? "ninguno"}</p>
      <form
        className="grid gap-4"
        onSubmit={form.handleSubmit(async (values) => {
          const client = getSupabaseClient();
          if (!client) {
            setMessage("Supabase no configurado");
            return;
          }
          const { data: userData, error: userError } = await client.auth.getUser();
          if (userError || !userData.user) {
            setMessage("No hay una sesión activa.");
            return;
          }
          const { error } = await client
            .from("profiles")
            .update({ full_name: values.fullName, phone: values.phone || null })
            .eq("id", userData.user.id);
          setMessage(error ? "No se pudo actualizar el perfil." : "Perfil actualizado.");
        })}
        noValidate
      >
        <TextField
          label="Nombre"
          {...form.register("fullName")}
          error={form.formState.errors.fullName?.message}
        />
        <TextField
          label="Teléfono"
          {...form.register("phone")}
          error={form.formState.errors.phone?.message}
        />
        <Button type="submit">Guardar perfil</Button>
        {message ? <FormMessage>{message}</FormMessage> : null}
      </form>
    </section>
  );
}
