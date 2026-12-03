-- Lectura pública del catálogo sin devolver EXECUTE de private.has_permission a anon.
-- La migración 20261130160000 revocó ese permiso. Las políticas de SELECT seguían
-- invocando la función, y PostgreSQL responde 42501 aunque la fila esté publicada.
-- Cada política nueva de anon solo admite filas publicadas o el producto publicado
-- del que dependen. El personal autenticado conserva la vía catalog.write.

drop policy if exists categories_select on public.categories;
create policy categories_select_published on public.categories
  for select to anon, authenticated
  using (publication_status = 'published');
create policy categories_select_staff on public.categories
  for select to authenticated
  using (private.has_permission('catalog.write'));

drop policy if exists brands_select on public.brands;
create policy brands_select_published on public.brands
  for select to anon, authenticated
  using (publication_status = 'published');
create policy brands_select_staff on public.brands
  for select to authenticated
  using (private.has_permission('catalog.write'));

drop policy if exists products_select on public.products;
create policy products_select_published on public.products
  for select to anon, authenticated
  using (publication_status = 'published');
create policy products_select_staff on public.products
  for select to authenticated
  using (private.has_permission('catalog.write'));

drop policy if exists product_variants_select on public.product_variants;
create policy product_variants_select_published on public.product_variants
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products as product
      where product.id = product_id and product.publication_status = 'published'
    )
  );
create policy product_variants_select_staff on public.product_variants
  for select to authenticated
  using (private.has_permission('catalog.write'));

drop policy if exists product_images_select on public.product_images;
create policy product_images_select_published on public.product_images
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products as product
      where product.id = product_id and product.publication_status = 'published'
    )
  );
create policy product_images_select_staff on public.product_images
  for select to authenticated
  using (private.has_permission('catalog.write'));

drop policy if exists nutritional_facts_select on public.nutritional_facts;
create policy nutritional_facts_select_published on public.nutritional_facts
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products as product
      where product.id = product_id and product.publication_status = 'published'
    )
  );
create policy nutritional_facts_select_staff on public.nutritional_facts
  for select to authenticated
  using (private.has_permission('catalog.write'));

drop policy if exists promotions_select on public.promotions;
create policy promotions_select_published on public.promotions
  for select to anon, authenticated
  using (publication_status = 'published');
create policy promotions_select_staff on public.promotions
  for select to authenticated
  using (private.has_permission('catalog.write'));

drop policy if exists promotion_targets_select on public.promotion_targets;
create policy promotion_targets_select_published on public.promotion_targets
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.promotions as promotion
      where promotion.id = promotion_id and promotion.publication_status = 'published'
    )
  );
create policy promotion_targets_select_staff on public.promotion_targets
  for select to authenticated
  using (private.has_permission('catalog.write'));
