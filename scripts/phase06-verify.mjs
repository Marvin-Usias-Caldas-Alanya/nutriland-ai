import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function readEnv(file) {
  const values = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const separator = line.indexOf("=");
    if (separator <= 0 || line.startsWith("#")) continue;
    values[line.slice(0, separator)] = line.slice(separator + 1);
  }
  return values;
}

const root = readEnv(".env");
const test = readEnv(".env.test.local");
const url = root.VITE_SUPABASE_URL;
const key = root.VITE_SUPABASE_ANON_KEY;

function client() {
  return createClient(url, key, { auth: { persistSession: false } });
}

async function signIn(email, password) {
  const supabase = client();
  const auth = await supabase.auth.signInWithPassword({ email, password });
  if (auth.error) throw auth.error;
  return supabase;
}

function message(error) {
  return String(error?.message ?? error).split("\n")[0];
}

const report = {};
const admin = await signIn(test.E2E_ADMINISTRATOR_EMAIL, test.E2E_ADMINISTRATOR_PASSWORD);
const customer = await signIn(test.E2E_CUSTOMER_EMAIL, test.E2E_CUSTOMER_PASSWORD);

const existing = await admin
  .from("products")
  .select("id")
  .eq("slug", "fixture-fase-06")
  .maybeSingle();
let productId = existing.data?.id;
if (!productId) {
  const created = await admin
    .from("products")
    .insert({
      name: "FIXTURE fase 06",
      slug: "fixture-fase-06",
      description: "Producto de prueba. No forma parte del inventario de Nutriland Sport.",
      publication_status: "draft",
      manual_lock: true,
    })
    .select("id")
    .single();
  if (created.error) throw created.error;
  productId = created.data.id;
}

const variantLookup = await admin
  .from("product_variants")
  .select("id")
  .eq("product_id", productId)
  .limit(1)
  .maybeSingle();
let variantId = variantLookup.data?.id;
if (!variantId) {
  const variant = await admin
    .from("product_variants")
    .insert({
      product_id: productId,
      presentation: "FIXTURE 1 unidad",
      regular_price_pen: 10,
      availability_status: "unknown",
    })
    .select("id")
    .single();
  if (variant.error) throw variant.error;
  variantId = variant.data.id;
}

const before = await admin.rpc("check_stock", { p_variant_id: variantId });
if (before.data?.state !== "known" || Number(before.data?.quantity) < 2) {
  const movement = await admin.rpc("record_inventory_movement", {
    p_variant_id: variantId,
    p_quantity: 5,
    p_movement_type: "in",
    p_reason: "FIXTURE entrada de prueba fase 06",
  });
  report.stockEntry = movement.error ? message(movement.error) : "ok";
} else {
  report.stockEntry = "saldo ya conocido";
}
await admin
  .from("product_variants")
  .update({ availability_status: "in_stock" })
  .eq("id", variantId);
const stock = await admin.rpc("check_stock", { p_variant_id: variantId });
report.stockAfterEntry = stock.data;

const publicSearch = await customer.rpc("search_products", {
  p_query: "FIXTURE fase 06",
  p_limit: 5,
});
report.hiddenFromPublicCatalog = !JSON.stringify(publicSearch.data ?? {}).includes(
  "fixture-fase-06",
);

await customer.rpc("open_conversation");
const openCart = await customer.from("carts").select("id").eq("status", "open").maybeSingle();
if (openCart.data?.id) {
  const items = await customer
    .from("cart_items")
    .select("variant_id")
    .eq("cart_id", openCart.data.id);
  for (const item of items.data ?? []) {
    if (item.variant_id !== variantId) {
      await customer.rpc("update_cart_item", { p_variant_id: item.variant_id, p_quantity: 0 });
    }
  }
}
const added = await customer.rpc("add_to_cart", { p_variant_id: variantId, p_quantity: 1 });
if (!added.error) {
  await customer.rpc("update_cart_item", { p_variant_id: variantId, p_quantity: 1 });
}
report.addToCart = added.error ? message(added.error) : "ok";
const order = await customer.rpc("place_order", { p_origin: "test" });
report.order = order.error ? message(order.error) : order.data;
const stockAfterOrder = await admin.rpc("check_stock", { p_variant_id: variantId });
report.stockAfterOrder = stockAfterOrder.data;
const sale = order.error ? null : await admin.rpc("fulfill_order", { p_order_id: order.data });
report.sale = sale?.error ? message(sale.error) : (sale?.data ?? null);
const stockAfterSale = await admin.rpc("check_stock", { p_variant_id: variantId });
report.stockUnchangedBySale = stockAfterOrder.data?.quantity === stockAfterSale.data?.quantity;
const secondSale = sale?.data ? await admin.rpc("fulfill_order", { p_order_id: order.data }) : null;
report.secondFulfillmentRejected = Boolean(secondSale?.error);

if (sale?.data) {
  const payment = await admin
    .from("payment_records")
    .select("id, status")
    .eq("sale_id", sale.data)
    .maybeSingle();
  report.paymentPending = payment.data?.status ?? message(payment.error);
  const review = await admin.rpc("review_payment", {
    p_payment_id: payment.data.id,
    p_status: "verified",
  });
  report.paymentVerified = review.error ? message(review.error) : "ok";
  const customerReview = await customer.rpc("review_payment", {
    p_payment_id: payment.data.id,
    p_status: "verified",
  });
  report.customerCannotVerifyPayment = Boolean(customerReview.error);
}

const priceChange = await customer
  .from("product_variants")
  .update({ regular_price_pen: 1 })
  .eq("id", variantId)
  .select("id");
report.customerCannotChangePrice = priceChange.error ? true : (priceChange.data ?? []).length === 0;
const stockChange = await customer.rpc("record_inventory_movement", {
  p_variant_id: variantId,
  p_quantity: 1,
  p_movement_type: "in",
  p_reason: "FIXTURE intento de cliente",
});
report.customerCannotChangeStock = Boolean(stockChange.error);
const negative = await admin.rpc("record_inventory_movement", {
  p_variant_id: variantId,
  p_quantity: -1000,
  p_movement_type: "out",
  p_reason: "FIXTURE salida excesiva",
});
report.negativeStockRejected = Boolean(negative.error);

const cancelAdd = await customer.rpc("add_to_cart", { p_variant_id: variantId, p_quantity: 1 });
const cancelOrder = cancelAdd.error
  ? null
  : await customer.rpc("place_order", { p_origin: "test" });
const beforeCancel = await admin.rpc("check_stock", { p_variant_id: variantId });
const cancelled = cancelOrder?.data
  ? await customer.rpc("cancel_order", { p_order_id: cancelOrder.data })
  : null;
const afterCancel = await admin.rpc("check_stock", { p_variant_id: variantId });
report.cancel = cancelled?.error
  ? message(cancelled.error)
  : cancelOrder?.data
    ? "ok"
    : message(cancelAdd.error);
report.stockRestored =
  Number(afterCancel.data?.quantity) === Number(beforeCancel.data?.quantity) + 1;

const empty = await customer.rpc("place_order", { p_origin: "test" });
report.secondOrderWithoutCartRejected = Boolean(empty.error);

const event = await admin
  .from("measurement_events")
  .select("data_origin")
  .eq("order_id", order.data)
  .limit(1)
  .maybeSingle();
report.fixtureEventOrigin = event.data?.data_origin ?? null;

console.log(JSON.stringify(report, null, 2));
await admin.auth.signOut();
await customer.auth.signOut();
