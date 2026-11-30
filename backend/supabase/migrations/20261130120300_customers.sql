-- Clientes, preferencias, consultas y oportunidades. El perfil de auth no concede rol.

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_preferences (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  preference_key text not null,
  preference_value text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, preference_key),
  constraint customer_preferences_key check (char_length(btrim(preference_key)) > 0)
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers (id),
  contact_name text,
  contact_email text,
  source text not null default 'unspecified',
  status text not null default 'open',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_status check (status in ('open', 'qualified', 'dismissed', 'converted'))
);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id),
  customer_id uuid references public.customers (id),
  owner_id uuid references public.profiles (id),
  title text not null,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunities_status check (status in ('open', 'won', 'lost')),
  constraint opportunities_title check (char_length(btrim(title)) > 0)
);

create table public.customer_inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint customer_inquiries_subject check (char_length(btrim(subject)) > 0)
);

create index leads_customer_idx on public.leads (customer_id);
create index opportunities_owner_idx on public.opportunities (owner_id);

create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function private.set_updated_at();
create trigger customer_preferences_set_updated_at
  before update on public.customer_preferences
  for each row execute function private.set_updated_at();
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function private.set_updated_at();
create trigger opportunities_set_updated_at
  before update on public.opportunities
  for each row execute function private.set_updated_at();

create or replace function private.create_customer_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.customers (profile_id)
  values (new.id);
  return new;
end;
$$;

revoke all on function private.create_customer_profile() from public, anon, authenticated;

create trigger profiles_create_customer
  after insert on public.profiles
  for each row execute function private.create_customer_profile();

alter table public.customers enable row level security;
alter table public.customer_preferences enable row level security;
alter table public.leads enable row level security;
alter table public.opportunities enable row level security;
alter table public.customer_inquiries enable row level security;

grant select, update on public.customers to authenticated;
grant select, insert, update, delete on public.customer_preferences to authenticated;
grant select, insert, update on public.leads, public.opportunities to authenticated;
grant select, insert on public.customer_inquiries to authenticated;

create policy customers_select on public.customers
  for select to authenticated
  using (
    profile_id = (select auth.uid())
    or private.has_permission('customers.manage')
  );

create policy customer_preferences_own_or_staff on public.customer_preferences
  for all to authenticated
  using (
    private.has_permission('customers.manage')
    or exists (
      select 1 from public.customers as customer
      where customer.id = customer_id and customer.profile_id = (select auth.uid())
    )
  )
  with check (
    private.has_permission('customers.manage')
    or exists (
      select 1 from public.customers as customer
      where customer.id = customer_id and customer.profile_id = (select auth.uid())
    )
  );

create policy leads_staff on public.leads
  for all to authenticated
  using (private.has_permission('customers.manage'))
  with check (private.has_permission('customers.manage'));

create policy opportunities_staff on public.opportunities
  for all to authenticated
  using (private.has_permission('customers.manage'))
  with check (private.has_permission('customers.manage'));

create policy customer_inquiries_select on public.customer_inquiries
  for select to authenticated
  using (
    private.has_permission('customers.manage')
    or exists (
      select 1 from public.customers as customer
      where customer.id = customer_id and customer.profile_id = (select auth.uid())
    )
  );

create policy customer_inquiries_insert_own on public.customer_inquiries
  for insert to authenticated
  with check (
    exists (
      select 1 from public.customers as customer
      where customer.id = customer_id and customer.profile_id = (select auth.uid())
    )
  );
