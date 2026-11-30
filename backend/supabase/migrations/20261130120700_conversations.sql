-- Conversaciones, herramientas y handoff. La IA no publica al cliente durante HUMAN_ACTIVE.

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id),
  assistant_id uuid references public.ai_assistants (id),
  status text not null default 'AI_ACTIVE',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint conversations_status check (
    status in (
      'AI_ACTIVE',
      'HANDOFF_REQUESTED',
      'QUEUED',
      'ASSIGNED',
      'HUMAN_ACTIVE',
      'RESOLVED',
      'AI_RESUMED',
      'CLOSED'
    )
  )
);

create index conversations_customer_idx on public.conversations (customer_id, created_at desc);
create index conversations_status_idx on public.conversations (status);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  profile_id uuid not null references public.profiles (id),
  participant_role text not null,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, profile_id),
  constraint conversation_participants_role check (
    participant_role in ('customer', 'employee', 'administrator', 'assistant')
  )
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  author_kind text not null,
  author_id uuid references public.profiles (id),
  visibility text not null default 'customer',
  body text not null,
  created_at timestamptz not null default now(),
  constraint messages_author check (author_kind in ('customer', 'employee', 'assistant', 'system')),
  constraint messages_visibility check (visibility in ('customer', 'staff_only')),
  constraint messages_body check (char_length(btrim(body)) > 0)
);

create index messages_conversation_idx on public.messages (conversation_id, created_at);

create table public.conversation_summaries (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  summary text not null,
  created_by_kind text not null,
  created_at timestamptz not null default now(),
  constraint conversation_summaries_kind check (created_by_kind in ('assistant', 'employee'))
);

create table public.tool_executions (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  assistant_id uuid references public.ai_assistants (id),
  tool_name text not null,
  status text not null,
  error_code text,
  created_at timestamptz not null default now(),
  constraint tool_executions_status check (status in ('succeeded', 'rejected', 'failed', 'timed_out'))
);

create index tool_executions_conversation_idx on public.tool_executions (conversation_id, created_at);

create table public.handoff_requests (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  category text not null,
  reason text not null,
  detected_intent text,
  priority text not null default 'normal',
  requested_at timestamptz not null default now(),
  constraint handoff_requests_category check (category in ('mandatory', 'adaptive', 'requested')),
  constraint handoff_requests_priority check (priority in ('low', 'normal', 'high')),
  constraint handoff_requests_reason check (char_length(btrim(reason)) > 0)
);

create table public.conversation_assignments (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  assignee_id uuid not null references public.profiles (id),
  handoff_request_id uuid references public.handoff_requests (id),
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  released_at timestamptz,
  first_human_response_at timestamptz,
  resolved_at timestamptz,
  constraint conversation_assignments_times check (
    (released_at is null or released_at >= assigned_at)
    and (resolved_at is null or resolved_at >= assigned_at)
  )
);

create unique index conversation_assignments_one_active
  on public.conversation_assignments (conversation_id)
  where released_at is null;

create table public.copilot_suggestions (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  assignment_id uuid references public.conversation_assignments (id),
  suggestion text not null,
  decision text not null default 'pending',
  decided_by uuid references public.profiles (id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  constraint copilot_suggestions_decision check (decision in ('pending', 'accepted', 'rejected', 'edited'))
);

create or replace function private.conversation_transition_allowed(previous_status text, next_status text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select next_status = previous_status or (previous_status, next_status) in (
    ('AI_ACTIVE', 'HANDOFF_REQUESTED'),
    ('AI_ACTIVE', 'CLOSED'),
    ('HANDOFF_REQUESTED', 'QUEUED'),
    ('HANDOFF_REQUESTED', 'AI_ACTIVE'),
    ('HANDOFF_REQUESTED', 'CLOSED'),
    ('QUEUED', 'ASSIGNED'),
    ('QUEUED', 'CLOSED'),
    ('ASSIGNED', 'HUMAN_ACTIVE'),
    ('ASSIGNED', 'QUEUED'),
    ('ASSIGNED', 'CLOSED'),
    ('HUMAN_ACTIVE', 'RESOLVED'),
    ('HUMAN_ACTIVE', 'AI_RESUMED'),
    ('RESOLVED', 'CLOSED'),
    ('RESOLVED', 'AI_RESUMED'),
    ('AI_RESUMED', 'AI_ACTIVE'),
    ('AI_RESUMED', 'HANDOFF_REQUESTED'),
    ('AI_RESUMED', 'CLOSED')
  );
$$;

create or replace function private.enforce_conversation_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not private.conversation_transition_allowed(old.status, new.status) then
    raise exception 'invalid_conversation_transition';
  end if;
  return new;
end;
$$;

create or replace function private.prevent_conversation_owner_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.customer_id is distinct from old.customer_id
    and not private.has_permission('conversations.manage') then
    raise exception 'conversation_owner_change_forbidden';
  end if;
  return new;
end;
$$;

revoke all on function private.prevent_conversation_owner_change() from public, anon, authenticated;

create trigger conversations_enforce_transition
  before update on public.conversations
  for each row execute function private.enforce_conversation_transition();

create trigger conversations_prevent_owner_change
  before update on public.conversations
  for each row execute function private.prevent_conversation_owner_change();

create or replace function private.block_autonomous_ai_during_human_attention()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
begin
  if new.author_kind = 'assistant' then
    if current_user not in ('postgres', 'supabase_admin', 'service_role')
      and not private.has_permission('conversations.manage') then
      raise exception 'assistant_message_requires_privileged_server';
    end if;

    select status into current_status
    from public.conversations
    where id = new.conversation_id;

    if current_status = 'HUMAN_ACTIVE' and new.visibility = 'customer' then
      raise exception 'ai_customer_reply_blocked_during_human_attention';
    end if;
  elsif current_user in ('postgres', 'supabase_admin', 'service_role') then
    return new;
  elsif new.author_kind = 'customer' then
    if not exists (
      select 1
      from public.conversations as conversation
      join public.customers as customer on customer.id = conversation.customer_id
      where conversation.id = new.conversation_id
        and customer.profile_id = (select auth.uid())
    ) then
      raise exception 'customer_message_author_mismatch';
    end if;
  elsif not private.has_permission('conversations.manage')
    and new.author_id is distinct from (select auth.uid()) then
    raise exception 'staff_message_author_mismatch';
  end if;

  return new;
end;
$$;

revoke all on function private.block_autonomous_ai_during_human_attention() from public, anon, authenticated;

create trigger messages_block_ai_during_human
  before insert on public.messages
  for each row execute function private.block_autonomous_ai_during_human_attention();

create trigger conversations_set_updated_at
  before update on public.conversations
  for each row execute function private.set_updated_at();

create or replace function private.can_read_conversation(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    private.has_permission('conversations.manage')
    or exists (
      select 1
      from public.conversations as conversation
      join public.customers as customer on customer.id = conversation.customer_id
      where conversation.id = target
        and customer.profile_id = (select auth.uid())
        and private.has_permission('conversations.read_own')
    )
    or exists (
      select 1
      from public.conversation_assignments as assignment
      where assignment.conversation_id = target
        and assignment.assignee_id = (select auth.uid())
        and assignment.released_at is null
        and private.has_permission('conversations.read_assigned')
    );
$$;

revoke all on function private.can_read_conversation(uuid) from public;
grant execute on function private.can_read_conversation(uuid) to authenticated;

alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.conversation_summaries enable row level security;
alter table public.tool_executions enable row level security;
alter table public.handoff_requests enable row level security;
alter table public.conversation_assignments enable row level security;
alter table public.copilot_suggestions enable row level security;

grant select, insert, update on public.conversations, public.messages, public.handoff_requests,
  public.conversation_assignments to authenticated;
grant select, insert on public.conversation_participants, public.conversation_summaries,
  public.tool_executions, public.copilot_suggestions to authenticated;

create policy conversations_select on public.conversations
  for select to authenticated
  using (private.can_read_conversation(id));
create policy conversations_insert_own on public.conversations
  for insert to authenticated
  with check (
    private.has_permission('conversations.manage')
    or (
      private.owns_customer(customer_id)
      and private.has_permission('conversations.read_own')
    )
  );
create policy conversations_update_participants on public.conversations
  for update to authenticated
  using (private.can_read_conversation(id))
  with check (private.can_read_conversation(id));

create policy conversation_participants_select on public.conversation_participants
  for select to authenticated
  using (private.can_read_conversation(conversation_id));
create policy conversation_participants_insert on public.conversation_participants
  for insert to authenticated
  with check (
    private.has_permission('conversations.manage')
    or private.can_read_conversation(conversation_id)
  );

create policy messages_select on public.messages
  for select to authenticated
  using (
    private.can_read_conversation(conversation_id)
    and (
      visibility = 'customer'
      or private.has_permission('conversations.read_assigned')
      or private.has_permission('conversations.manage')
    )
  );
create policy messages_insert on public.messages
  for insert to authenticated
  with check (
    private.can_read_conversation(conversation_id)
    and (
      visibility = 'customer'
      or private.has_permission('conversations.read_assigned')
      or private.has_permission('conversations.manage')
    )
  );

create policy conversation_summaries_select on public.conversation_summaries
  for select to authenticated
  using (
    private.can_read_conversation(conversation_id)
    and (
      private.has_permission('conversations.read_assigned')
      or private.has_permission('conversations.manage')
      or private.has_permission('conversations.read_own')
    )
  );
create policy conversation_summaries_insert on public.conversation_summaries
  for insert to authenticated
  with check (
    private.has_permission('conversations.read_assigned')
    or private.has_permission('conversations.manage')
  );

create policy tool_executions_select on public.tool_executions
  for select to authenticated
  using (
    private.has_permission('conversations.manage')
    or private.has_permission('research.read')
    or (
      private.can_read_conversation(conversation_id)
      and (
        private.has_permission('conversations.read_assigned')
        or private.has_permission('conversations.read_own')
      )
    )
  );
create policy tool_executions_insert on public.tool_executions
  for insert to authenticated
  with check (private.has_permission('conversations.manage'));

create policy handoff_requests_select on public.handoff_requests
  for select to authenticated
  using (private.can_read_conversation(conversation_id));
create policy handoff_requests_insert on public.handoff_requests
  for insert to authenticated
  with check (private.can_read_conversation(conversation_id));

create policy conversation_assignments_select on public.conversation_assignments
  for select to authenticated
  using (
    private.has_permission('conversations.manage')
    or assignee_id = (select auth.uid())
    or private.can_read_conversation(conversation_id)
  );
create policy conversation_assignments_write on public.conversation_assignments
  for insert to authenticated
  with check (private.has_permission('conversations.manage'));
create policy conversation_assignments_update on public.conversation_assignments
  for update to authenticated
  using (
    private.has_permission('conversations.manage')
    or assignee_id = (select auth.uid())
  )
  with check (
    private.has_permission('conversations.manage')
    or assignee_id = (select auth.uid())
  );

create policy copilot_suggestions_staff on public.copilot_suggestions
  for select to authenticated
  using (
    private.has_permission('conversations.manage')
    or (
      private.has_permission('conversations.read_assigned')
      and private.can_read_conversation(conversation_id)
    )
  );
create policy copilot_suggestions_insert on public.copilot_suggestions
  for insert to authenticated
  with check (
    private.has_permission('conversations.manage')
    or (
      private.has_permission('conversations.read_assigned')
      and private.can_read_conversation(conversation_id)
    )
  );

comment on table public.copilot_suggestions is
  'Sugerencia privada para el vendedor. No es un mensaje enviado al cliente.';
