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

async function ask(supabase, assistant, conversationId, message) {
  const posted = await supabase.rpc("post_customer_message", {
    p_conversation_id: conversationId,
    p_body: message,
  });
  if (posted.error) {
    report.gemini.push({ assistant, status: null, providerCalls: null, text: line(posted.error) });
    return true;
  }
  const response = await supabase.functions.invoke("assistant", {
    body: { conversationId, assistant, message },
  });
  const serialized = JSON.stringify(response.data ?? {});
  if (serialized.includes("AIza")) throw new Error("secret_exposed");
  report.gemini.push({
    assistant,
    status: response.response?.status ?? null,
    providerCalls: response.data?.providerCalls ?? null,
    handoff: response.data?.handoff?.category ?? null,
    text:
      typeof response.data?.text === "string"
        ? response.data.text.slice(0, 320)
        : line(response.error),
  });
  return response.response?.status !== 429;
}

const customer = await signIn(test.E2E_CUSTOMER_EMAIL, test.E2E_CUSTOMER_PASSWORD);
const employee = await signIn(test.E2E_EMPLOYEE_EMAIL, test.E2E_EMPLOYEE_PASSWORD);
const admin = await signIn(test.E2E_ADMINISTRATOR_EMAIL, test.E2E_ADMINISTRATOR_PASSWORD);

const realtimeConversation = await customer.rpc("open_conversation");
let received = 0;
let otherReceived = 0;
let subscription = "not-subscribed";
const channel = customer
  .channel(`phase06-rt-${realtimeConversation.data}`)
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `conversation_id=eq.${realtimeConversation.data}`,
    },
    () => {
      received += 1;
    },
  )
  .subscribe((status) => {
    subscription = status;
  });
const other = await customer.rpc("open_conversation");
const otherChannel = customer
  .channel(`phase06-rt-other-${other.data}`)
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `conversation_id=eq.${other.data}`,
    },
    () => {
      otherReceived += 1;
    },
  )
  .subscribe();
await new Promise((resolve) => setTimeout(resolve, 3000));
await customer.rpc("post_customer_message", {
  p_conversation_id: realtimeConversation.data,
  p_body: "Mensaje aislado para comprobar Realtime.",
});
await new Promise((resolve) => setTimeout(resolve, 5000));
report.realtime = { subscription, received, otherReceived };
await customer.removeChannel(channel);
await admin.removeChannel(otherChannel);

const knowledgeConversation = await customer.rpc("open_conversation");
const continueAfterKnowledge = await ask(
  customer,
  "commercial",
  knowledgeConversation.data,
  "Según la información institucional publicada, ¿cuál es la dirección de la tienda?",
);
if (continueAfterKnowledge) {
  const adminConversation = await admin.rpc("open_conversation");
  const continueAfterMarketing = await ask(
    admin,
    "marketing",
    adminConversation.data,
    "Redacta un texto breve para Instagram sobre CREATINE MICRONIZED de 300 g de Bpi sports. Usa solo datos publicados. No inventes descuentos ni beneficios médicos.",
  );
  if (continueAfterMarketing) {
    const continueAfterAdmin = await ask(
      admin,
      "administrative",
      adminConversation.data,
      "¿Cuántos productos publicados hay y cuántas ventas registradas existen? No estimes una tendencia.",
    );
    if (continueAfterAdmin) {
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
        await ask(
          employee,
          "seller_copilot",
          copilotConversation.data,
          "Resume la necesidad comercial y propone una respuesta privada sin inventar precios.",
        );
        const visible = await customer
          .from("messages")
          .select("id, visibility")
          .eq("conversation_id", copilotConversation.data);
        report.customerVisibleStaffMessages = (visible.data ?? []).filter(
          (row) => row.visibility === "staff_only",
        ).length;
      }
    }
  }
}

console.log(JSON.stringify(report, null, 2));
await customer.auth.signOut();
await employee.auth.signOut();
await admin.auth.signOut();
