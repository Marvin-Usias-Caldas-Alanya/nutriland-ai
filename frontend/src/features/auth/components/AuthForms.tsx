import { zodResolver } from "@hookform/resolvers/zod";
import {
  customerSignupSchema,
  loginSchema,
  passwordRecoverySchema,
  passwordUpdateSchema,
  routeForRole,
} from "@nutriland/shared";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";

import { Button } from "@/components/ui/button.tsx";
import { FormMessage, TextField } from "@/components/ui/input.tsx";

import {
  mapAuthError,
  requestPasswordRecovery,
  signInWithPassword,
  signUpCustomer,
  updatePassword,
  type AuthActionResult,
} from "../auth-service.ts";
import { getPasswordAuthClient } from "../supabase-auth.ts";
import { useAuth } from "../use-auth.ts";

function useRedirectWhenAuthenticated() {
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.status === "authenticated") {
      void Promise.resolve(navigate(routeForRole(auth.role), { replace: true })).catch(() => {
        // La sesión sigue activa si el enrutador rechaza la transición.
      });
    }
  }, [auth.role, auth.status, navigate]);
}

function resultMessage(result: AuthActionResult, success: string): string {
  if (result.status === "unconfigured") return "Supabase no configurado";
  if (result.status === "error") return result.message;
  return success;
}

export function LoginForm() {
  useRedirectWhenAuthenticated();
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await signInWithPassword(getPasswordAuthClient(), values);
        setMessage(
          resultMessage(
            result,
            result.status === "ok" && result.hasSession
              ? "Sesión iniciada."
              : "No se recibió una sesión.",
          ),
        );
      })}
      noValidate
    >
      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        {...form.register("email")}
        error={form.formState.errors.email?.message}
      />
      <TextField
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        {...form.register("password")}
        error={form.formState.errors.password?.message}
      />
      <Button type="submit">Ingresar</Button>
      {message ? <FormMessage>{message}</FormMessage> : null}
    </form>
  );
}

export function RegisterForm() {
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(customerSignupSchema),
    defaultValues: { fullName: "", email: "", password: "" },
  });

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await signUpCustomer(getPasswordAuthClient(), values);
        setMessage(
          resultMessage(
            result,
            result.status === "ok" && result.hasSession
              ? "Cuenta de cliente creada y sesión iniciada."
              : "Cuenta registrada. Si la confirmación de correo está activa, la sesión todavía no existe.",
          ),
        );
      })}
      noValidate
    >
      <TextField
        label="Nombre"
        autoComplete="name"
        {...form.register("fullName")}
        error={form.formState.errors.fullName?.message}
      />
      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        {...form.register("email")}
        error={form.formState.errors.email?.message}
      />
      <TextField
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        {...form.register("password")}
        error={form.formState.errors.password?.message}
      />
      <Button type="submit">Crear cuenta de cliente</Button>
      {message ? <FormMessage>{message}</FormMessage> : null}
    </form>
  );
}

export function RecoveryForm() {
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(passwordRecoverySchema),
    defaultValues: { email: "" },
  });

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(async (values) => {
        const redirectTo = `${window.location.origin}/actualizar-contrasena`;
        const result = await requestPasswordRecovery(getPasswordAuthClient(), values, redirectTo);
        setMessage(
          resultMessage(result, "Si el correo existe, Supabase enviará el enlace de recuperación."),
        );
      })}
      noValidate
    >
      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        {...form.register("email")}
        error={form.formState.errors.email?.message}
      />
      <Button type="submit">Enviar enlace</Button>
      {message ? <FormMessage>{message}</FormMessage> : null}
    </form>
  );
}

export function UpdatePasswordForm() {
  const [message, setMessage] = useState<string | null>(() =>
    getPasswordAuthClient() ? null : "Supabase no configurado",
  );
  const form = useForm({
    resolver: zodResolver(passwordUpdateSchema),
    defaultValues: { password: "" },
  });

  useEffect(() => {
    const client = getPasswordAuthClient();
    if (!client) return;
    let active = true;
    void client.readRecoverySession().then((recovery) => {
      if (!active || recovery.active) return;
      setMessage(mapAuthError(recovery.error?.message ?? "Auth session missing!"));
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await updatePassword(getPasswordAuthClient(), values);
        setMessage(resultMessage(result, "Contraseña actualizada."));
      })}
      noValidate
    >
      <TextField
        label="Nueva contraseña"
        type="password"
        autoComplete="new-password"
        {...form.register("password")}
        error={form.formState.errors.password?.message}
      />
      <Button type="submit">Actualizar contraseña</Button>
      {message ? <FormMessage>{message}</FormMessage> : null}
    </form>
  );
}
