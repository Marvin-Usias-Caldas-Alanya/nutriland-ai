import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

import { assistantCorsHeaders, handleAssistantRequest } from "../_shared/http.ts";

const MODEL = Deno.env.get("AI_MODEL") ?? "gemini-3.5-flash-lite";

function corsResponse(request: Request, status: number, body: string | null): Response {
  const cors = assistantCorsHeaders(
    request.headers.get("Origin"),
    Deno.env.get("ASSISTANT_ALLOWED_ORIGINS"),
  );
  if (cors === null) {
    return new Response(JSON.stringify({ error: "origin_not_allowed" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    });
  }
  const headers = new Headers(cors);
  if (body !== null) headers.set("content-type", "application/json");
  return new Response(body, { status, headers });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return corsResponse(request, 204, null);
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
  return corsResponse(request, outcome.status, JSON.stringify(outcome.body));
});
