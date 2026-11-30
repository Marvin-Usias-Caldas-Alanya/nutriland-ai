-- Operaciones comerciales de la fase 04.
-- Los precios, descuentos y descuentos de inventario se resuelven en el servidor.
-- Una existencia ausente permanece desconocida y no confirma un pedido.

alter table public.measurement_events
  drop constraint measurement_events_type;

alter table public.measurement_events
  add constraint measurement_events_type check (
    event_type in (
      'inquiry_received',
      'ai_response_generated',
      'handoff_requested',
      'seller_assigned',
      'first_human_response',
      'conversation_resolved',
      'content_generated',
      'content_reviewed',
      'content_approved',
      'order_recorded',
      'order_cancelled',
      'sale_recorded',
      'payment_verified',
      'product_viewed',
      'cart_updated',
      'inventory_movement',
      'promotion_applied',
      'integration_error',
      'tool_failed',
      'copilot_suggestion_created',
      'copilot_suggestion_decided'
    )
  );

alter table public.catalog_import_runs
  add column processed_count integer not null default 0,
  add column inserted_count integer not null default 0,
  add column updated_count integer not null default 0,
  add column rejected_count integer not null default 0,
  add column skipped_count integer not null default 0,
  add constraint catalog_import_runs_counts check (
    processed_count >= 0
    and inserted_count >= 0
    and updated_count >= 0
    and rejected_count >= 0
    and skipped_count >= 0
  );

create unique index product_variants_external_id_unique
  on public.product_variants (external_id)
  where external_id is not null;

create or replace function private.effective_unit_price(
  regular_price numeric,
  promotional_price numeric
)
returns numeric
language sql
immutable
as $$
  select case
    when promotional_price is not null
      and regular_price is not null
      and promotional_price < regular_price
      then promotional_price
    else regular_price
  end;
$$;

revoke all on function private.effective_unit_price(numeric, numeric) from public, anon, authenticated;

create or replace function private.require_commercial_write()
returns trigger
language plpgsql
as $$
begin
  if current_setting('private.commercial_write', true) is distinct from 'on' then
    raise exception 'commercial_write_required';
  end if;
  return new;
end;
$$;

revoke all on function private.require_commercial_write() from public, anon, authenticated;

create trigger orders_require_commercial_write
  before insert on public.orders
  for each row execute function private.require_commercial_write();
create trigger order_items_require_commercial_write
  before insert on public.order_items
  for each row execute function private.require_commercial_write();
create trigger sales_require_commercial_write
  before insert on public.sales
  for each row execute function private.require_commercial_write();
create trigger sale_items_require_commercial_write
  before insert on public.sale_items
  for each row execute function private.require_commercial_write();
create trigger payment_records_require_commercial_write
  before insert on public.payment_records
  for each row execute function private.require_commercial_write();

create or replace function private.require_order_transition_function()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status
    and current_setting('private.commercial_write', true) is distinct from 'on' then
    raise exception 'order_transition_requires_server_function';
  end if;
  return new;
end;
$$;

revoke all on function private.require_order_transition_function() from public, anon, authenticated;

create trigger orders_require_transition_function
  before update on public.orders
  for each row execute function private.require_order_transition_function();

create or replace function private.protect_payment_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('private.commercial_write', true) is distinct from 'on'
    and not private.has_permission('payments.verify') then
    raise exception 'payment_requires_server_function';
  end if;

  if private.has_permission('payments.verify') then
    return new;
  end if;

  if tg_op = 'INSERT' and new.status not in ('pending', 'reported') then
    raise exception 'payment_cannot_be_created_as_verified';
  end if;

  if tg_op = 'UPDATE'
    and new.status is distinct from old.status
    and not (old.status = 'pending' and new.status = 'reported') then
    raise exception 'payment_status_change_requires_verification_permission';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_payment_status() from public, anon, authenticated;

create or replace function private.restrict_administrator_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  role_code text;
  remaining integer;
begin
  select code into role_code
  from public.roles
  where id = new.role_id;

  if role_code = 'administrator'
    and current_setting('private.allow_role_grant', true) is distinct from 'on' then
    raise exception 'administrator_assignment_requires_provisioning';
  end if;

  if tg_op = 'UPDATE'
    and role_code = 'administrator'
    and old.revoked_at is null
    and new.revoked_at is not null then
    select count(*) into remaining
    from public.user_roles as assignment
    join public.roles as role on role.id = assignment.role_id
    where role.code = 'administrator'
      and assignment.revoked_at is null
      and assignment.id <> old.id;

    if remaining = 0 then
      raise exception 'last_administrator';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.restrict_administrator_assignment() from public, anon, authenticated;

create trigger user_roles_restrict_administrator
  before insert or update on public.user_roles
  for each row execute function private.restrict_administrator_assignment();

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

  update public.catalog_import_runs
  set
    status = 'succeeded',
    finished_at = now(),
    processed_count = processed,
    inserted_count = inserted_count,
    updated_count = updated_count,
    rejected_count = rejected_count,
    skipped_count = skipped_count
  where id = run_id;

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
