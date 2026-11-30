import { z } from "zod";

const emailField = z.email("Ingresa un correo válido.");
const passwordField = z
  .string()
  .min(8, "Usa al menos 8 caracteres.")
  .max(72, "La contraseña supera 72 caracteres.");
const nameField = z
  .string()
  .trim()
  .min(2, "Ingresa al menos 2 caracteres.")
  .max(120, "El nombre supera 120 caracteres.");

export const loginSchema = z
  .object({
    email: emailField,
    password: passwordField,
  })
  .strict();

export const customerSignupSchema = z
  .object({
    fullName: nameField,
    email: emailField,
    password: passwordField,
  })
  .strict();

export const passwordRecoverySchema = z
  .object({
    email: emailField,
  })
  .strict();

export const passwordUpdateSchema = z
  .object({
    password: passwordField,
  })
  .strict();

export const profileUpdateSchema = z
  .object({
    fullName: nameField,
    phone: z.string().trim().max(30, "El teléfono supera 30 caracteres.").optional(),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type CustomerSignupInput = z.infer<typeof customerSignupSchema>;
export type PasswordRecoveryInput = z.infer<typeof passwordRecoverySchema>;
export type PasswordUpdateInput = z.infer<typeof passwordUpdateSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
