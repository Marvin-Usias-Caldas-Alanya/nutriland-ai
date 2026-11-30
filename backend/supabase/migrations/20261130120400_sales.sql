-- Carrito, pedidos, ventas y pagos. Un pago nuevo no puede nacer verificado.

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint carts_status check (status in ('open', 'converted', 'abandoned'))
);

create unique index carts_one_open
  on public.carts (customer_id)
  where status = 'open';

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id),
  quantity numeric(14, 3) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, variant_id),
  constraint cart_items_quantity check (quantity > 0)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id),
  status text not null default 'placed',
  currency_code text not null default 'PEN',
  notes text,
  placed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_status check (status in ('placed', 'cancelled', 'fulfilled')),
  constraint orders_currency check (currency_code = 'PEN')
);

create index orders_customer_idx on public.orders (customer_id, placed_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id),
  quantity numeric(14, 3) not null,
  unit_price_pen numeric(12, 2) not null,
  discount_pen numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  constraint order_items_quantity check (quantity > 0),
  constraint order_items_price check (unit_price_pen >= 0),
  constraint order_items_discount check (discount_pen >= 0)
);

create index order_items_order_idx on public.order_items (order_id);

create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  note text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  constraint order_events_status check (status in ('placed', 'cancelled', 'fulfilled'))
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique references public.orders (id),
  customer_id uuid references public.customers (id),
  recorded_by uuid references public.profiles (id),
  currency_code text not null default 'PEN',
  total_pen numeric(12, 2) not null,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint sales_currency check (currency_code = 'PEN'),
  constraint sales_total check (total_pen >= 0)
);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id),
  quantity numeric(14, 3) not null,
  unit_price_pen numeric(12, 2) not null,
  discount_pen numeric(12, 2) not null default 0,
  constraint sale_items_quantity check (quantity > 0),
  constraint sale_items_price check (unit_price_pen >= 0),
  constraint sale_items_discount check (discount_pen >= 0)
);

create table public.payment_records (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders (id),
  sale_id uuid references public.sales (id),
  amount_pen numeric(12, 2) not null,
  currency_code text not null default 'PEN',
  method text not null,
  status text not null default 'pending',
  reference_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payment_records_amount check (amount_pen >= 0),
  constraint payment_records_currency check (currency_code = 'PEN'),
  constraint payment_records_method check (method in ('cash', 'transfer', 'card', 'other')),
  constraint payment_records_status check (status in ('pending', 'reported', 'verified', 'rejected')),
  constraint payment_records_target check (order_id is not null or sale_id is not null)
);

create index payment_records_order_idx on public.payment_records (order_id);

create or replace function private.protect_payment_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.has_permission('payments.verify') then
    return new;
  end if;

  if tg_op = 'INSERT' and new.status <> 'pending' then
    raise exception 'payment_cannot_be_created_as_verified';
  end if;

  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    raise exception 'payment_status_change_requires_verification_permission';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_payment_status() from public, anon, authenticated;

create trigger payment_records_protect_status
  before insert or update on public.payment_records
  for each row execute function private.protect_payment_status();

create trigger carts_set_updated_at
  before update on public.carts
  for each row execute function private.set_updated_at();
create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function private.set_updated_at();
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();
create trigger payment_records_set_updated_at
  before update on public.payment_records
  for each row execute function private.set_updated_at();

alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.payment_records enable row level security;

grant select, insert, update on public.carts, public.cart_items, public.orders, public.order_items,
  public.payment_records to authenticated;
grant select, insert on public.order_events, public.sales, public.sale_items to authenticated;

create or replace function private.owns_customer(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.customers
    where id = target and profile_id = (select auth.uid())
  );
$$;

revoke all on function private.owns_customer(uuid) from public;
grant execute on function private.owns_customer(uuid) to authenticated;

create policy carts_own_or_staff on public.carts
  for all to authenticated
  using (private.owns_customer(customer_id) or private.has_permission('orders.manage'))
  with check (
    (private.owns_customer(customer_id) and private.has_permission('orders.create_own'))
    or private.has_permission('orders.manage')
  );

create policy cart_items_own_or_staff on public.cart_items
  for all to authenticated
  using (
    private.has_permission('orders.manage')
    or exists (
      select 1 from public.carts as cart
      where cart.id = cart_id and private.owns_customer(cart.customer_id)
    )
  )
  with check (
    private.has_permission('orders.manage')
    or exists (
      select 1 from public.carts as cart
      where cart.id = cart_id and private.owns_customer(cart.customer_id)
    )
  );

create policy orders_select on public.orders
  for select to authenticated
  using (
    private.has_permission('orders.read_all')
    or private.has_permission('orders.manage')
    or (private.owns_customer(customer_id) and private.has_permission('orders.read_own'))
  );

create policy orders_insert on public.orders
  for insert to authenticated
  with check (
    private.has_permission('orders.manage')
    or (private.owns_customer(customer_id) and private.has_permission('orders.create_own'))
  );

create policy orders_update_staff on public.orders
  for update to authenticated
  using (private.has_permission('orders.manage'))
  with check (private.has_permission('orders.manage'));

create policy order_items_select on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders as customer_order
      where customer_order.id = order_id
        and (
          private.has_permission('orders.read_all')
          or private.has_permission('orders.manage')
          or (
            private.owns_customer(customer_order.customer_id)
            and private.has_permission('orders.read_own')
          )
        )
    )
  );

create policy order_items_insert on public.order_items
  for insert to authenticated
  with check (
    private.has_permission('orders.manage')
    or exists (
      select 1 from public.orders as customer_order
      where customer_order.id = order_id
        and private.owns_customer(customer_order.customer_id)
        and private.has_permission('orders.create_own')
    )
  );

create policy order_events_select on public.order_events
  for select to authenticated
  using (
    exists (
      select 1
      from public.orders as customer_order
      where customer_order.id = order_id
        and (
          private.has_permission('orders.read_all')
          or private.has_permission('orders.manage')
          or private.owns_customer(customer_order.customer_id)
        )
    )
  );

create policy order_events_insert_staff on public.order_events
  for insert to authenticated
  with check (private.has_permission('orders.manage'));

create policy sales_select on public.sales
  for select to authenticated
  using (
    private.has_permission('orders.read_all')
    or private.has_permission('orders.manage')
    or (
      customer_id is not null
      and private.owns_customer(customer_id)
      and private.has_permission('orders.read_own')
    )
  );

create policy sales_insert_staff on public.sales
  for insert to authenticated
  with check (private.has_permission('orders.manage'));

create policy sale_items_select on public.sale_items
  for select to authenticated
  using (
    exists (
      select 1 from public.sales as sale
      where sale.id = sale_id
        and (
          private.has_permission('orders.read_all')
          or private.has_permission('orders.manage')
          or (
            sale.customer_id is not null
            and private.owns_customer(sale.customer_id)
          )
        )
    )
  );

create policy sale_items_insert_staff on public.sale_items
  for insert to authenticated
  with check (private.has_permission('orders.manage'));

create policy payment_records_select on public.payment_records
  for select to authenticated
  using (
    private.has_permission('orders.manage')
    or private.has_permission('payments.verify')
    or exists (
      select 1 from public.orders as customer_order
      where customer_order.id = order_id and private.owns_customer(customer_order.customer_id)
    )
  );

create policy payment_records_insert on public.payment_records
  for insert to authenticated
  with check (
    private.has_permission('orders.manage')
    or exists (
      select 1 from public.orders as customer_order
      where customer_order.id = order_id and private.owns_customer(customer_order.customer_id)
    )
  );

comment on table public.payment_records is
  'El estado inicial permitido para quien no verifica pagos es pending. verified no representa un pago ficticio.';
