-- Existencias, lotes y movimientos. El saldo cambia en la misma transacción del movimiento.

create table public.inventory_lots (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id),
  lot_code text not null,
  expires_on date,
  created_at timestamptz not null default now(),
  unique (variant_id, lot_code)
);

create index inventory_lots_expiry_idx on public.inventory_lots (expires_on);

create table public.inventory_balances (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id),
  lot_id uuid references public.inventory_lots (id),
  quantity_on_hand numeric(14, 3) not null default 0,
  reorder_level numeric(14, 3),
  updated_at timestamptz not null default now(),
  constraint inventory_balances_quantity check (quantity_on_hand >= 0),
  constraint inventory_balances_reorder check (reorder_level is null or reorder_level >= 0)
);

create unique index inventory_balances_variant_lot_unique
  on public.inventory_balances (variant_id, lot_id)
  where lot_id is not null;

create unique index inventory_balances_variant_without_lot
  on public.inventory_balances (variant_id)
  where lot_id is null;

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id),
  lot_id uuid references public.inventory_lots (id),
  quantity numeric(14, 3) not null,
  movement_type text not null,
  reason text not null,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  constraint inventory_movements_quantity check (quantity <> 0),
  constraint inventory_movements_type check (movement_type in ('in', 'out', 'adjustment'))
);

create index inventory_movements_variant_idx
  on public.inventory_movements (variant_id, created_at desc);

create or replace function private.apply_inventory_movement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_quantity numeric(14, 3);
  balance_id uuid;
begin
  if new.lot_id is null then
    select id into balance_id
    from public.inventory_balances
    where variant_id = new.variant_id and lot_id is null
    for update;

    if balance_id is null then
      insert into public.inventory_balances (variant_id, lot_id, quantity_on_hand)
      values (new.variant_id, null, 0)
      returning id into balance_id;
    end if;
  else
    select id into balance_id
    from public.inventory_balances
    where variant_id = new.variant_id and lot_id = new.lot_id
    for update;

    if balance_id is null then
      insert into public.inventory_balances (variant_id, lot_id, quantity_on_hand)
      values (new.variant_id, new.lot_id, 0)
      returning id into balance_id;
    end if;
  end if;

  update public.inventory_balances
  set quantity_on_hand = quantity_on_hand + new.quantity
  where id = balance_id
  returning quantity_on_hand into next_quantity;

  if next_quantity < 0 then
    raise exception 'inventory_balance_cannot_be_negative';
  end if;

  return new;
end;
$$;

revoke all on function private.apply_inventory_movement() from public, anon, authenticated;

create trigger inventory_movements_apply_balance
  after insert on public.inventory_movements
  for each row execute function private.apply_inventory_movement();

create trigger inventory_balances_set_updated_at
  before update on public.inventory_balances
  for each row execute function private.set_updated_at();

alter table public.inventory_lots enable row level security;
alter table public.inventory_balances enable row level security;
alter table public.inventory_movements enable row level security;

grant select on public.inventory_lots, public.inventory_balances, public.inventory_movements
  to authenticated;
grant insert on public.inventory_movements, public.inventory_lots to authenticated;
grant update on public.inventory_balances to authenticated;

create policy inventory_lots_staff on public.inventory_lots
  for select to authenticated
  using (private.has_permission('inventory.read') or private.has_permission('inventory.write'));
create policy inventory_lots_write on public.inventory_lots
  for insert to authenticated
  with check (private.has_permission('inventory.write'));

create policy inventory_balances_staff on public.inventory_balances
  for select to authenticated
  using (private.has_permission('inventory.read') or private.has_permission('inventory.write'));

create policy inventory_movements_staff_select on public.inventory_movements
  for select to authenticated
  using (private.has_permission('inventory.read') or private.has_permission('inventory.write'));
create policy inventory_movements_staff_insert on public.inventory_movements
  for insert to authenticated
  with check (private.has_permission('inventory.write'));

comment on table public.inventory_movements is
  'Cada inserción actualiza el saldo en la misma transacción. Una venta y su salida deben confirmarse juntas.';
