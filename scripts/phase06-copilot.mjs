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
const customerClient = createClient(root.VITE_SUPABASE_URL, root.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});
const employeeClient = createClient(root.VITE_SUPABASE_URL, root.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});
const customerAuth = await customerClient.auth.signInWithPassword({
  email: test.E2E_CUSTOMER_EMAIL,
  password: test.E2E_CUSTOMER_PASSWORD,
});
const employeeAuth = await employeeClient.auth.signInWithPassword({
  email: test.E2E_EMPLOYEE_EMAIL,
  password: test.E2E_EMPLOYEE_PASSWORD,
});
if (customerAuth.error || employeeAuth.error) throw customerAuth.error ?? employeeAuth.error;

const conversation = await customerClient.rpc("open_conversation");
await customerClient.rpc("post_customer_message", {
  p_conversation_id: conversation.data,
  p_body: "Quiero saber el precio publicado de CREATINE MICRONIZED de 300 g.",
});
await customerClient.rpc("request_handoff", {
  p_conversation_id: conversation.data,
  p_category: "requested",
  p_reason: "El cliente solicitó atención de una persona.",
});
const claim = await employeeClient.rpc("claim_conversation", {
  p_conversation_id: conversation.data,
});
const started = Date.now();
const reply = await employeeClient.functions.invoke("assistant", {
  body: {
    conversationId: conversation.data,
    assistant: "seller_copilot",
    message: "Resume la necesidad, consulta el precio publicado y propone una respuesta privada.",
  },
});
const suggestion = String(reply.data?.text ?? "");
const inserted = suggestion
  ? await employeeClient.from("copilot_suggestions").insert({
      conversation_id: conversation.data,
      suggestion,
    })
  : { error: { message: "empty_suggestion" } };
const visible = await customerClient
  .from("copilot_suggestions")
  .select("id")
  .eq("conversation_id", conversation.data);
let detail = "";
if (reply.response && !reply.response.ok)
  detail = (await reply.response.clone().text()).slice(0, 240);
const report = {
  claim: claim.error ? String(claim.error.message).split("\n")[0] : "ok",
  status: reply.response?.status ?? null,
  detail,
  providerCalls: reply.data?.providerCalls ?? null,
  tools: reply.data?.toolNames ?? [],
  elapsedMs: Date.now() - started,
  inserted: inserted.error ? String(inserted.error.message).split("\n")[0] : "ok",
  customerRows: visible.error
    ? String(visible.error.message).split("\n")[0]
    : (visible.data ?? []).length,
  mentionsCreatine: /creatine/i.test(suggestion),
  text: suggestion.slice(0, 320),
};
if (JSON.stringify(report).includes("AIza")) throw new Error("secret_exposed");
console.log(JSON.stringify(report, null, 2));
await customerClient.auth.signOut();
await employeeClient.auth.signOut();
