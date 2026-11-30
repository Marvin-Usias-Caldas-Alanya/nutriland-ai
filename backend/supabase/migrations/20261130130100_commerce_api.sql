-- Contratos comerciales invocables por la aplicación y, más adelante, por el orquestador.
-- Ninguna función recibe un precio calculado por el navegador.

create or replace function private.assert_origin(p_origin text)
returns void
language plpgsql
immutable
as $$
begin
  if p_origin not in ('test', 'demonstration', 'observation') then
    raise exception 'invalid_data_origin';
  end if;
end;
$$;

revoke all on function private.assert_origin(text) from public, anon, authenticated;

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
as $$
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
      order by candidate.created_at
      limit 1
    ) as variant on true
    where (
      product.publication_status = 'published'
      or private.has_permission('catalog.write')
    )
      and (
        coalesce(p_query, '') = ''
        or product.name ilike '%' || p_query || '%'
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
  select jsonb_build_object(
    'total', (select count(*) from numbered),
    'items', coalesce((
      select jsonb_agg(to_jsonb(page) - 'ordinal' order by page.ordinal)
      from (
        select *
        from numbered
        order by ordinal
        limit least(greatest(coalesce(p_limit, 12), 1), 48)
        offset greatest(coalesce(p_offset, 0), 0)
      ) as page
    ), '[]'::jsonb)
  );
$$;

create or replace function public.get_product_details(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', product.id,
    'name', product.name,
    'slug', product.slug,
    'description', product.description,
    'categoryName', category.name,
    'categorySlug', category.slug,
    'brandName', brand.name,
    'brandSlug', brand.slug,
    'sourceUrl', product.source_url,
    'variants', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', variant.id,
        'presentation', variant.presentation,
        'flavor', variant.flavor,
        'sku', variant.sku,
        'regularPricePen', variant.regular_price_pen,
        'promotionalPricePen', variant.promotional_price_pen,
        'effectivePricePen', private.effective_unit_price(
          variant.regular_price_pen,
          variant.promotional_price_pen
        ),
        'availabilityStatus', variant.availability_status
      ) order by variant.created_at)
      from public.product_variants as variant
      where variant.product_id = product.id
    ), '[]'::jsonb),
    'images', coalesce((
      select jsonb_agg(jsonb_build_object(
        'url', image.public_url,
        'alt', coalesce(image.alt_text, product.name)
      ) order by image.sort_order)
      from public.product_images as image
      where image.product_id = product.id
    ), '[]'::jsonb),
    'related', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', related.name,
        'slug', related.slug,
        'effectivePricePen', private.effective_unit_price(
          related_variant.regular_price_pen,
          related_variant.promotional_price_pen
        ),
        'imageUrl', (
          select related_image.public_url
          from public.product_images as related_image
          where related_image.product_id = related.id
          order by related_image.sort_order
          limit 1
        )
      ))
      from (
        select other.id, other.name, other.slug
        from public.products as other
        where other.category_id = product.category_id
          and other.id <> product.id
          and other.publication_status = 'published'
        order by other.name
        limit 4
      ) as related
      left join lateral (
        select candidate.regular_price_pen, candidate.promotional_price_pen
        from public.product_variants as candidate
        where candidate.product_id = related.id
        order by candidate.created_at
        limit 1
      ) as related_variant on true
    ), '[]'::jsonb)
  )
  from public.products as product
  left join public.categories as category on category.id = product.category_id
  left join public.brands as brand on brand.id = product.brand_id
  where product.slug = p_slug
    and (
      product.publication_status = 'published'
      or private.has_permission('catalog.write')
    );
$$;

create or replace function public.check_stock(p_variant_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  published boolean;
  on_hand numeric(14, 3);
begin
  select product.publication_status = 'published'
  into published
  from public.product_variants as variant
  join public.products as product on product.id = variant.product_id
  where variant.id = p_variant_id;

  if published is null then
    return null;
  end if;
  if not published and not private.has_permission('inventory.read')
    and not private.has_permission('catalog.write') then
    return null;
  end if;

  select balance.quantity_on_hand
  into on_hand
  from public.inventory_balances as balance
  where balance.variant_id = p_variant_id
    and balance.lot_id is null;

  if not found then
    return jsonb_build_object('state', 'unknown', 'quantity', null);
  end if;

  return jsonb_build_object('state', 'known', 'quantity', on_hand);
end;
$$;

create or replace function public.get_current_price(p_variant_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'regularPricePen', variant.regular_price_pen,
    'promotionalPricePen', variant.promotional_price_pen,
    'effectivePricePen', private.effective_unit_price(
      variant.regular_price_pen,
      variant.promotional_price_pen
    ),
    'currency', 'PEN'
  )
  from public.product_variants as variant
  join public.products as product on product.id = variant.product_id
  where variant.id = p_variant_id
    and (
      product.publication_status = 'published'
      or private.has_permission('catalog.write')
    );
$$;

create or replace function public.compare_products(p_left_slug text, p_right_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', product.name,
    'slug', product.slug,
    'brandName', brand.name,
    'categoryName', category.name,
    'effectivePricePen', private.effective_unit_price(
      variant.regular_price_pen,
      variant.promotional_price_pen
    ),
    'availabilityStatus', variant.availability_status
  ) order by product.name), '[]'::jsonb)
  from public.products as product
  left join public.brands as brand on brand.id = product.brand_id
  left join public.categories as category on category.id = product.category_id
  left join lateral (
    select candidate.regular_price_pen, candidate.promotional_price_pen, candidate.availability_status
    from public.product_variants as candidate
    where candidate.product_id = product.id
    order by candidate.created_at
    limit 1
  ) as variant on true
  where product.slug in (p_left_slug, p_right_slug)
    and product.publication_status = 'published';
$$;

create or replace function public.get_promotions()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', promotion.id,
    'name', promotion.name,
    'description', promotion.description,
    'percentageOff', promotion.percentage_off,
    'startsAt', promotion.starts_at,
    'endsAt', promotion.ends_at,
    'productIds', coalesce((
      select jsonb_agg(target.product_id)
      from public.promotion_targets as target
      where target.promotion_id = promotion.id
    ), '[]'::jsonb)
  )), '[]'::jsonb)
  from public.promotions as promotion
  where promotion.publication_status = 'published'
    and (promotion.starts_at is null or promotion.starts_at <= now())
    and (promotion.ends_at is null or promotion.ends_at >= now());
$$;

create or replace function public.record_product_view(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return;
  end if;
  if not exists (
    select 1
    from public.products as product
    where product.id = p_product_id
      and (
        product.publication_status = 'published'
        or private.has_permission('catalog.write')
      )
  ) then
    return;
  end if;

  insert into public.measurement_events (event_type, data_origin, actor_id)
  values ('product_viewed', 'observation', auth.uid());
end;
$$;

create or replace function public.add_to_cart(p_variant_id uuid, p_quantity numeric)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer uuid;
  cart uuid;
begin
  if not private.has_permission('orders.create_own') then
    raise exception 'order_forbidden';
  end if;
  if p_quantity <= 0 or p_quantity > 99 then
    raise exception 'invalid_quantity';
  end if;
  if not exists (
    select 1
    from public.product_variants as variant
    join public.products as product on product.id = variant.product_id
    where variant.id = p_variant_id
      and product.publication_status = 'published'
  ) then
    raise exception 'product_not_available';
  end if;

  select id into customer from public.customers where profile_id = auth.uid();
  if customer is null then
    raise exception 'customer_not_found';
  end if;

  select id into cart
  from public.carts
  where customer_id = customer and status = 'open';

  if cart is null then
    insert into public.carts (customer_id) values (customer) returning id into cart;
  end if;

  insert into public.cart_items (cart_id, variant_id, quantity)
  values (cart, p_variant_id, p_quantity)
  on conflict (cart_id, variant_id)
  do update set quantity = least(public.cart_items.quantity + excluded.quantity, 99);

  insert into public.measurement_events (event_type, data_origin, actor_id)
  values ('cart_updated', 'observation', auth.uid());

  return cart;
end;
$$;

create or replace function public.update_cart_item(p_variant_id uuid, p_quantity numeric)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer uuid;
  cart uuid;
begin
  if not private.has_permission('orders.create_own') then
    raise exception 'order_forbidden';
  end if;

  select id into customer from public.customers where profile_id = auth.uid();
  select id into cart from public.carts where customer_id = customer and status = 'open';
  if cart is null then
    return;
  end if;

  if p_quantity <= 0 then
    delete from public.cart_items where cart_id = cart and variant_id = p_variant_id;
  else
    update public.cart_items
    set quantity = least(p_quantity, 99)
    where cart_id = cart and variant_id = p_variant_id;
  end if;

  insert into public.measurement_events (event_type, data_origin, actor_id)
  values ('cart_updated', 'observation', auth.uid());
end;
$$;

create or replace function public.calculate_cart_total()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  customer uuid;
  cart uuid;
  result jsonb;
begin
  select id into customer from public.customers where profile_id = auth.uid();
  select id into cart from public.carts where customer_id = customer and status = 'open';
  if cart is null then
    return jsonb_build_object(
      'lines', '[]'::jsonb,
      'subtotalPen', 0,
      'discountPen', 0,
      'totalPen', 0,
      'blockers', '[]'::jsonb
    );
  end if;

  with lines as (
    select
      item.variant_id,
      product.name,
      item.quantity,
      private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen) as unit_price,
      case
        when not exists (
          select 1 from public.inventory_balances as balance
          where balance.variant_id = item.variant_id and balance.lot_id is null
        ) then 'inventory_unknown'
        when (
          select balance.quantity_on_hand
          from public.inventory_balances as balance
          where balance.variant_id = item.variant_id and balance.lot_id is null
        ) < item.quantity then 'inventory_insufficient'
        else null
      end as blocker
    from public.cart_items as item
    join public.product_variants as variant on variant.id = item.variant_id
    join public.products as product on product.id = variant.product_id
    where item.cart_id = cart
  )
  select jsonb_build_object(
    'lines', coalesce(jsonb_agg(jsonb_build_object(
      'variantId', lines.variant_id,
      'name', lines.name,
      'quantity', lines.quantity,
      'unitPricePen', lines.unit_price,
      'lineTotalPen', round(coalesce(lines.unit_price, 0) * lines.quantity, 2),
      'blocker', lines.blocker
    )), '[]'::jsonb),
    'subtotalPen', coalesce(sum(round(coalesce(lines.unit_price, 0) * lines.quantity, 2)), 0),
    'discountPen', 0,
    'totalPen', coalesce(sum(round(coalesce(lines.unit_price, 0) * lines.quantity, 2)), 0),
    'blockers', coalesce(jsonb_agg(lines.blocker) filter (where lines.blocker is not null), '[]'::jsonb)
  )
  into result
  from lines;

  return result;
end;
$$;

create or replace function public.place_order(p_origin text default 'observation')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer uuid;
  cart uuid;
  new_order uuid;
  item record;
  unit_price numeric(12, 2);
  promo_price numeric(12, 2);
  product_id uuid;
  on_hand numeric(14, 3);
  discount_rate numeric(5, 2);
  line_gross numeric(12, 2);
  discount numeric(12, 2);
begin
  perform private.assert_origin(p_origin);
  if not private.has_permission('orders.create_own')
    and not private.has_permission('orders.manage') then
    raise exception 'order_forbidden';
  end if;

  select id into customer from public.customers where profile_id = auth.uid();
  if customer is null then
    raise exception 'customer_not_found';
  end if;
  select id into cart from public.carts where customer_id = customer and status = 'open';
  if cart is null or not exists (select 1 from public.cart_items where cart_id = cart) then
    raise exception 'cart_empty';
  end if;

  perform set_config('private.commercial_write', 'on', true);
  insert into public.orders (customer_id, status) values (customer, 'placed') returning id into new_order;

  for item in
    select cart_item.variant_id, cart_item.quantity
    from public.cart_items as cart_item
    where cart_item.cart_id = cart
    order by cart_item.variant_id
  loop
    select
      private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen),
      variant.promotional_price_pen,
      variant.product_id
    into unit_price, promo_price, product_id
    from public.product_variants as variant
    where variant.id = item.variant_id;

    if unit_price is null then
      raise exception 'price_unavailable';
    end if;

    select balance.quantity_on_hand into on_hand
    from public.inventory_balances as balance
    where balance.variant_id = item.variant_id and balance.lot_id is null
    for update;

    if not found then
      raise exception 'inventory_unknown';
    end if;
    if on_hand < item.quantity then
      raise exception 'inventory_insufficient';
    end if;

    discount_rate := null;
    if promo_price is null then
      select max(promotion.percentage_off) into discount_rate
      from public.promotions as promotion
      join public.promotion_targets as target on target.promotion_id = promotion.id
      where target.product_id = product_id
        and promotion.publication_status = 'published'
        and (promotion.starts_at is null or promotion.starts_at <= now())
        and (promotion.ends_at is null or promotion.ends_at >= now());
    end if;

    line_gross := round(unit_price * item.quantity, 2);
    discount := 0;
    if discount_rate is not null then
      discount := least(line_gross, round(line_gross * discount_rate / 100, 2));
    end if;

    insert into public.order_items (order_id, variant_id, quantity, unit_price_pen, discount_pen)
    values (new_order, item.variant_id, item.quantity, unit_price, discount);

    insert into public.inventory_movements (variant_id, quantity, movement_type, reason, created_by)
    values (
      item.variant_id,
      -item.quantity,
      'out',
      'order:' || new_order::text,
      auth.uid()
    );

    if discount > 0 then
      insert into public.measurement_events (event_type, data_origin, order_id, actor_id)
      values ('promotion_applied', p_origin, new_order, auth.uid());
    end if;
  end loop;

  insert into public.order_events (order_id, status, note, created_by)
  values (new_order, 'placed', 'Pedido confirmado con precio e inventario del servidor.', auth.uid());
  update public.carts set status = 'converted' where id = cart;
  insert into public.measurement_events (event_type, data_origin, order_id, actor_id)
  values ('order_recorded', p_origin, new_order, auth.uid());
  insert into public.audit_logs (actor_id, action, entity_name, entity_id)
  values (auth.uid(), 'place_order', 'orders', new_order);
  return new_order;
end;
$$;

create or replace function public.cancel_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
  customer uuid;
begin
  select status, customer_id into current_status, customer
  from public.orders
  where id = p_order_id
  for update;

  if current_status is null then
    raise exception 'order_not_found';
  end if;
  if current_status <> 'placed' then
    raise exception 'invalid_transition';
  end if;
  if not private.has_permission('orders.manage') and not private.owns_customer(customer) then
    raise exception 'order_forbidden';
  end if;

  perform set_config('private.commercial_write', 'on', true);
  update public.orders set status = 'cancelled' where id = p_order_id;

  insert into public.inventory_movements (variant_id, quantity, movement_type, reason, created_by)
  select
    movement.variant_id,
    -movement.quantity,
    'in',
    'order:' || p_order_id::text || ':release',
    auth.uid()
  from public.inventory_movements as movement
  where movement.reason = 'order:' || p_order_id::text
    and movement.movement_type = 'out';

  insert into public.order_events (order_id, status, note, created_by)
  values (p_order_id, 'cancelled', 'Cancelación con devolución de la existencia reservada.', auth.uid());
  insert into public.measurement_events (event_type, data_origin, order_id, actor_id)
  values ('order_cancelled', 'observation', p_order_id, auth.uid());
  insert into public.audit_logs (actor_id, action, entity_name, entity_id)
  values (auth.uid(), 'cancel_order', 'orders', p_order_id);
end;
$$;

create or replace function public.fulfill_order(p_order_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
  customer uuid;
  sale uuid;
  total numeric(12, 2);
begin
  if not private.has_permission('orders.manage') then
    raise exception 'order_forbidden';
  end if;

  select status, customer_id into current_status, customer
  from public.orders
  where id = p_order_id
  for update;

  if current_status is distinct from 'placed' then
    raise exception 'invalid_transition';
  end if;
  if exists (select 1 from public.sales where order_id = p_order_id) then
    raise exception 'invalid_transition';
  end if;

  select coalesce(sum(round(item.quantity * item.unit_price_pen, 2) - item.discount_pen), 0)
  into total
  from public.order_items as item
  where item.order_id = p_order_id;

  perform set_config('private.commercial_write', 'on', true);
  insert into public.sales (order_id, customer_id, recorded_by, total_pen)
  values (p_order_id, customer, auth.uid(), total)
  returning id into sale;

  insert into public.sale_items (sale_id, variant_id, quantity, unit_price_pen, discount_pen)
  select sale, item.variant_id, item.quantity, item.unit_price_pen, item.discount_pen
  from public.order_items as item
  where item.order_id = p_order_id;

  insert into public.payment_records (order_id, sale_id, amount_pen, method, status, reference_note)
  values (
    p_order_id,
    sale,
    total,
    'other',
    'pending',
    'Documento interno no tributario. El pago queda pendiente de verificación.'
  );

  update public.orders set status = 'fulfilled' where id = p_order_id;
  insert into public.order_events (order_id, status, note, created_by)
  values (p_order_id, 'fulfilled', 'Venta registrada sin un segundo descuento de inventario.', auth.uid());
  insert into public.measurement_events (event_type, data_origin, order_id, sale_id, actor_id)
  values ('sale_recorded', 'observation', p_order_id, sale, auth.uid());
  insert into public.audit_logs (actor_id, action, entity_name, entity_id)
  values (auth.uid(), 'fulfill_order', 'sales', sale);
  return sale;
end;
$$;

create or replace function public.record_counter_sale(
  p_customer_id uuid,
  p_variant_id uuid,
  p_quantity numeric,
  p_origin text default 'observation'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  unit_price numeric(12, 2);
  on_hand numeric(14, 3);
  new_order uuid;
  sale uuid;
  line_total numeric(12, 2);
begin
  perform private.assert_origin(p_origin);
  if not private.has_permission('orders.manage') then
    raise exception 'order_forbidden';
  end if;
  if p_quantity <= 0 or p_quantity > 99 then
    raise exception 'invalid_quantity';
  end if;
  if not exists (select 1 from public.customers where id = p_customer_id) then
    raise exception 'customer_not_found';
  end if;

  select private.effective_unit_price(variant.regular_price_pen, variant.promotional_price_pen)
  into unit_price
  from public.product_variants as variant
  where variant.id = p_variant_id;
  if unit_price is null then
    raise exception 'price_unavailable';
  end if;

  select balance.quantity_on_hand into on_hand
  from public.inventory_balances as balance
  where balance.variant_id = p_variant_id and balance.lot_id is null
  for update;
  if not found then
    raise exception 'inventory_unknown';
  end if;
  if on_hand < p_quantity then
    raise exception 'inventory_insufficient';
  end if;

  line_total := round(unit_price * p_quantity, 2);
  perform set_config('private.commercial_write', 'on', true);
  insert into public.orders (customer_id, status, notes)
  values (p_customer_id, 'placed', 'Venta de mostrador registrada por personal autorizado.')
  returning id into new_order;

  insert into public.order_items (order_id, variant_id, quantity, unit_price_pen, discount_pen)
  values (new_order, p_variant_id, p_quantity, unit_price, 0);
  insert into public.inventory_movements (variant_id, quantity, movement_type, reason, created_by)
  values (p_variant_id, -p_quantity, 'out', 'order:' || new_order::text, auth.uid());
  insert into public.sales (order_id, customer_id, recorded_by, total_pen)
  values (new_order, p_customer_id, auth.uid(), line_total)
  returning id into sale;
  insert into public.sale_items (sale_id, variant_id, quantity, unit_price_pen, discount_pen)
  values (sale, p_variant_id, p_quantity, unit_price, 0);
  insert into public.payment_records (order_id, sale_id, amount_pen, method, status, reference_note)
  values (
    new_order,
    sale,
    line_total,
    'other',
    'pending',
    'Documento interno no tributario. El pago queda pendiente de verificación.'
  );
  update public.orders set status = 'fulfilled' where id = new_order;
  insert into public.order_events (order_id, status, note, created_by)
  values (new_order, 'fulfilled', 'Venta de mostrador. El inventario se descontó una sola vez.', auth.uid());
  insert into public.measurement_events (event_type, data_origin, order_id, sale_id, actor_id)
  values ('sale_recorded', p_origin, new_order, sale, auth.uid());
  return sale;
end;
$$;

create or replace function public.record_inventory_movement(
  p_variant_id uuid,
  p_quantity numeric,
  p_movement_type text,
  p_reason text,
  p_reorder_level numeric default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  movement uuid;
begin
  if not private.has_permission('inventory.write') then
    raise exception 'inventory_forbidden';
  end if;
  if p_movement_type not in ('in', 'out', 'adjustment') then
    raise exception 'invalid_movement';
  end if;
  if char_length(btrim(coalesce(p_reason, ''))) < 8 then
    raise exception 'reason_required';
  end if;
  if p_movement_type = 'in' and p_quantity <= 0 then
    raise exception 'invalid_quantity';
  end if;
  if p_movement_type = 'out' and p_quantity >= 0 then
    raise exception 'invalid_quantity';
  end if;
  if p_movement_type = 'adjustment' and p_quantity = 0 then
    raise exception 'invalid_quantity';
  end if;
  if not exists (select 1 from public.product_variants where id = p_variant_id) then
    raise exception 'product_not_available';
  end if;

  insert into public.inventory_movements (variant_id, quantity, movement_type, reason, created_by)
  values (p_variant_id, p_quantity, p_movement_type, btrim(p_reason), auth.uid())
  returning id into movement;

  if p_reorder_level is not null then
    update public.inventory_balances
    set reorder_level = p_reorder_level
    where variant_id = p_variant_id and lot_id is null;
  end if;

  insert into public.measurement_events (event_type, data_origin, actor_id)
  values (
    'inventory_movement',
    case when p_reason ilike 'FIXTURE%' then 'test' else 'observation' end,
    auth.uid()
  );
  insert into public.audit_logs (actor_id, action, entity_name, entity_id)
  values (auth.uid(), p_movement_type, 'inventory_movements', movement);
  return movement;
end;
$$;

create or replace function public.request_availability(
  p_variant_id uuid,
  p_quantity numeric,
  p_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer uuid;
  inquiry uuid;
  product_name text;
begin
  if not private.has_permission('orders.create_own') then
    raise exception 'order_forbidden';
  end if;
  if p_quantity <= 0 then
    raise exception 'invalid_quantity';
  end if;

  select product.name into product_name
  from public.product_variants as variant
  join public.products as product on product.id = variant.product_id
  where variant.id = p_variant_id
    and product.publication_status = 'published';
  if product_name is null then
    raise exception 'product_not_available';
  end if;

  select id into customer from public.customers where profile_id = auth.uid();
  if customer is null then
    raise exception 'customer_not_found';
  end if;

  insert into public.customer_inquiries (customer_id, subject, body)
  values (
    customer,
    'Disponibilidad',
    product_name || ' · cantidad ' || p_quantity::text || '. ' || left(coalesce(p_note, ''), 500)
  )
  returning id into inquiry;
  return inquiry;
end;
$$;

create or replace function public.report_payment(
  p_order_id uuid,
  p_method text,
  p_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer uuid;
  amount numeric(12, 2);
  payment uuid;
begin
  if p_method not in ('cash', 'transfer', 'card', 'other') then
    raise exception 'invalid_payment_method';
  end if;
  select customer_id into customer from public.orders where id = p_order_id;
  if customer is null then
    raise exception 'order_not_found';
  end if;
  if not private.has_permission('orders.manage') and not private.owns_customer(customer) then
    raise exception 'payment_forbidden';
  end if;

  select coalesce(sum(round(item.quantity * item.unit_price_pen, 2) - item.discount_pen), 0)
  into amount
  from public.order_items as item
  where item.order_id = p_order_id;

  perform set_config('private.commercial_write', 'on', true);
  insert into public.payment_records (order_id, amount_pen, method, status, reference_note)
  values (p_order_id, amount, p_method, 'reported', left(coalesce(p_note, 'Pago informado por el cliente.'), 300))
  returning id into payment;
  return payment;
end;
$$;

create or replace function public.review_payment(p_payment_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_id uuid;
begin
  if not private.has_permission('payments.verify') then
    raise exception 'payment_forbidden';
  end if;
  if p_status not in ('verified', 'rejected') then
    raise exception 'invalid_payment_status';
  end if;

  perform set_config('private.commercial_write', 'on', true);
  update public.payment_records
  set status = p_status
  where id = p_payment_id
  returning payment_records.order_id into order_id;

  if order_id is null and not found then
    raise exception 'payment_not_found';
  end if;
  if p_status = 'verified' then
    insert into public.measurement_events (event_type, data_origin, order_id, actor_id)
    values ('payment_verified', 'observation', order_id, auth.uid());
  end if;
  insert into public.audit_logs (actor_id, action, entity_name, entity_id)
  values (auth.uid(), p_status, 'payment_records', p_payment_id);
end;
$$;

create or replace function public.get_order_status(p_order_id uuid)
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select status from public.orders where id = p_order_id;
$$;

create or replace function public.set_employee_role(p_user_id uuid, p_active boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  employee_role uuid;
begin
  if not private.has_permission('users.manage') then
    raise exception 'role_forbidden';
  end if;

  select id into employee_role from public.roles where code = 'employee';
  perform set_config('private.allow_role_grant', 'on', true);

  if p_active then
    if not exists (
      select 1 from public.user_roles
      where user_id = p_user_id and role_id = employee_role and revoked_at is null
    ) then
      insert into public.user_roles (user_id, role_id) values (p_user_id, employee_role);
    end if;
  else
    update public.user_roles
    set revoked_at = now()
    where user_id = p_user_id and role_id = employee_role and revoked_at is null;
  end if;

  insert into public.audit_logs (actor_id, action, entity_name, entity_id)
  values (auth.uid(), case when p_active then 'grant_employee' else 'revoke_employee' end, 'profiles', p_user_id);
end;
$$;

create or replace function public.commercial_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.has_permission('orders.read_all')
    and not private.has_permission('catalog.write')
    and not private.has_permission('inventory.read') then
    raise exception 'summary_forbidden';
  end if;

  return jsonb_build_object(
    'publishedProducts', (select count(*) from public.products where publication_status = 'published'),
    'registeredProducts', (select count(*) from public.products),
    'categories', (select count(*) from public.categories where publication_status = 'published'),
    'brands', (select count(*) from public.brands where publication_status = 'published'),
    'knownUnits', coalesce((select sum(quantity_on_hand) from public.inventory_balances), 0),
    'unknownVariants', (
      select count(*)
      from public.product_variants as variant
      join public.products as product on product.id = variant.product_id
      where product.publication_status = 'published'
        and not exists (
          select 1 from public.inventory_balances as balance
          where balance.variant_id = variant.id and balance.lot_id is null
        )
    ),
    'lowStock', (
      select count(*)
      from public.inventory_balances
      where reorder_level is not null and quantity_on_hand <= reorder_level
    ),
    'ordersPlaced', (select count(*) from public.orders where status = 'placed'),
    'ordersFulfilled', (select count(*) from public.orders where status = 'fulfilled'),
    'ordersCancelled', (select count(*) from public.orders where status = 'cancelled'),
    'salesCount', (select count(*) from public.sales),
    'recordedSalesTotal', coalesce((select sum(total_pen) from public.sales), 0),
    'verifiedSalesTotal', coalesce((
      select sum(payment.amount_pen)
      from public.payment_records as payment
      where payment.status = 'verified'
    ), 0),
    'pendingPayments', (
      select count(*) from public.payment_records where status in ('pending', 'reported')
    )
  );
end;
$$;

create or replace function private.grant_administrator(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  administrator_role uuid;
begin
  if session_user not in ('postgres', 'supabase_admin', 'service_role') then
    raise exception 'administrator_grant_requires_privileged_connection';
  end if;
  if not exists (select 1 from public.profiles where id = target_user) then
    raise exception 'profile_not_found';
  end if;

  select id into administrator_role from public.roles where code = 'administrator';
  perform set_config('private.allow_role_grant', 'on', true);
  if not exists (
    select 1 from public.user_roles
    where user_id = target_user and role_id = administrator_role and revoked_at is null
  ) then
    insert into public.user_roles (user_id, role_id)
    values (target_user, administrator_role);
  end if;
end;
$$;

revoke all on function private.grant_administrator(uuid) from public, anon, authenticated;

revoke all on function public.search_products(text, text, text, numeric, numeric, text, integer, integer) from public;
revoke all on function public.get_product_details(text) from public;
revoke all on function public.check_stock(uuid) from public;
revoke all on function public.get_current_price(uuid) from public;
revoke all on function public.compare_products(text, text) from public;
revoke all on function public.get_promotions() from public;
revoke all on function public.record_product_view(uuid) from public;
revoke all on function public.add_to_cart(uuid, numeric) from public;
revoke all on function public.update_cart_item(uuid, numeric) from public;
revoke all on function public.calculate_cart_total() from public;
revoke all on function public.place_order(text) from public;
revoke all on function public.cancel_order(uuid) from public;
revoke all on function public.fulfill_order(uuid) from public;
revoke all on function public.record_counter_sale(uuid, uuid, numeric, text) from public;
revoke all on function public.record_inventory_movement(uuid, numeric, text, text, numeric) from public;
revoke all on function public.request_availability(uuid, numeric, text) from public;
revoke all on function public.report_payment(uuid, text, text) from public;
revoke all on function public.review_payment(uuid, text) from public;
revoke all on function public.get_order_status(uuid) from public;
revoke all on function public.set_employee_role(uuid, boolean) from public;
revoke all on function public.commercial_summary() from public;

grant execute on function public.search_products(text, text, text, numeric, numeric, text, integer, integer) to anon, authenticated;
grant execute on function public.get_product_details(text) to anon, authenticated;
grant execute on function public.check_stock(uuid) to anon, authenticated;
grant execute on function public.get_current_price(uuid) to anon, authenticated;
grant execute on function public.compare_products(text, text) to anon, authenticated;
grant execute on function public.get_promotions() to anon, authenticated;
grant execute on function public.record_product_view(uuid) to anon, authenticated;
grant execute on function public.add_to_cart(uuid, numeric) to authenticated;
grant execute on function public.update_cart_item(uuid, numeric) to authenticated;
grant execute on function public.calculate_cart_total() to authenticated;
grant execute on function public.place_order(text) to authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
grant execute on function public.fulfill_order(uuid) to authenticated;
grant execute on function public.record_counter_sale(uuid, uuid, numeric, text) to authenticated;
grant execute on function public.record_inventory_movement(uuid, numeric, text, text, numeric) to authenticated;
grant execute on function public.request_availability(uuid, numeric, text) to authenticated;
grant execute on function public.report_payment(uuid, text, text) to authenticated;
grant execute on function public.review_payment(uuid, text) to authenticated;
grant execute on function public.get_order_status(uuid) to authenticated;
grant execute on function public.set_employee_role(uuid, boolean) to authenticated;
grant execute on function public.commercial_summary() to authenticated;

comment on function public.place_order(text) is
  'Confirma el carrito solo si cada variante tiene existencia contada suficiente. Descuenta el inventario una vez.';
comment on function public.fulfill_order(uuid) is
  'Registra la venta de un pedido ya reservado. No vuelve a descontar inventario ni marca el pago como verificado.';
