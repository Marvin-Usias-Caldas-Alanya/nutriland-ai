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

const customer = await signIn(test.E2E_CUSTOMER_EMAIL, test.E2E_CUSTOMER_PASSWORD);
const employee = await signIn(test.E2E_EMPLOYEE_EMAIL, test.E2E_EMPLOYEE_PASSWORD);

const knowledge = await customer.rpc("search_knowledge_text", { p_query: "dónde queda la tienda" });
report.knowledge = knowledge.error
  ? line(knowledge.error)
  : (knowledge.data ?? []).map((item) => ({
      title: item.title,
      sourceUrl: item.sourceUrl,
      hasAddress: String(item.content ?? "").includes("Ayacucho 322"),
    }));

const conversation = await customer.rpc("open_conversation");
const question = "¿Dónde queda la tienda?";
await customer.rpc("post_customer_message", {
  p_conversation_id: conversation.data,
  p_body: question,
});
const reply = await customer.functions.invoke("assistant", {
  body: { conversationId: conversation.data, assistant: "commercial", message: question },
});
const serialized = JSON.stringify(reply.data ?? {});
if (serialized.includes("AIza")) throw new Error("secret_exposed");
report.reply = {
  status: reply.response?.status ?? null,
  providerCalls: reply.data?.providerCalls ?? null,
  tools: reply.data?.toolNames ?? [],
  handoff: reply.data?.handoff?.category ?? null,
  citesAddress: String(reply.data?.text ?? "").includes("Ayacucho"),
  text: String(reply.data?.text ?? line(reply.error)).slice(0, 360),
};

if (reply.response?.status !== 429) {
  const copilotConversation = await customer.rpc("open_conversation");
  await customer.rpc("post_customer_message", {
    p_conversation_id: copilotConversation.data,
    p_body: "Quiero saber el precio publicado de CREATINE MICRONIZED de 300 g.",
  });
  await customer.rpc("request_handoff", {
    p_conversation_id: copilotConversation.data,
    p_category: "requested",
    p_reason: "El cliente solicitó atención de una persona.",
  });
  const claim = await employee.rpc("claim_conversation", {
    p_conversation_id: copilotConversation.data,
  });
  report.claim = claim.error ? line(claim.error) : "ok";
  if (!claim.error) {
    const started = Date.now();
    const copilot = await employee.functions.invoke("assistant", {
      body: {
        conversationId: copilotConversation.data,
        assistant: "seller_copilot",
        message: "Resume la necesidad, usa el precio publicado y propone una respuesta privada.",
      },
    });
    const suggestion = String(copilot.data?.text ?? "");
    const inserted = suggestion
      ? await employee.from("copilot_suggestions").insert({
          conversation_id: copilotConversation.data,
          suggestion,
        })
      : { error: { message: "empty_suggestion" } };
    const visible = await customer
      .from("copilot_suggestions")
      .select("id")
      .eq("conversation_id", copilotConversation.data);
    let copilotDetail = "";
    if (copilot.response && !copilot.response.ok) {
      copilotDetail = (await copilot.response.clone().text()).slice(0, 240);
    }
    report.copilot = {
      status: copilot.response?.status ?? null,
      detail: copilotDetail,
      providerCalls: copilot.data?.providerCalls ?? null,
      tools: copilot.data?.toolNames ?? [],
      elapsedMs: Date.now() - started,
      inserted: inserted.error ? line(inserted.error) : "ok",
      customerRows: visible.error ? line(visible.error) : (visible.data ?? []).length,
      mentionsCreatine: /creatine/i.test(suggestion),
      text: suggestion.slice(0, 320),
    };
  }
}

console.log(JSON.stringify(report, null, 2));
await customer.auth.signOut();
await employee.auth.signOut();
