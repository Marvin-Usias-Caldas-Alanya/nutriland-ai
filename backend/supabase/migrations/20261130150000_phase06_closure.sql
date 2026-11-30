-- Confirmación de carrito, cupo compartido de IA y clasificación de eventos de prueba.
-- No altera existencias de los productos importados.

create table public.pending_operations (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles (id),
  conversation_id uuid references public.conversations (id),
  operation text not null,
  variant_id uuid not null references public.product_variants (id),
  quantity numeric(14, 3) not null,
  quoted_price_pen numeric(12, 2) not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint pending_operations_operation check (operation = 'add_to_cart'),
  constraint pending_operations_quantity check (quantity > 0 and quantity <= 99)
);

create unique index pending_operations_one_open
  on public.pending_operations (actor_id, variant_id)
  where consumed_at is null;

alter table public.pending_operations enable row level security;

create policy pending_operations_own on public.pending_operations
  for select to authenticated
  using (actor_id = (select auth.uid()));

grant select on public.pending_operations to authenticated;

create or replace function public.prepare_cart_addition(
  p_variant_id uuid,
  p_quantity numeric
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  unit_price numeric(12, 2);
  product_name text;
  presentation text;
  pending uuid;
begin
  if actor is null or not private.has_permission('orders.create_own') then
    raise exception 'order_forbidden';
  end if;
  if p_quantity is null or p_quantity <= 0 or p_quantity > 99 then
    raise exception 'invalid_quantity';
  end if;

  select
    private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen),
    product.name,
    variant.presentation
  into unit_price, product_name, presentation
  from public.product_variants as variant
  join public.products as product on product.id = variant.product_id
  where variant.id = p_variant_id
    and product.publication_status = 'published';

  if unit_price is null then
    raise exception 'price_unavailable';
  end if;

  update public.pending_operations
  set consumed_at = now()
  where actor_id = actor
    and variant_id = p_variant_id
    and consumed_at is null
    and expires_at <= now();

  insert into public.pending_operations (
    actor_id, operation, variant_id, quantity, quoted_price_pen, expires_at
  )
  values (actor, 'add_to_cart', p_variant_id, p_quantity, unit_price, now() + interval '10 minutes')
  on conflict (actor_id, variant_id) where consumed_at is null
  do update set quantity = excluded.quantity, quoted_price_pen = excluded.quoted_price_pen, expires_at = excluded.expires_at
  returning id into pending;

  return jsonb_build_object(
    'pendingId', pending,
    'name', product_name,
    'presentation', presentation,
    'quantity', p_quantity,
    'pricePen', unit_price,
    'expiresInMinutes', 10,
    'requiresConfirmation', true
  );
end;
$$;

create or replace function public.confirm_pending_operation(p_operation_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  pending public.pending_operations%rowtype;
  current_price numeric(12, 2);
begin
  select * into pending
  from public.pending_operations
  where id = p_operation_id
  for update;

  if pending.id is null or pending.actor_id is distinct from auth.uid() then
    raise exception 'operation_forbidden';
  end if;
  if pending.consumed_at is not null then
    raise exception 'operation_already_used';
  end if;
  if pending.expires_at <= now() then
    raise exception 'operation_expired';
  end if;

  select private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen)
  into current_price
  from public.product_variants as variant
  where variant.id = pending.variant_id;

  if current_price is distinct from pending.quoted_price_pen then
    raise exception 'price_changed';
  end if;

  update public.pending_operations set consumed_at = now() where id = pending.id;
  return public.add_to_cart(pending.variant_id, pending.quantity);
end;
$$;

create or replace function public.cancel_pending_operation(p_operation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.pending_operations
  set consumed_at = now()
  where id = p_operation_id
    and actor_id = auth.uid()
    and consumed_at is null;
  if not found then
    raise exception 'operation_forbidden';
  end if;
end;
$$;

revoke all on function public.prepare_cart_addition(uuid, numeric) from public;
revoke all on function public.confirm_pending_operation(uuid) from public;
revoke all on function public.cancel_pending_operation(uuid) from public;
grant execute on function public.prepare_cart_addition(uuid, numeric) to authenticated;
grant execute on function public.confirm_pending_operation(uuid) to authenticated;
grant execute on function public.cancel_pending_operation(uuid) to authenticated;

create table private.ai_call_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now()
);

create or replace function public.reserve_ai_call()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  recent integer;
begin
  if current_user not in ('postgres', 'supabase_admin', 'service_role') then
    raise exception 'ai_quota_requires_server';
  end if;
  perform pg_advisory_xact_lock(640511);
  select count(*) into recent
  from private.ai_call_log
  where created_at > now() - interval '1 hour';
  if recent >= 40 then
    raise exception 'ai_quota';
  end if;
  insert into private.ai_call_log default values;
end;
$$;

revoke all on function public.reserve_ai_call() from public, anon, authenticated;
grant execute on function public.reserve_ai_call() to service_role;

create or replace function private.classify_measurement_origin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_email text;
begin
  if new.actor_id is null then
    return new;
  end if;
  select email into actor_email from auth.users where id = new.actor_id;
  if actor_email ilike '%@nutriland.invalid' then
    new.data_origin := 'test';
  end if;
  return new;
end;
$$;

revoke all on function private.classify_measurement_origin() from public, anon, authenticated;

create trigger measurement_events_classify_origin
  before insert on public.measurement_events
  for each row execute function private.classify_measurement_origin();
