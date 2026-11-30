-- Campañas, borradores y aprobación humana. Publicar fuera de la tienda exige un registro explícito.

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  objective text,
  starts_on date,
  ends_on date,
  status text not null default 'draft',
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint campaigns_status check (status in ('draft', 'active', 'paused', 'archived')),
  constraint campaigns_window check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

create table public.social_channels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  display_name text not null,
  external_publish_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  constraint social_channels_code check (code in ('facebook', 'instagram', 'tiktok', 'other'))
);

create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns (id),
  channel_id uuid references public.social_channels (id),
  title text not null,
  scheduled_for timestamptz,
  status text not null default 'idea',
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_items_status check (
    status in ('idea', 'draft', 'in_review', 'approved', 'rejected', 'recorded')
  )
);

create table public.content_versions (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references public.content_items (id) on delete cascade,
  version_number integer not null,
  body text not null,
  origin text not null,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  unique (content_item_id, version_number),
  constraint content_versions_number check (version_number > 0),
  constraint content_versions_origin check (origin in ('human', 'ai', 'imported'))
);

create table public.content_approvals (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.content_versions (id),
  decision text not null,
  reviewer_id uuid not null references public.profiles (id),
  notes text,
  decided_at timestamptz not null default now(),
  constraint content_approvals_decision check (decision in ('approved', 'rejected'))
);

create table public.publication_records (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references public.content_items (id),
  channel_id uuid not null references public.social_channels (id),
  external_reference text,
  recorded_by uuid references public.profiles (id),
  recorded_at timestamptz not null default now(),
  constraint publication_records_reference check (
    external_reference is null or char_length(btrim(external_reference)) > 0
  )
);

create index content_items_schedule_idx on public.content_items (scheduled_for);
create index content_versions_item_idx on public.content_versions (content_item_id, version_number);

create trigger campaigns_set_updated_at
  before update on public.campaigns
  for each row execute function private.set_updated_at();
create trigger content_items_set_updated_at
  before update on public.content_items
  for each row execute function private.set_updated_at();

alter table public.campaigns enable row level security;
alter table public.social_channels enable row level security;
alter table public.content_items enable row level security;
alter table public.content_versions enable row level security;
alter table public.content_approvals enable row level security;
alter table public.publication_records enable row level security;

grant select, insert, update on public.campaigns, public.social_channels, public.content_items,
  public.content_versions, public.publication_records to authenticated;
grant select, insert on public.content_approvals to authenticated;

create policy campaigns_read on public.campaigns
  for select to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'));
create policy campaigns_write on public.campaigns
  for insert to authenticated
  with check (private.has_permission('content.draft') or private.has_permission('content.approve'));
create policy campaigns_update on public.campaigns
  for update to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'))
  with check (private.has_permission('content.draft') or private.has_permission('content.approve'));

create policy social_channels_read on public.social_channels
  for select to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'));
create policy social_channels_write on public.social_channels
  for insert to authenticated
  with check (private.has_permission('settings.manage'));
create policy social_channels_update on public.social_channels
  for update to authenticated
  using (private.has_permission('settings.manage'))
  with check (private.has_permission('settings.manage'));

create policy content_items_read on public.content_items
  for select to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'));
create policy content_items_write on public.content_items
  for insert to authenticated
  with check (private.has_permission('content.draft'));
create policy content_items_update on public.content_items
  for update to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'))
  with check (private.has_permission('content.draft') or private.has_permission('content.approve'));

create policy content_versions_read on public.content_versions
  for select to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'));
create policy content_versions_write on public.content_versions
  for insert to authenticated
  with check (private.has_permission('content.draft') or private.has_permission('content.approve'));

create policy content_approvals_read on public.content_approvals
  for select to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'));
create policy content_approvals_write on public.content_approvals
  for insert to authenticated
  with check (private.has_permission('content.approve'));

create policy publication_records_read on public.publication_records
  for select to authenticated
  using (private.has_permission('content.draft') or private.has_permission('content.approve'));
create policy publication_records_write on public.publication_records
  for insert to authenticated
  with check (private.has_permission('content.approve'));

comment on column public.social_channels.external_publish_enabled is
  'Permanece falso hasta que exista una autorización real de la plataforma. El registro local no publica fuera.';
