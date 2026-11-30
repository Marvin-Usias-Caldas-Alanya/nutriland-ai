import type { SupabaseClient } from "@supabase/supabase-js";

import { commercialErrorMessage } from "@nutriland/shared";

import { getSupabaseClient } from "@/config/supabase.ts";
import type { Database } from "@/types/database.generated.ts";

export type CommerceClient = SupabaseClient<Database>;

export function getCommerceClient(): CommerceClient | null {
  return getSupabaseClient();
}

export async function callCommerce<T>(
  client: CommerceClient,
  name: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const { data, error } = await client.rpc(name as never, args as never);
  if (error) throw error;
  return data as T;
}

export function commerceMessage(error: unknown): string {
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String(error.message)
      : "error";
  const code =
    message
      .replace(/^ERROR:\s*/i, "")
      .split("\n")[0]
      ?.trim() ?? message;
  return commercialErrorMessage(code);
}
