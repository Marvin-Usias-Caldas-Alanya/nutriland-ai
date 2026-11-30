-- Indicadores empresariales sin fixtures, búsqueda por tokens y search_path fijo.
-- No borra ventas, pagos ni existencias de prueba.

create or replace function private.fold_catalog_text(value text)
returns text
language sql
immutable
set search_path = ''
as $fn$
  select pg_catalog.replace(
    pg_catalog.replace(
      pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(pg_catalog.replace(
        pg_catalog.replace(pg_catalog.replace(pg_catalog.lower(coalesce(value, '')),
          'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'),
        'ü', 'u'),
      'creatina', 'creatine'),
    'proteina', 'protein'
  );
$fn$;

create or replace function private.contains_amount(p_haystack text, p_amount text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $fn$
declare
  cursor integer := 1;
  found integer;
  at integer;
  before_char text;
  after_char text;
begin
  if p_amount is null or p_amount = '' or p_haystack is null then
    return false;
  end if;
  loop
    found := pg_catalog.strpos(pg_catalog.substr(p_haystack, cursor), p_amount);
    exit when found = 0;
    at := cursor + found - 1;
    before_char := case when at = 1 then '' else pg_catalog.substr(p_haystack, at - 1, 1) end;
    after_char := pg_catalog.substr(p_haystack, at + pg_catalog.length(p_amount), 1);
    if before_char !~ '[0-9]' and coalesce(after_char, '') !~ '[0-9]' then
      return true;
    end if;
    cursor := at + 1;
  end loop;
  return false;
end;
$fn$;

create or replace function private.catalog_query_matches(p_haystack text, p_query text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $fn$
declare
  folded_haystack text := private.fold_catalog_text(p_haystack);
  folded_query text := private.fold_catalog_text(p_query);
  cleaned text := '';
  letter text;
  token text;
  tokens text[];
  cursor integer := 1;
begin
  while cursor <= pg_catalog.length(folded_query) loop
    letter := pg_catalog.substr(folded_query, cursor, 1);
    if letter ~ '[a-z0-9]' then
      cleaned := cleaned || letter;
    else
      cleaned := cleaned || ' ';
    end if;
    cursor := cursor + 1;
  end loop;
  tokens := pg_catalog.regexp_split_to_array(pg_catalog.btrim(cleaned), ' +');
  if tokens is null then
    return true;
  end if;
  foreach token in array tokens loop
    if token is null or pg_catalog.length(token) < 2 then
      continue;
    end if;
    if token in (
      'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'en', 'con',
      'por', 'para', 'y', 'o', 'que', 'su', 'sus', 'g', 'gr', 'kg', 'ml', 'l'
    ) then
      continue;
    end if;
    if token ~ '^[0-9]+$' then
      if not private.contains_amount(folded_haystack, token) then
        return false;
      end if;
    elsif pg_catalog.strpos(folded_haystack, token) = 0 then
      return false;
    end if;
  end loop;
  return true;
end;
$fn$;

create or replace function private.presentation_prefers_amount(p_presentation text, p_query text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $fn$
declare
  folded_query text := private.fold_catalog_text(p_query);
  folded_presentation text := private.fold_catalog_text(p_presentation);
  cursor integer := 1;
  start_at integer;
  letter text;
  amount text := '';
  best text := '';
begin
  while cursor <= pg_catalog.length(folded_query) loop
    letter := pg_catalog.substr(folded_query, cursor, 1);
    if letter ~ '[0-9]' then
      start_at := cursor;
      while cursor <= pg_catalog.length(folded_query)
        and pg_catalog.substr(folded_query, cursor, 1) ~ '[0-9]' loop
        cursor := cursor + 1;
      end loop;
      amount := pg_catalog.substr(folded_query, start_at, cursor - start_at);
      if pg_catalog.length(amount) > pg_catalog.length(best) then
        best := amount;
      end if;
    else
      cursor := cursor + 1;
    end if;
  end loop;
  if best = '' then
    return false;
  end if;
  return private.contains_amount(folded_presentation, best);
end;
$fn$;

revoke all on function private.fold_catalog_text(text) from public, anon, authenticated;
revoke all on function private.contains_amount(text, text) from public, anon, authenticated;
revoke all on function private.catalog_query_matches(text, text) from public, anon, authenticated;
revoke all on function private.presentation_prefers_amount(text, text) from public, anon, authenticated;

create or replace function public.search_products(
  p_query text default '',
  p_category_slug text default null,
  p_brand_slug text default null,
  p_min_price numeric default null,
  p_max_price numeric default null,
  p_sort text default 'name',
  p_limit integer default 12,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $fn$
  with visible as (
    select
      product.id,
      product.name,
      product.slug,
      left(product.description, 180) as summary,
      category.name as category_name,
      category.slug as category_slug,
      brand.name as brand_name,
      brand.slug as brand_slug,
      variant.id as variant_id,
      variant.presentation,
      variant.regular_price_pen,
      variant.promotional_price_pen,
      variant.availability_status,
      private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen) as effective_price,
      (
        select image.public_url
        from public.product_images as image
        where image.product_id = product.id
        order by image.sort_order
        limit 1
      ) as image_url
    from public.products as product
    left join public.categories as category on category.id = product.category_id
    left join public.brands as brand on brand.id = product.brand_id
    left join lateral (
      select candidate.*
      from public.product_variants as candidate
      where candidate.product_id = product.id
      order by
        case
          when private.presentation_prefers_amount(candidate.presentation, p_query) then 0
          else 1
        end,
        candidate.created_at
      limit 1
    ) as variant on true
    where (
      product.publication_status = 'published'
      or private.has_permission('catalog.write')
    )
      and private.catalog_query_matches(
        pg_catalog.concat_ws(' ', product.name, variant.presentation, brand.name, category.name),
        coalesce(p_query, '')
      )
      and (p_category_slug is null or category.slug = p_category_slug)
      and (p_brand_slug is null or brand.slug = p_brand_slug)
      and (
        p_min_price is null
        or private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen) >= p_min_price
      )
      and (
        p_max_price is null
        or private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen) <= p_max_price
      )
  ),
  numbered as (
    select
      visible.*,
      row_number() over (
        order by
          case when p_sort = 'price_asc' then visible.effective_price end asc nulls last,
          case when p_sort = 'price_desc' then visible.effective_price end desc nulls last,
          visible.name asc
      ) as ordinal
    from visible
  )
  select pg_catalog.jsonb_build_object(
    'total', (select count(*) from numbered),
    'items', coalesce((
      select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(page) - 'ordinal' order by page.ordinal)
      from (
        select *
        from numbered
        order by ordinal
        limit least(greatest(coalesce(p_limit, 12), 1), 48)
        offset greatest(coalesce(p_offset, 0), 0)
      ) as page
    ), '[]'::jsonb)
  );
$fn$;

create or replace function private.product_name_is_fixture(p_name text)
returns boolean
language sql
immutable
set search_path = ''
as $fn$
  select coalesce(p_name, '') ilike 'FIXTURE%';
$fn$;

create or replace function private.order_is_fixture(p_order uuid)
returns boolean
language sql
stable
set search_path = ''
as $fn$
  select exists (
    select 1
    from public.order_items as item
    join public.product_variants as variant on variant.id = item.variant_id
    join public.products as product on product.id = variant.product_id
    where item.order_id = p_order
      and private.product_name_is_fixture(product.name)
  );
$fn$;

create or replace function private.sale_is_fixture(p_sale uuid)
returns boolean
language sql
stable
set search_path = ''
as $fn$
  select exists (
    select 1
    from public.sale_items as item
    join public.product_variants as variant on variant.id = item.variant_id
    join public.products as product on product.id = variant.product_id
    where item.sale_id = p_sale
      and private.product_name_is_fixture(product.name)
  );
$fn$;

create or replace function private.payment_is_fixture(p_payment uuid)
returns boolean
language sql
stable
set search_path = ''
as $fn$
  select exists (
    select 1
    from public.payment_records as payment
    where payment.id = p_payment
      and (
        (payment.order_id is not null and private.order_is_fixture(payment.order_id))
        or (payment.sale_id is not null and private.sale_is_fixture(payment.sale_id))
      )
  );
$fn$;

revoke all on function private.product_name_is_fixture(text) from public, anon, authenticated;
revoke all on function private.order_is_fixture(uuid) from public, anon, authenticated;
revoke all on function private.sale_is_fixture(uuid) from public, anon, authenticated;
revoke all on function private.payment_is_fixture(uuid) from public, anon, authenticated;

drop function public.commercial_summary();

create or replace function public.commercial_summary(p_include_fixtures boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  include_fixtures boolean := coalesce(p_include_fixtures, false);
begin
  if not private.has_permission('orders.read_all')
    and not private.has_permission('catalog.write')
    and not private.has_permission('inventory.read') then
    raise exception 'summary_forbidden';
  end if;
  if include_fixtures
    and not private.has_permission('orders.read_all')
    and not private.has_permission('catalog.write') then
    raise exception 'fixture_filter_forbidden';
  end if;

  return pg_catalog.jsonb_build_object(
    'publishedProducts', (
      select count(*) from public.products
      where publication_status = 'published'
        and (include_fixtures or not private.product_name_is_fixture(name))
    ),
    'registeredProducts', (
      select count(*) from public.products
      where include_fixtures or not private.product_name_is_fixture(name)
    ),
    'categories', (select count(*) from public.categories where publication_status = 'published'),
    'brands', (select count(*) from public.brands where publication_status = 'published'),
    'knownUnits', coalesce((
      select sum(balance.quantity_on_hand)
      from public.inventory_balances as balance
      join public.product_variants as variant on variant.id = balance.variant_id
      join public.products as product on product.id = variant.product_id
      where include_fixtures or not private.product_name_is_fixture(product.name)
    ), 0),
    'fixtureUnitsExcluded', case when include_fixtures then 0 else coalesce((
      select sum(balance.quantity_on_hand)
      from public.inventory_balances as balance
      join public.product_variants as variant on variant.id = balance.variant_id
      join public.products as product on product.id = variant.product_id
      where private.product_name_is_fixture(product.name)
    ), 0) end,
    'unknownVariants', (
      select count(*)
      from public.product_variants as variant
      join public.products as product on product.id = variant.product_id
      where product.publication_status = 'published'
        and (include_fixtures or not private.product_name_is_fixture(product.name))
        and not exists (
          select 1 from public.inventory_balances as balance
          where balance.variant_id = variant.id and balance.lot_id is null
        )
    ),
    'lowStock', (
      select count(*)
      from public.inventory_balances as balance
      join public.product_variants as variant on variant.id = balance.variant_id
      join public.products as product on product.id = variant.product_id
      where balance.reorder_level is not null
        and balance.quantity_on_hand <= balance.reorder_level
        and (include_fixtures or not private.product_name_is_fixture(product.name))
    ),
    'ordersPlaced', (
      select count(*) from public.orders as customer_order
      where customer_order.status = 'placed'
        and (include_fixtures or not private.order_is_fixture(customer_order.id))
    ),
    'ordersFulfilled', (
      select count(*) from public.orders as customer_order
      where customer_order.status = 'fulfilled'
        and (include_fixtures or not private.order_is_fixture(customer_order.id))
    ),
    'ordersCancelled', (
      select count(*) from public.orders as customer_order
      where customer_order.status = 'cancelled'
        and (include_fixtures or not private.order_is_fixture(customer_order.id))
    ),
    'salesCount', (
      select count(*) from public.sales as sale
      where include_fixtures or not private.sale_is_fixture(sale.id)
    ),
    'recordedSalesTotal', coalesce((
      select sum(sale.total_pen) from public.sales as sale
      where include_fixtures or not private.sale_is_fixture(sale.id)
    ), 0),
    'fixtureSalesExcluded', case when include_fixtures then 0 else (
      select count(*) from public.sales as sale
      where private.sale_is_fixture(sale.id)
    ) end,
    'verifiedSalesTotal', coalesce((
      select sum(payment.amount_pen)
      from public.payment_records as payment
      where payment.status = 'verified'
        and (include_fixtures or not private.payment_is_fixture(payment.id))
    ), 0),
    'pendingPayments', (
      select count(*) from public.payment_records as payment
      where payment.status in ('pending', 'reported')
        and (include_fixtures or not private.payment_is_fixture(payment.id))
    ),
    'fixturesIncluded', include_fixtures
  );
end;
$fn$;

revoke all on function public.commercial_summary(boolean) from public, anon;
grant execute on function public.commercial_summary(boolean) to authenticated;

create or replace function private.assert_origin(p_origin text)
returns void
language plpgsql
immutable
set search_path = ''
as $fn$
begin
  if p_origin not in ('test', 'demonstration', 'observation') then
    raise exception 'invalid_data_origin';
  end if;
end;
$fn$;

create or replace function private.effective_unit_price(
  regular_price numeric,
  promotional_price numeric
)
returns numeric
language sql
immutable
set search_path = ''
as $fn$
  select case
    when promotional_price is not null
      and regular_price is not null
      and promotional_price < regular_price
      then promotional_price
    else regular_price
  end;
$fn$;

create or replace function private.require_commercial_write()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if pg_catalog.current_setting('private.commercial_write', true) is distinct from 'on' then
    raise exception 'commercial_write_required';
  end if;
  return new;
end;
$fn$;

create or replace function private.require_order_transition_function()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if new.status is distinct from old.status
    and pg_catalog.current_setting('private.commercial_write', true) is distinct from 'on' then
    raise exception 'order_transition_requires_server_function';
  end if;
  return new;
end;
$fn$;

create or replace function private.require_conversation_server()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if new.status is distinct from old.status
    and pg_catalog.current_setting('private.conversation_server', true) is distinct from 'on' then
    raise exception 'conversation_transition_requires_server_function';
  end if;
  return new;
end;
$fn$;

revoke all on function private.assert_origin(text) from public, anon, authenticated;
revoke all on function private.effective_unit_price(numeric, numeric) from public, anon, authenticated;
revoke all on function private.require_commercial_write() from public, anon, authenticated;
revoke all on function private.require_order_transition_function() from public, anon, authenticated;
revoke all on function private.require_conversation_server() from public, anon, authenticated;

create or replace function private.reject_public_fixture_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if new.email ilike '%@nutriland.invalid'
    and session_user not in ('postgres', 'supabase_admin', 'service_role') then
    raise exception 'fixture_domain_closed';
  end if;
  return new;
end;
$fn$;

revoke all on function private.reject_public_fixture_email() from public, anon, authenticated;

drop trigger if exists auth_users_reject_fixture_email on auth.users;
create trigger auth_users_reject_fixture_email
  before insert or update of email on auth.users
  for each row execute function private.reject_public_fixture_email();

notify pgrst, 'reload schema';
