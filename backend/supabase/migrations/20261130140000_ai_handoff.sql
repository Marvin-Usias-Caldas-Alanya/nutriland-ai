-- Conversación, handoff y recuperación textual. La IA no publica durante HUMAN_ACTIVE.

alter table public.ai_assistant_tools
  drop constraint ai_assistant_tools_name;

alter table public.ai_assistant_tools
  add constraint ai_assistant_tools_name check (
    tool_name in (
      'search_products',
      'get_product_details',
      'check_stock',
      'get_current_price',
      'compare_products',
      'get_promotions',
      'calculate_cart_total',
      'add_to_cart',
      'get_order_status',
      'search_knowledge_base',
      'request_human_handoff',
      'request_stock_confirmation',
      'commercial_snapshot',
      'summarize_conversation',
      'generate_social_content'
    )
  );

insert into public.ai_assistant_tools (assistant_id, tool_name)
select assistant.id, tool.tool_name
from public.ai_assistants as assistant
join (
  values
    ('commercial', 'request_stock_confirmation'),
    ('administrative', 'commercial_snapshot')
) as tool(assistant_code, tool_name) on tool.assistant_code = assistant.code
on conflict do nothing;

alter table public.knowledge_chunks
  add column search_vector tsvector
  generated always as (to_tsvector('spanish', content)) stored;

create index knowledge_chunks_search_idx on public.knowledge_chunks using gin (search_vector);

create or replace function private.block_autonomous_ai_during_human_attention()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
begin
  if new.author_kind in ('assistant', 'system') then
    if current_setting('private.conversation_server', true) is distinct from 'on' then
      raise exception 'assistant_message_requires_privileged_server';
    end if;

    select status into current_status
    from public.conversations
    where id = new.conversation_id;

    if current_status = 'HUMAN_ACTIVE' and new.author_kind = 'assistant' and new.visibility = 'customer' then
      raise exception 'ai_customer_reply_blocked_during_human_attention';
    end if;
    return new;
  end if;

  if new.author_kind = 'customer' then
    if not exists (
      select 1
      from public.conversations as conversation
      join public.customers as customer on customer.id = conversation.customer_id
      where conversation.id = new.conversation_id
        and customer.profile_id = (select auth.uid())
    ) then
      raise exception 'customer_message_author_mismatch';
    end if;
    return new;
  end if;

  if new.author_id is distinct from (select auth.uid())
    and not private.has_permission('conversations.manage') then
    raise exception 'staff_message_author_mismatch';
  end if;

  return new;
end;
$$;

revoke all on function private.block_autonomous_ai_during_human_attention() from public, anon, authenticated;

create or replace function private.require_conversation_server()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status
    and current_setting('private.conversation_server', true) is distinct from 'on' then
    raise exception 'conversation_transition_requires_server_function';
  end if;
  return new;
end;
$$;

revoke all on function private.require_conversation_server() from public, anon, authenticated;

create trigger conversations_require_server
  before update on public.conversations
  for each row execute function private.require_conversation_server();

create or replace function private.transition_conversation(target uuid, next_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform set_config('private.conversation_server', 'on', true);
  update public.conversations
  set status = next_status
  where id = target;
end;
$$;

revoke all on function private.transition_conversation(uuid, text) from public, anon, authenticated;

create or replace function public.open_conversation()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer uuid;
  assistant uuid;
  conversation uuid;
begin
  if not private.has_permission('conversations.read_own') then
    raise exception 'conversation_forbidden';
  end if;
  insert into public.customers (profile_id)
  values (auth.uid())
  on conflict (profile_id) do nothing;
  select id into customer from public.customers where profile_id = auth.uid();
  if customer is null then
    raise exception 'customer_not_found';
  end if;
  select id into assistant from public.ai_assistants where code = 'commercial';
  insert into public.conversations (customer_id, assistant_id, status)
  values (customer, assistant, 'AI_ACTIVE')
  returning id into conversation;
  insert into public.conversation_participants (conversation_id, profile_id, participant_role)
  values (conversation, auth.uid(), 'customer');
  return conversation;
end;
$$;

create or replace function public.request_handoff(
  p_conversation_id uuid,
  p_category text,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
  request_id uuid;
begin
  if p_category not in ('mandatory', 'adaptive', 'requested') then
    raise exception 'invalid_handoff_category';
  end if;
  if char_length(btrim(coalesce(p_reason, ''))) < 8 then
    raise exception 'reason_required';
  end if;
  if not private.can_read_conversation(p_conversation_id) then
    raise exception 'conversation_forbidden';
  end if;

  select status into current_status from public.conversations where id = p_conversation_id for update;
  if current_status not in ('AI_ACTIVE', 'AI_RESUMED') then
    raise exception 'invalid_conversation_transition';
  end if;
  if exists (
    select 1 from public.handoff_requests
    where conversation_id = p_conversation_id
      and requested_at > now() - interval '2 minutes'
      and reason = btrim(p_reason)
  ) then
    raise exception 'duplicate_handoff';
  end if;

  insert into public.handoff_requests (conversation_id, category, reason, priority)
  values (
    p_conversation_id,
    p_category,
    btrim(p_reason),
    case when p_category = 'mandatory' then 'high' else 'normal' end
  )
  returning id into request_id;

  perform private.transition_conversation(p_conversation_id, 'HANDOFF_REQUESTED');
  perform private.transition_conversation(p_conversation_id, 'QUEUED');
  insert into public.measurement_events (event_type, data_origin, conversation_id, handoff_request_id, actor_id)
  values ('handoff_requested', 'observation', p_conversation_id, request_id, auth.uid());
  return request_id;
end;
$$;

create or replace function public.list_attention_queue()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.has_permission('conversations.read_assigned')
    and not private.has_permission('conversations.manage') then
    raise exception 'conversation_forbidden';
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'conversationId', conversation.id,
      'status', conversation.status,
      'category', request.category,
      'reason', request.reason,
      'requestedAt', request.requested_at
    ) order by request.requested_at)
    from public.conversations as conversation
    join lateral (
      select *
      from public.handoff_requests as request
      where request.conversation_id = conversation.id
      order by request.requested_at desc
      limit 1
    ) as request on true
    where conversation.status in ('QUEUED', 'ASSIGNED', 'HUMAN_ACTIVE')
      and (
        private.has_permission('conversations.manage')
        or conversation.status = 'QUEUED'
        or exists (
          select 1 from public.conversation_assignments as assignment
          where assignment.conversation_id = conversation.id
            and assignment.assignee_id = auth.uid()
            and assignment.released_at is null
        )
      )
  ), '[]'::jsonb);
end;
$$;

create or replace function public.claim_conversation(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
  request_id uuid;
begin
  if not private.has_permission('conversations.read_assigned')
    and not private.has_permission('conversations.manage') then
    raise exception 'conversation_forbidden';
  end if;

  select status into current_status
  from public.conversations
  where id = p_conversation_id
  for update;
  if current_status is distinct from 'QUEUED' then
    raise exception 'invalid_conversation_transition';
  end if;

  select id into request_id
  from public.handoff_requests
  where conversation_id = p_conversation_id
  order by requested_at desc
  limit 1;

  insert into public.conversation_assignments (conversation_id, assignee_id, handoff_request_id)
  values (p_conversation_id, auth.uid(), request_id);
  insert into public.conversation_participants (conversation_id, profile_id, participant_role)
  values (p_conversation_id, auth.uid(), 'employee')
  on conflict do nothing;
  perform private.transition_conversation(p_conversation_id, 'ASSIGNED');
  perform private.transition_conversation(p_conversation_id, 'HUMAN_ACTIVE');
  insert into public.measurement_events (event_type, data_origin, conversation_id, actor_id)
  values ('seller_assigned', 'observation', p_conversation_id, auth.uid());
end;
$$;

create or replace function public.post_staff_message(p_conversation_id uuid, p_body text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  message_id uuid;
  first_reply boolean := false;
begin
  if char_length(btrim(coalesce(p_body, ''))) = 0 then
    raise exception 'empty_message';
  end if;
  if not exists (
    select 1 from public.conversation_assignments
    where conversation_id = p_conversation_id
      and assignee_id = auth.uid()
      and released_at is null
  ) and not private.has_permission('conversations.manage') then
    raise exception 'conversation_forbidden';
  end if;

  perform set_config('private.conversation_server', 'on', true);
  insert into public.messages (conversation_id, author_kind, author_id, visibility, body)
  values (p_conversation_id, 'employee', auth.uid(), 'customer', left(btrim(p_body), 4000))
  returning id into message_id;

  update public.conversation_assignments
  set first_human_response_at = now()
  where conversation_id = p_conversation_id
    and assignee_id = auth.uid()
    and released_at is null
    and first_human_response_at is null
  returning true into first_reply;

  if first_reply then
    insert into public.measurement_events (event_type, data_origin, conversation_id, actor_id)
    values ('first_human_response', 'observation', p_conversation_id, auth.uid());
  end if;
  return message_id;
end;
$$;

create or replace function public.resolve_conversation(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.conversation_assignments
    where conversation_id = p_conversation_id and assignee_id = auth.uid() and released_at is null
  ) and not private.has_permission('conversations.manage') then
    raise exception 'conversation_forbidden';
  end if;
  perform private.transition_conversation(p_conversation_id, 'RESOLVED');
  update public.conversation_assignments
  set resolved_at = now()
  where conversation_id = p_conversation_id and released_at is null;
  insert into public.measurement_events (event_type, data_origin, conversation_id, actor_id)
  values ('conversation_resolved', 'observation', p_conversation_id, auth.uid());
end;
$$;

create or replace function public.resume_ai(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.has_permission('conversations.manage')
    and not exists (
      select 1 from public.conversation_assignments
      where conversation_id = p_conversation_id and assignee_id = auth.uid() and released_at is null
    ) then
    raise exception 'conversation_forbidden';
  end if;
  perform private.transition_conversation(p_conversation_id, 'AI_RESUMED');
  perform private.transition_conversation(p_conversation_id, 'AI_ACTIVE');
  update public.conversation_assignments
  set released_at = now()
  where conversation_id = p_conversation_id and released_at is null;
end;
$$;

create or replace function public.post_customer_message(p_conversation_id uuid, p_body text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  message_id uuid;
begin
  if char_length(btrim(coalesce(p_body, ''))) = 0 then
    raise exception 'empty_message';
  end if;
  if not private.can_read_conversation(p_conversation_id) then
    raise exception 'conversation_forbidden';
  end if;
  insert into public.messages (conversation_id, author_kind, author_id, visibility, body)
  values (p_conversation_id, 'customer', auth.uid(), 'customer', left(btrim(p_body), 4000))
  returning id into message_id;
  insert into public.measurement_events (event_type, data_origin, conversation_id, actor_id)
  values ('inquiry_received', 'observation', p_conversation_id, auth.uid());
  return message_id;
end;
$$;

create or replace function private.actor_can_access_conversation(p_conversation_id uuid, p_actor uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversations as conversation
    join public.customers as customer on customer.id = conversation.customer_id
    where conversation.id = p_conversation_id
      and customer.profile_id = p_actor
  ) or exists (
    select 1
    from public.conversation_assignments as assignment
    where assignment.conversation_id = p_conversation_id
      and assignment.assignee_id = p_actor
      and assignment.released_at is null
  );
$$;

revoke all on function private.actor_can_access_conversation(uuid, uuid) from public, anon, authenticated;

create or replace function public.append_assistant_message(
  p_conversation_id uuid,
  p_actor uuid,
  p_body text,
  p_visibility text default 'customer',
  p_generated boolean default true
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  message_id uuid;
begin
  if p_visibility not in ('customer', 'staff_only') then
    raise exception 'invalid_visibility';
  end if;
  if char_length(btrim(coalesce(p_body, ''))) = 0 then
    raise exception 'empty_message';
  end if;
  if current_user not in ('postgres', 'supabase_admin', 'service_role') then
    raise exception 'assistant_message_requires_privileged_server';
  end if;
  if not private.actor_can_access_conversation(p_conversation_id, p_actor) then
    raise exception 'conversation_forbidden';
  end if;
  perform set_config('private.conversation_server', 'on', true);
  insert into public.messages (conversation_id, author_kind, author_id, visibility, body)
  values (p_conversation_id, 'assistant', p_actor, p_visibility, left(btrim(p_body), 4000))
  returning id into message_id;
  if p_generated then
    insert into public.measurement_events (event_type, data_origin, conversation_id, actor_id)
    values ('ai_response_generated', 'observation', p_conversation_id, p_actor);
  end if;
  return message_id;
end;
$$;

create or replace function public.record_tool_execution(
  p_conversation_id uuid,
  p_actor uuid,
  p_tool_name text,
  p_status text,
  p_error_code text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  assistant uuid;
begin
  if p_status not in ('succeeded', 'rejected', 'failed', 'timed_out') then
    raise exception 'invalid_tool_status';
  end if;
  if current_user not in ('postgres', 'supabase_admin', 'service_role') then
    raise exception 'tool_record_requires_privileged_server';
  end if;
  if not private.actor_can_access_conversation(p_conversation_id, p_actor) then
    raise exception 'conversation_forbidden';
  end if;
  select assistant_id into assistant from public.conversations where id = p_conversation_id;
  insert into public.tool_executions (conversation_id, assistant_id, tool_name, status, error_code)
  values (p_conversation_id, assistant, p_tool_name, p_status, p_error_code);
end;
$$;

create or replace function public.search_knowledge_text(p_query text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  term text := left(btrim(coalesce(p_query, '')), 200);
begin
  if char_length(term) < 2 then
    return '[]'::jsonb;
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'title', document.title,
      'sourceUrl', source.source_url,
      'content', chunk.content
    ))
    from public.knowledge_chunks as chunk
    join public.knowledge_documents as document on document.id = chunk.document_id
    left join public.knowledge_sources as source on source.id = document.source_id
    where document.publication_status = 'published'
      and (
        chunk.search_vector @@ plainto_tsquery('spanish', term)
        or chunk.content ilike '%' || term || '%'
      )
    limit 5
  ), '[]'::jsonb);
end;
$$;

create or replace function public.commercial_snapshot()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.has_permission('orders.read_all')
    and not private.has_permission('catalog.write') then
    raise exception 'summary_forbidden';
  end if;
  return jsonb_build_object(
    'publishedProducts', (select count(*) from public.products where publication_status = 'published'),
    'categories', (select count(*) from public.categories where publication_status = 'published'),
    'brands', (select count(*) from public.brands where publication_status = 'published'),
    'unknownVariants', (
      select count(*) from public.product_variants as variant
      where not exists (
        select 1 from public.inventory_balances as balance
        where balance.variant_id = variant.id and balance.lot_id is null
      )
    ),
    'knownUnits', coalesce((select sum(quantity_on_hand) from public.inventory_balances), 0),
    'salesCount', (select count(*) from public.sales),
    'verifiedPayments', (select count(*) from public.payment_records where status = 'verified'),
    'queuedHandoffs', (select count(*) from public.conversations where status = 'QUEUED')
  );
end;
$$;

insert into public.knowledge_sources (title, source_url, source_consulted_at, validation_status)
values (
  'Información institucional pública de Nutriland Sport',
  'https://nutrilandsport.pe/',
  '2026-11-30T06:19:00Z',
  'confirmed'
);

insert into public.knowledge_documents (source_id, title, document_kind, body, publication_status)
select source.id,
  'Datos institucionales verificados',
  'institutional',
  'Nutriland Sport está en Jr. Ayacucho 322, Huancayo. El contacto público consultado es ventas@nutrilandsport.pe y el teléfono +51 983 510 180. El lema publicado es Impulsando tu mejor versión. La aplicación Nutriland AI es independiente y no confirma existencias a partir del sitio público. Los precios del catálogo son precios publicados y pueden requerir validación comercial. No se emiten diagnósticos ni indicaciones médicas.',
  'published'
from public.knowledge_sources as source
where source.source_url = 'https://nutrilandsport.pe/'
order by source.created_at desc
limit 1;

insert into public.knowledge_chunks (document_id, chunk_index, content)
select document.id, 0, document.body
from public.knowledge_documents as document
where document.title = 'Datos institucionales verificados'
  and not exists (
    select 1 from public.knowledge_chunks as chunk where chunk.document_id = document.id
  );

create policy knowledge_chunks_update on public.knowledge_chunks
  for update to authenticated
  using (private.has_permission('knowledge.manage'))
  with check (private.has_permission('knowledge.manage'));

create policy copilot_suggestions_update on public.copilot_suggestions
  for update to authenticated
  using (
    private.has_permission('conversations.manage')
    or (
      private.has_permission('conversations.read_assigned')
      and private.can_read_conversation(conversation_id)
    )
  )
  with check (
    private.has_permission('conversations.manage')
    or (
      private.has_permission('conversations.read_assigned')
      and private.can_read_conversation(conversation_id)
    )
  );

grant update on public.copilot_suggestions to authenticated;

revoke all on function public.open_conversation() from public;
revoke all on function public.request_handoff(uuid, text, text) from public;
revoke all on function public.list_attention_queue() from public;
revoke all on function public.claim_conversation(uuid) from public;
revoke all on function public.post_customer_message(uuid, text) from public;
revoke all on function public.post_staff_message(uuid, text) from public;
revoke all on function public.resolve_conversation(uuid) from public;
revoke all on function public.resume_ai(uuid) from public;
revoke all on function public.append_assistant_message(uuid, uuid, text, text, boolean) from public;
revoke all on function public.record_tool_execution(uuid, uuid, text, text, text) from public;
revoke all on function public.search_knowledge_text(text) from public;
revoke all on function public.commercial_snapshot() from public;

grant execute on function public.open_conversation() to authenticated;
grant execute on function public.request_handoff(uuid, text, text) to authenticated;
grant execute on function public.list_attention_queue() to authenticated;
grant execute on function public.claim_conversation(uuid) to authenticated;
grant execute on function public.post_customer_message(uuid, text) to authenticated;
grant execute on function public.post_staff_message(uuid, text) to authenticated;
grant execute on function public.resolve_conversation(uuid) to authenticated;
grant execute on function public.resume_ai(uuid) to authenticated;
grant execute on function public.append_assistant_message(uuid, uuid, text, text, boolean) to service_role;
grant execute on function public.record_tool_execution(uuid, uuid, text, text, text) to service_role;
grant execute on function public.search_knowledge_text(text) to authenticated;
grant execute on function public.commercial_snapshot() to authenticated;
