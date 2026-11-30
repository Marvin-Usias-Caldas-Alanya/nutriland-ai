-- Un producto FIXTURE en borrador puede entrar al carrito de una cuenta de prueba.
-- Sigue fuera del catálogo publicado.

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
      and (
        product.publication_status = 'published'
        or (product.manual_lock and product.name ilike 'FIXTURE%')
      )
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
