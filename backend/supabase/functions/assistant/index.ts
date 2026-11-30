import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

import { handleAssistantRequest } from "../_shared/http.ts";

const MODEL = Deno.env.get("AI_MODEL") ?? "gemini-3.5-flash-lite";

Deno.serve(async (request) => {
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = request.headers.get("Authorization");
  const clients =
    url && anon && service
      ? {
          user: createClient(url, anon, {
            global: { headers: { Authorization: authorization ?? "" } },
          }),
          service: createClient(url, service),
        }
      : null;
  const outcome = await handleAssistantRequest({
    method: request.method,
    authorization,
    bodyText: request.method === "POST" ? await request.text() : null,
    model: MODEL,
    env: (name) => Deno.env.get(name),
    clients,
  });
  return new Response(JSON.stringify(outcome.body), {
    status: outcome.status,
    headers: { "content-type": "application/json" },
  });
});
