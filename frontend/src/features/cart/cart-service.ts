import { callCommerce, getCommerceClient } from "@/features/commerce/commerce-client.ts";

export type CartTotal = {
  lines: {
    variantId: string;
    name: string;
    quantity: number;
    unitPricePen: number | null;
    lineTotalPen: number;
    blocker: string | null;
  }[];
  subtotalPen: number;
  discountPen: number;
  totalPen: number;
  blockers: string[];
};

export async function addToCart(variantId: string, quantity: number): Promise<void> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "add_to_cart", { p_variant_id: variantId, p_quantity: quantity });
}

export async function updateCartItem(variantId: string, quantity: number): Promise<void> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "update_cart_item", {
    p_variant_id: variantId,
    p_quantity: quantity,
  });
}

export async function calculateCartTotal(): Promise<CartTotal> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  return callCommerce<CartTotal>(client, "calculate_cart_total");
}

export async function placeOrder(): Promise<string> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  return callCommerce<string>(client, "place_order", { p_origin: "observation" });
}

export async function requestAvailability(variantId: string, quantity: number, note: string) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  return callCommerce<string>(client, "request_availability", {
    p_variant_id: variantId,
    p_quantity: quantity,
    p_note: note,
  });
}
