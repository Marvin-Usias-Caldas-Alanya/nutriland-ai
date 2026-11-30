-- Corrige la ambigüedad entre variables y columnas del resumen de importación.

create or replace function private.import_store_batch(p_items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  run_id uuid;
  item jsonb;
  processed integer := 0;
  inserted_count integer := 0;
  updated_count integer := 0;
  rejected_count integer := 0;
  skipped_count integer := 0;
  v_category_id uuid;
  v_brand_id uuid;
  v_product_id uuid;
  v_locked boolean;
  v_slug text;
  v_external_id text;
  v_is_new boolean;
begin
  if session_user not in ('postgres', 'supabase_admin', 'service_role') then
    raise exception 'import_requires_privileged_role';
  end if;

  insert into public.catalog_import_runs (mode, source_kind, status)
  values ('apply', 'public_store_api', 'running')
  returning id into run_id;

  for item in select value from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    processed := processed + 1;
    v_category_id := null;
    v_brand_id := null;
    v_product_id := null;
    v_locked := false;
    v_is_new := false;

    begin
      v_external_id := item->>'externalId';
      v_slug := item->>'slug';
      if v_external_id is null or v_slug is null or nullif(item->>'name', '') is null then
        raise exception 'invalid_item';
      end if;
      if coalesce((item->>'regularPricePen')::numeric, 0) <= 0 then
        raise exception 'invalid_price';
      end if;

      if nullif(item->>'categorySlug', '') is not null then
        insert into public.categories (name, slug, source_url, source_consulted_at, publication_status)
        values (
          coalesce(item->>'categoryName', item->>'categorySlug'),
          item->>'categorySlug',
          'https://nutrilandsport.pe/',
          now(),
          'published'
        )
        on conflict (slug) do nothing;
        select id into v_category_id from public.categories where slug = item->>'categorySlug';
      end if;

      if nullif(item->>'brandSlug', '') is not null then
        insert into public.brands (name, slug, source_url, source_consulted_at, publication_status)
        values (
          coalesce(item->>'brandName', item->>'brandSlug'),
          item->>'brandSlug',
          'https://nutrilandsport.pe/',
          now(),
          'published'
        )
        on conflict (slug) do nothing;
        select id into v_brand_id from public.brands where slug = item->>'brandSlug';
      end if;

      select product.id, product.manual_lock
      into v_product_id, v_locked
      from public.products as product
      where product.external_id = v_external_id or product.slug = v_slug
      order by case when product.external_id = v_external_id then 0 else 1 end
      limit 1;

      if coalesce(v_locked, false) then
        skipped_count := skipped_count + 1;
        insert into public.catalog_import_issues (run_id, external_id, severity, message)
        values (run_id, v_external_id, 'warning', 'Producto protegido por modificación manual.');
      else
        v_is_new := v_product_id is null;
        if v_is_new and exists (select 1 from public.products where slug = v_slug) then
          v_slug := v_slug || '-' || substr(v_external_id, 4, 12);
        end if;

        if v_is_new then
          insert into public.products (
            category_id, brand_id, name, slug, description, external_id, source_url,
            source_consulted_at, last_synced_at, publication_status
          )
          values (
            v_category_id,
            v_brand_id,
            item->>'name',
            v_slug,
            nullif(item->>'description', ''),
            v_external_id,
            item->>'sourceUrl',
            now(),
            now(),
            'published'
          )
          returning id into v_product_id;
        else
          update public.products
          set
            category_id = v_category_id,
            brand_id = v_brand_id,
            name = item->>'name',
            description = nullif(item->>'description', ''),
            external_id = v_external_id,
            source_url = item->>'sourceUrl',
            source_consulted_at = now(),
            last_synced_at = now(),
            publication_status = 'published'
          where id = v_product_id;
        end if;

        insert into public.product_variants (
          product_id, sku, presentation, regular_price_pen, promotional_price_pen,
          currency_code, availability_status, external_id, source_url, source_consulted_at
        )
        values (
          v_product_id,
          nullif(item->>'sku', ''),
          nullif(item->>'presentation', ''),
          (item->>'regularPricePen')::numeric,
          nullif(item->>'promotionalPricePen', '')::numeric,
          'PEN',
          'unknown',
          v_external_id,
          item->>'sourceUrl',
          now()
        )
        on conflict (external_id) where external_id is not null do update
        set
          presentation = excluded.presentation,
          regular_price_pen = excluded.regular_price_pen,
          promotional_price_pen = excluded.promotional_price_pen,
          source_url = excluded.source_url,
          source_consulted_at = excluded.source_consulted_at,
          sku = coalesce(public.product_variants.sku, excluded.sku)
        where public.product_variants.manual_lock = false;

        delete from public.product_images where product_id = v_product_id;
        insert into public.product_images (product_id, public_url, alt_text, sort_order, source_url)
        select
          v_product_id,
          image.value->>'url',
          nullif(image.value->>'alt', ''),
          image.ordinality::integer - 1,
          image.value->>'url'
        from jsonb_array_elements(coalesce(item->'images', '[]'::jsonb))
          with ordinality as image(value, ordinality)
        where image.value->>'url' like 'https://%';

        if v_is_new then
          inserted_count := inserted_count + 1;
        else
          updated_count := updated_count + 1;
        end if;
      end if;
    exception
      when others then
        rejected_count := rejected_count + 1;
        insert into public.catalog_import_issues (run_id, external_id, severity, message)
        values (run_id, item->>'externalId', 'error', left(sqlerrm, 500));
    end;
  end loop;

  update public.catalog_import_runs as import_run
  set
    status = 'succeeded',
    finished_at = now(),
    processed_count = import_store_batch.processed,
    inserted_count = import_store_batch.inserted_count,
    updated_count = import_store_batch.updated_count,
    rejected_count = import_store_batch.rejected_count,
    skipped_count = import_store_batch.skipped_count
  where import_run.id = import_store_batch.run_id;

  return jsonb_build_object(
    'runId', run_id,
    'processed', processed,
    'inserted', inserted_count,
    'updated', updated_count,
    'rejected', rejected_count,
    'skipped', skipped_count
  );
end;
$$;

revoke all on function private.import_store_batch(jsonb) from public, anon, authenticated;

comment on function private.import_store_batch(jsonb) is
  'Importa productos de la Store API pública. No escribe existencias ni usa la tienda oficial como destino.';
