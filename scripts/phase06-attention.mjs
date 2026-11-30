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
const report = { gemini: [] };

function client() {
  return createClient(root.VITE_SUPABASE_URL, root.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });
}

async function signIn(email, password) {
  const supabase = client();
  const auth = await supabase.auth.signInWithPassword({ email, password });
  if (auth.error) throw auth.error;
  return supabase;
}

function line(error) {
  return String(error?.message ?? error).split("\n")[0];
}

const customer = await signIn(test.E2E_CUSTOMER_EMAIL, test.E2E_CUSTOMER_PASSWORD);
const employee = await signIn(test.E2E_EMPLOYEE_EMAIL, test.E2E_EMPLOYEE_PASSWORD);
const admin = await signIn(test.E2E_ADMINISTRATOR_EMAIL, test.E2E_ADMINISTRATOR_PASSWORD);

const variant = await admin
  .from("product_variants")
  .select("id, product_id")
  .eq("presentation", "FIXTURE 1 unidad")
  .limit(1)
  .maybeSingle();
const prepared = await customer.rpc("prepare_cart_addition", {
  p_variant_id: variant.data.id,
  p_quantity: 1,
});
const beforeConfirm = await customer.from("carts").select("id").eq("status", "open").maybeSingle();
const itemsBefore = beforeConfirm.data
  ? await customer
      .from("cart_items")
      .select("variant_id")
      .eq("cart_id", beforeConfirm.data.id)
      .eq("variant_id", variant.data.id)
  : { data: [] };
report.prepareDoesNotAdd = (itemsBefore.data ?? []).length === 0 && !prepared.error;
const confirmed = prepared.error
  ? null
  : await customer.rpc("confirm_pending_operation", { p_operation_id: prepared.data.pendingId });
report.confirm = confirmed?.error ? line(confirmed.error) : "ok";
if (!confirmed?.error) {
  await customer.rpc("update_cart_item", { p_variant_id: variant.data.id, p_quantity: 0 });
}
const repeated = prepared.error
  ? null
  : await customer.rpc("confirm_pending_operation", { p_operation_id: prepared.data.pendingId });
report.confirmationNotReusable = Boolean(repeated?.error);

const knowledgeConversation = await customer.rpc("open_conversation");
const conversation = await customer.rpc("open_conversation");
const handoff = await customer.rpc("request_handoff", {
  p_conversation_id: conversation.data,
  p_category: "requested",
  p_reason: "El cliente solicitó atención de una persona.",
});
report.handoffRegistered = !handoff.error;
const duplicate = await customer.rpc("request_handoff", {
  p_conversation_id: conversation.data,
  p_category: "requested",
  p_reason: "El cliente solicitó atención de una persona.",
});
report.duplicateHandoffRejected = Boolean(duplicate.error);

let received = false;
let subscription = "not-subscribed";
const channel = customer
  .channel(`phase06-${conversation.data}`)
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `conversation_id=eq.${conversation.data}`,
    },
    () => {
      received = true;
    },
  )
  .subscribe((status) => {
    subscription = status;
  });
await new Promise((resolve) => setTimeout(resolve, 2500));
await customer.rpc("post_customer_message", {
  p_conversation_id: conversation.data,
  p_body: "Mensaje de prueba para comprobar el canal.",
});
await new Promise((resolve) => setTimeout(resolve, 4000));
report.realtime = { subscription, received };
await customer.removeChannel(channel);

const claims = await Promise.all([
  admin.rpc("claim_conversation", { p_conversation_id: conversation.data }),
  employee.rpc("claim_conversation", { p_conversation_id: conversation.data }),
]);
report.claimSuccesses = claims.filter((result) => !result.error).length;
report.claimErrors = claims.filter((result) => result.error).map((result) => line(result.error));

const suggestions = await customer.from("copilot_suggestions").select("id").limit(1);
report.customerCannotReadSuggestions = suggestions.error
  ? true
  : (suggestions.data ?? []).length === 0;

async function ask(supabase, assistant, conversationId, message) {
  await supabase.rpc("post_customer_message", {
    p_conversation_id: conversationId,
    p_body: message,
  });
  const response = await supabase.functions.invoke("assistant", {
    body: { conversationId, assistant, message },
  });
  const serialized = JSON.stringify(response.data ?? {});
  if (serialized.includes("AIza")) throw new Error("secret_exposed");
  report.gemini.push({
    assistant,
    status: response.response?.status ?? null,
    providerCalls: response.data?.providerCalls ?? null,
    text:
      typeof response.data?.text === "string"
        ? response.data.text.slice(0, 280)
        : line(response.error),
  });
  if (response.response?.status === 429) return false;
  return true;
}

const knowledge = await ask(
  customer,
  "commercial",
  knowledgeConversation.data,
  "Según la información institucional publicada, ¿cuál es la dirección de la tienda?",
);
if (knowledge) {
  const adminConversation = await admin.rpc("open_conversation");
  const marketing = await ask(
    admin,
    "marketing",
    adminConversation.data,
    "Redacta un texto breve para Instagram sobre CREATINE MICRONIZED de 300 g de Bpi sports. Usa solo datos publicados. No inventes descuentos ni beneficios médicos.",
  );
  if (marketing) {
    await ask(
      admin,
      "administrative",
      adminConversation.data,
      "¿Cuántos productos publicados hay y cuántas ventas registradas existen? No estimes una tendencia.",
    );
  }
}
if (report.claimSuccesses === 1) {
  const owner = claims[0].error ? employee : admin;
  await ask(
    owner,
    "seller_copilot",
    conversation.data,
    "Resume la necesidad comercial y propone una respuesta privada sin inventar precios.",
  );
}

console.log(JSON.stringify(report, null, 2));
await customer.auth.signOut();
await employee.auth.signOut();
await admin.auth.signOut();
