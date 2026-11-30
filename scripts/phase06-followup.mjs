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
const admin = await signIn(test.E2E_ADMINISTRATOR_EMAIL, test.E2E_ADMINISTRATOR_PASSWORD);

const snapshot = await admin.rpc("commercial_snapshot");
report.snapshot = snapshot.error ? line(snapshot.error) : snapshot.data;
const customerSnapshot = await customer.rpc("commercial_snapshot");
report.customerCannotReadSnapshot = Boolean(customerSnapshot.error);

const knowledge = await customer.rpc("search_knowledge_text", {
  p_query: "dirección tienda Ayacucho",
});
report.knowledge = knowledge.error
  ? line(knowledge.error)
  : (knowledge.data ?? []).map((item) => ({
      title: item.title,
      hasAddress: String(item.content ?? "").includes("Ayacucho 322"),
      contentLength: String(item.content ?? "").length,
    }));

const product = await admin
  .from("products")
  .select("name, description")
  .ilike("name", "%CREATINE MICRONIZED%")
  .limit(1)
  .maybeSingle();
const description = product.data?.description ?? "";
report.catalogDescription = {
  name: product.data?.name ?? null,
  mentionsRecovery: /recuperaci[oó]n muscular/i.test(description),
  mentionsCognition: /funci[oó]n cognitiva/i.test(description),
};

const session = await customer.auth.getSession();
if (session.data.session?.access_token) {
  await customer.realtime.setAuth(session.data.session.access_token);
}
const conversation = await customer.rpc("open_conversation");
let received = 0;
let isolated = 0;
let subscription = "not-subscribed";
const isolatedConversation = await customer.rpc("open_conversation");
const channel = customer
  .channel(`phase06-auth-${conversation.data}`)
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `conversation_id=eq.${conversation.data}`,
    },
    () => {
      received += 1;
    },
  )
  .subscribe((status) => {
    subscription = status;
  });
const isolatedChannel = customer
  .channel(`phase06-auth-other-${isolatedConversation.data}`)
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `conversation_id=eq.${isolatedConversation.data}`,
    },
    () => {
      isolated += 1;
    },
  )
  .subscribe();
await new Promise((resolve) => setTimeout(resolve, 4000));
await customer.rpc("post_customer_message", {
  p_conversation_id: conversation.data,
  p_body: "Mensaje para comprobar Realtime con sesión autenticada.",
});
await new Promise((resolve) => setTimeout(resolve, 6000));
report.realtime = { subscription, received, isolated };
await customer.removeChannel(channel);
await customer.removeChannel(isolatedChannel);

const knowledgeConversation = await customer.rpc("open_conversation");
await customer.rpc("post_customer_message", {
  p_conversation_id: knowledgeConversation.data,
  p_body: "Usa la base de conocimiento y cita la dirección publicada de la tienda.",
});
const knowledgeReply = await customer.functions.invoke("assistant", {
  body: {
    conversationId: knowledgeConversation.data,
    assistant: "commercial",
    message: "Usa la base de conocimiento y cita la dirección publicada de la tienda.",
  },
});
report.knowledgeReply = {
  status: knowledgeReply.response?.status ?? null,
  providerCalls: knowledgeReply.data?.providerCalls ?? null,
  handoff: knowledgeReply.data?.handoff?.category ?? null,
  citesAddress: String(knowledgeReply.data?.text ?? "").includes("Ayacucho"),
  text: String(knowledgeReply.data?.text ?? line(knowledgeReply.error)).slice(0, 320),
};

if (knowledgeReply.response?.status !== 429) {
  const copilotConversation = await customer.rpc("open_conversation");
  await customer.rpc("request_handoff", {
    p_conversation_id: copilotConversation.data,
    p_category: "requested",
    p_reason: "El cliente solicitó atención de una persona.",
  });
  const claim = await employee.rpc("claim_conversation", {
    p_conversation_id: copilotConversation.data,
  });
  report.copilotClaim = claim.error ? line(claim.error) : "ok";
  if (!claim.error) {
    const started = Date.now();
    const reply = await employee.functions.invoke("assistant", {
      body: {
        conversationId: copilotConversation.data,
        assistant: "seller_copilot",
        message: "Resume la necesidad y propone una respuesta privada sin inventar precios.",
      },
    });
    const suggestion = reply.data?.text ? String(reply.data.text) : "";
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
    report.copilot = {
      status: reply.response?.status ?? null,
      providerCalls: reply.data?.providerCalls ?? null,
      elapsedMs: Date.now() - started,
      inserted: inserted.error ? line(inserted.error) : "ok",
      customerRows: visible.error ? line(visible.error) : (visible.data ?? []).length,
      text: suggestion.slice(0, 280),
    };
  }
}

console.log(JSON.stringify(report, null, 2));
await customer.auth.signOut();
await employee.auth.signOut();
await admin.auth.signOut();
