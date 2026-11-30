-- Identidad, roles y configuración empresarial.
-- El alta pública solo crea clientes. El primer administrador se reclama aparte.

create extension if not exists pgcrypto;

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) <= 120),
  constraint profiles_phone_length check (phone is null or char_length(phone) <= 30)
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  created_at timestamptz not null default now(),
  constraint roles_code_known check (code in ('administrator', 'employee', 'customer'))
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null,
  created_at timestamptz not null default now()
);

create table public.role_permissions (
  role_id uuid not null references public.roles (id) on delete cascade,
  permission_id uuid not null references public.permissions (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role_id uuid not null references public.roles (id),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint user_roles_revocation_order check (revoked_at is null or revoked_at >= granted_at)
);

create unique index user_roles_one_active_assignment
  on public.user_roles (user_id, role_id)
  where revoked_at is null;

create index user_roles_user_id_idx on public.user_roles (user_id);

create table public.company_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique,
  legal_name text not null,
  trade_name text not null,
  slogan text,
  address_line text,
  city text,
  country_code text not null default 'PE',
  contact_email text,
  contact_phone text,
  currency_code text not null default 'PEN',
  presentation_time_zone text not null default 'America/Lima',
  source_url text,
  source_consulted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint company_settings_singleton check (singleton),
  constraint company_settings_currency check (currency_code = 'PEN'),
  constraint company_settings_time_zone check (presentation_time_zone = 'America/Lima'),
  constraint company_settings_country check (country_code = 'PE')
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create trigger company_settings_set_updated_at
  before update on public.company_settings
  for each row execute function private.set_updated_at();

insert into public.roles (code, name)
values
  ('administrator', 'Administrador'),
  ('employee', 'Empleado'),
  ('customer', 'Cliente');

insert into public.permissions (code, description)
values
  ('catalog.read', 'Consultar el catálogo publicado'),
  ('catalog.write', 'Mantener catálogo, precios y promociones'),
  ('inventory.read', 'Consultar existencias y movimientos'),
  ('inventory.write', 'Registrar movimientos de inventario'),
  ('orders.read_own', 'Consultar los pedidos propios'),
  ('orders.read_all', 'Consultar los pedidos de la tienda'),
  ('orders.create_own', 'Crear un pedido propio'),
  ('orders.manage', 'Gestionar pedidos y ventas'),
  ('payments.verify', 'Verificar un pago informado'),
  ('customers.read_own', 'Consultar el perfil comercial propio'),
  ('customers.manage', 'Gestionar clientes, consultas y oportunidades'),
  ('conversations.read_own', 'Consultar las conversaciones propias'),
  ('conversations.read_assigned', 'Atender conversaciones asignadas'),
  ('conversations.manage', 'Administrar la bandeja y las asignaciones'),
  ('content.draft', 'Crear y editar borradores de contenido'),
  ('content.approve', 'Aprobar contenido antes de publicarlo'),
  ('knowledge.read', 'Consultar conocimiento empresarial publicado'),
  ('knowledge.manage', 'Mantener la base de conocimiento'),
  ('research.read', 'Consultar eventos de investigación'),
  ('research.export', 'Exportar eventos de investigación'),
  ('users.manage', 'Asignar roles y administrar cuentas'),
  ('settings.manage', 'Modificar la configuración empresarial');

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on (
  r.code = 'administrator'
  or (
    r.code = 'employee'
    and p.code in (
      'catalog.read',
      'inventory.read',
      'inventory.write',
      'orders.read_all',
      'orders.manage',
      'customers.manage',
      'conversations.read_assigned',
      'content.draft',
      'knowledge.read'
    )
  )
  or (
    r.code = 'customer'
    and p.code in (
      'catalog.read',
      'orders.read_own',
      'orders.create_own',
      'customers.read_own',
      'conversations.read_own',
      'knowledge.read'
    )
  )
);

create or replace function private.has_permission(requested text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as assignment
    join public.role_permissions as grant_row
      on grant_row.role_id = assignment.role_id
    join public.permissions as permission
      on permission.id = grant_row.permission_id
    where assignment.user_id = (select auth.uid())
      and assignment.revoked_at is null
      and permission.code = requested
  );
$$;

revoke all on function private.has_permission(text) from public;
grant execute on function private.has_permission(text) to authenticated;

create or replace function private.prevent_unprivileged_role_grant()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('private.allow_role_grant', true) = 'on' then
    return new;
  end if;

  if private.has_permission('users.manage') then
    return new;
  end if;

  raise exception 'role_assignment_forbidden';
end;
$$;

create trigger user_roles_prevent_escalation
  before insert or update on public.user_roles
  for each row execute function private.prevent_unprivileged_role_grant();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer_role uuid;
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );

  select id into customer_role
  from public.roles
  where code = 'customer';

  perform set_config('private.allow_role_grant', 'on', true);

  insert into public.user_roles (user_id, role_id)
  values (new.id, customer_role);

  perform set_config('private.allow_role_grant', 'off', true);

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.claim_initial_administrator(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  administrator_role uuid;
begin
  if current_user not in ('postgres', 'supabase_admin', 'service_role') then
    raise exception 'initial_administrator_requires_privileged_connection';
  end if;

  if exists (
    select 1
    from public.user_roles as assignment
    join public.roles as role
      on role.id = assignment.role_id
    where role.code = 'administrator'
      and assignment.revoked_at is null
  ) then
    raise exception 'initial_administrator_already_exists';
  end if;

  if not exists (select 1 from public.profiles where id = target_user) then
    raise exception 'profile_not_found';
  end if;

  select id into administrator_role
  from public.roles
  where code = 'administrator';

  perform set_config('private.allow_role_grant', 'on', true);

  insert into public.user_roles (user_id, role_id)
  values (target_user, administrator_role);

  perform set_config('private.allow_role_grant', 'off', true);
end;
$$;

revoke all on function private.claim_initial_administrator(uuid) from public, anon, authenticated;
grant execute on function private.claim_initial_administrator(uuid) to service_role;

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.company_settings enable row level security;

grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant select on public.roles, public.permissions, public.role_permissions to authenticated;
grant select on public.user_roles to authenticated;
grant select on public.company_settings to anon, authenticated;
grant update on public.company_settings to authenticated;

create policy profiles_select_own_or_staff
  on public.profiles
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or private.has_permission('customers.manage')
    or private.has_permission('users.manage')
  );

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()) or private.has_permission('users.manage'))
  with check (id = (select auth.uid()) or private.has_permission('users.manage'));

create policy roles_select_authenticated
  on public.roles
  for select
  to authenticated
  using (true);

create policy permissions_select_authenticated
  on public.permissions
  for select
  to authenticated
  using (true);

create policy role_permissions_select_authenticated
  on public.role_permissions
  for select
  to authenticated
  using (true);

create policy user_roles_select_own_or_manager
  on public.user_roles
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or private.has_permission('users.manage')
  );

create policy user_roles_manage
  on public.user_roles
  for all
  to authenticated
  using (private.has_permission('users.manage'))
  with check (private.has_permission('users.manage'));

create policy company_settings_select_public
  on public.company_settings
  for select
  to anon, authenticated
  using (true);

create policy company_settings_update_admin
  on public.company_settings
  for update
  to authenticated
  using (private.has_permission('settings.manage'))
  with check (private.has_permission('settings.manage'));

comment on table public.user_roles is
  'La asignación de roles no forma parte del perfil editable por el cliente.';

comment on function private.claim_initial_administrator(uuid) is
  'Crea el primer administrador activo. No contiene contraseñas. Solo una conexión privilegiada puede ejecutarla y solo mientras no exista otro administrador.';
