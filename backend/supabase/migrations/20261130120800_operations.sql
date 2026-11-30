-- Notificaciones, auditoría, eventos de investigación e importación de catálogo.
-- El navegador no inserta auditoría ni observaciones reales.

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_recipient_idx on public.notifications (recipient_id, created_at desc);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id),
  action text not null,
  entity_name text not null,
  entity_id uuid,
  created_at timestamptz not null default now(),
  constraint audit_logs_action check (char_length(btrim(action)) > 0)
);

create index audit_logs_entity_idx on public.audit_logs (entity_name, created_at desc);

create table public.measurement_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  data_origin text not null,
  occurred_at timestamptz not null default now(),
  conversation_id uuid references public.conversations (id),
  order_id uuid references public.orders (id),
  sale_id uuid references public.sales (id),
  content_item_id uuid references public.content_items (id),
  handoff_request_id uuid references public.handoff_requests (id),
  actor_id uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  constraint measurement_events_type check (
    event_type in (
      'inquiry_received',
      'ai_response_generated',
      'handoff_requested',
      'seller_assigned',
      'first_human_response',
      'conversation_resolved',
      'content_generated',
      'content_reviewed',
      'content_approved',
      'order_recorded',
      'sale_recorded',
      'integration_error',
      'tool_failed',
      'copilot_suggestion_created',
      'copilot_suggestion_decided'
    )
  ),
  constraint measurement_events_origin check (data_origin in ('test', 'demonstration', 'observation'))
);

create index measurement_events_occurred_idx on public.measurement_events (occurred_at);
create index measurement_events_type_idx on public.measurement_events (event_type, data_origin);

create table public.catalog_import_runs (
  id uuid primary key default gen_random_uuid(),
  mode text not null,
  source_kind text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running',
  started_by uuid references public.profiles (id),
  constraint catalog_import_runs_mode check (mode in ('dry_run', 'apply')),
  constraint catalog_import_runs_source check (
    source_kind in ('woocommerce_csv', 'woocommerce_api', 'public_store_api', 'manual')
  ),
  constraint catalog_import_runs_status check (status in ('running', 'succeeded', 'failed', 'cancelled'))
);

create table public.catalog_import_issues (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.catalog_import_runs (id) on delete cascade,
  external_id text,
  severity text not null,
  message text not null,
  created_at timestamptz not null default now(),
  constraint catalog_import_issues_severity check (severity in ('error', 'warning'))
);

create index catalog_import_issues_run_idx on public.catalog_import_issues (run_id);

alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.measurement_events enable row level security;
alter table public.catalog_import_runs enable row level security;
alter table public.catalog_import_issues enable row level security;

grant select, update on public.notifications to authenticated;
grant select on public.audit_logs, public.measurement_events to authenticated;
grant select, insert, update on public.catalog_import_runs, public.catalog_import_issues to authenticated;

create policy notifications_own on public.notifications
  for select to authenticated
  using (recipient_id = (select auth.uid()) or private.has_permission('users.manage'));
create policy notifications_mark_read on public.notifications
  for update to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

create policy audit_logs_admin on public.audit_logs
  for select to authenticated
  using (private.has_permission('users.manage'));

create policy measurement_events_read on public.measurement_events
  for select to authenticated
  using (private.has_permission('research.read') or private.has_permission('research.export'));

create policy catalog_import_runs_staff on public.catalog_import_runs
  for select to authenticated
  using (private.has_permission('catalog.write'));
create policy catalog_import_runs_insert on public.catalog_import_runs
  for insert to authenticated
  with check (private.has_permission('catalog.write'));
create policy catalog_import_runs_update on public.catalog_import_runs
  for update to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy catalog_import_issues_staff on public.catalog_import_issues
  for select to authenticated
  using (private.has_permission('catalog.write'));
create policy catalog_import_issues_insert on public.catalog_import_issues
  for insert to authenticated
  with check (private.has_permission('catalog.write'));

comment on table public.audit_logs is
  'Sin política de inserción para authenticated. Las escrituras quedan para una función de servidor.';
comment on table public.measurement_events is
  'Sin política de inserción para authenticated. data_origin separa prueba, demostración y observación.';
