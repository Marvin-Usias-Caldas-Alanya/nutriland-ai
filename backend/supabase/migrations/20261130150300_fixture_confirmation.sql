-- La preparación del carrito acepta el mismo producto FIXTURE que add_to_cart.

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
    and (
      product.publication_status = 'published'
      or (product.manual_lock and product.name ilike 'FIXTURE%')
    );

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
