-- Los indicadores del asistente administrativo no cuentan el producto de prueba FIXTURE.

create or replace function public.commercial_snapshot()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.has_permission('orders.read_all')
    and not private.has_permission('catalog.write') then
    raise exception 'summary_forbidden';
  end if;
  return jsonb_build_object(
    'publishedProducts', (select count(*) from public.products where publication_status = 'published'),
    'categories', (select count(*) from public.categories where publication_status = 'published'),
    'brands', (select count(*) from public.brands where publication_status = 'published'),
    'unknownVariants', (
      select count(*)
      from public.product_variants as variant
      join public.products as product on product.id = variant.product_id
      where product.name not ilike 'FIXTURE%'
        and not exists (
          select 1 from public.inventory_balances as balance
          where balance.variant_id = variant.id and balance.lot_id is null
        )
    ),
    'knownUnits', coalesce((
      select sum(balance.quantity_on_hand)
      from public.inventory_balances as balance
      join public.product_variants as variant on variant.id = balance.variant_id
      join public.products as product on product.id = variant.product_id
      where product.name not ilike 'FIXTURE%'
    ), 0),
    'salesCount', (
      select count(*)
      from public.sales as sale
      where not exists (
        select 1
        from public.sale_items as item
        join public.product_variants as variant on variant.id = item.variant_id
        join public.products as product on product.id = variant.product_id
        where item.sale_id = sale.id
          and product.name ilike 'FIXTURE%'
      )
    ),
    'fixtureSalesExcluded', (
      select count(*)
      from public.sales as sale
      where exists (
        select 1
        from public.sale_items as item
        join public.product_variants as variant on variant.id = item.variant_id
        join public.products as product on product.id = variant.product_id
        where item.sale_id = sale.id
          and product.name ilike 'FIXTURE%'
      )
    ),
    'verifiedPayments', (
      select count(*)
      from public.payment_records as payment
      where payment.status = 'verified'
        and not exists (
          select 1
          from public.order_items as item
          join public.product_variants as variant on variant.id = item.variant_id
          join public.products as product on product.id = variant.product_id
          where item.order_id = payment.order_id
            and product.name ilike 'FIXTURE%'
        )
        and not exists (
          select 1
          from public.sale_items as item
          join public.product_variants as variant on variant.id = item.variant_id
          join public.products as product on product.id = variant.product_id
          where item.sale_id = payment.sale_id
            and product.name ilike 'FIXTURE%'
        )
    ),
    'queuedHandoffs', (
      select count(*)
      from public.conversations as conversation
      join public.customers as customer on customer.id = conversation.customer_id
      join auth.users as account on account.id = customer.profile_id
      where conversation.status = 'QUEUED'
        and account.email not ilike '%@nutriland.invalid'
    )
  );
end;
$$;
