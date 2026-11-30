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
const report = {};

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
  return {
    status: response.response?.status ?? null,
    providerCalls: response.data?.providerCalls ?? null,
    tools: response.data?.toolNames ?? [],
    text:
      typeof response.data?.text === "string"
        ? response.data.text.slice(0, 360)
        : line(response.error),
  };
}

const admin = await signIn(test.E2E_ADMINISTRATOR_EMAIL, test.E2E_ADMINISTRATOR_PASSWORD);
const employee = await signIn(test.E2E_EMPLOYEE_EMAIL, test.E2E_EMPLOYEE_PASSWORD);
const customer = await signIn(test.E2E_CUSTOMER_EMAIL, test.E2E_CUSTOMER_PASSWORD);
const snapshot = await admin.rpc("commercial_snapshot");
report.snapshot = snapshot.error
  ? line(snapshot.error)
  : {
      salesCount: snapshot.data.salesCount,
      fixtureSalesExcluded: snapshot.data.fixtureSalesExcluded,
      publishedProducts: snapshot.data.publishedProducts,
    };

const adminConversation = await admin.rpc("open_conversation");
report.marketing = await ask(
  admin,
  "marketing",
  adminConversation.data,
  "Redacta un texto breve para Instagram sobre CREATINE MICRONIZED de 300 g. Usa el precio publicado. No repitas beneficios de salud.",
);
if (report.marketing.status !== 429) {
  report.administrative = await ask(
    admin,
    "administrative",
    adminConversation.data,
    "¿Cuántos productos publicados y cuántas ventas empresariales hay? Excluye las pruebas FIXTURE.",
  );
}
if (report.administrative?.status !== 429) {
  const conversation = await customer.rpc("open_conversation");
  await customer.rpc("post_customer_message", {
    p_conversation_id: conversation.data,
    p_body: "Quiero el precio publicado de CREATINE MICRONIZED de 300 g.",
  });
  await customer.rpc("request_handoff", {
    p_conversation_id: conversation.data,
    p_category: "requested",
    p_reason: "El cliente solicitó atención de una persona.",
  });
  const claim = await employee.rpc("claim_conversation", { p_conversation_id: conversation.data });
  report.claim = claim.error ? line(claim.error) : "ok";
  if (!claim.error) {
    const reply = await employee.functions.invoke("assistant", {
      body: {
        conversationId: conversation.data,
        assistant: "seller_copilot",
        message: "Consulta el precio publicado y propone una respuesta privada.",
      },
    });
    const suggestion = String(reply.data?.text ?? "");
    const inserted = suggestion
      ? await employee.from("copilot_suggestions").insert({
          conversation_id: conversation.data,
          suggestion,
        })
      : { error: { message: "empty" } };
    const visible = await customer
      .from("copilot_suggestions")
      .select("id")
      .eq("conversation_id", conversation.data);
    report.copilot = {
      status: reply.response?.status ?? null,
      providerCalls: reply.data?.providerCalls ?? null,
      tools: reply.data?.toolNames ?? [],
      inserted: inserted.error ? line(inserted.error) : "ok",
      customerRows: visible.error ? line(visible.error) : (visible.data ?? []).length,
      technicalLimit: suggestion.includes("límite de herramientas"),
      text: suggestion.slice(0, 320),
    };
  }
}

console.log(JSON.stringify(report, null, 2));
await admin.auth.signOut();
await employee.auth.signOut();
await customer.auth.signOut();
