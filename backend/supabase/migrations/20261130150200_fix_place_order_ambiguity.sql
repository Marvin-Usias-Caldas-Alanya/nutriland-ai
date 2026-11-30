-- La variable product_id chocaba con la columna del mismo nombre. El pedido de prueba lo reveló.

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
  v_product_id uuid;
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
    into unit_price, promo_price, v_product_id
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
      where target.product_id = v_product_id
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
