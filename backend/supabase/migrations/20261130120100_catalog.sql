-- Catálogo comercial. Los precios viven en la variante y no los modifica un cliente.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  source_url text,
  source_consulted_at timestamptz,
  publication_status text not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_present check (char_length(btrim(name)) > 0),
  constraint categories_status check (publication_status in ('draft', 'published', 'archived'))
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  source_url text,
  source_consulted_at timestamptz,
  publication_status text not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint brands_name_present check (char_length(btrim(name)) > 0),
  constraint brands_status check (publication_status in ('draft', 'published', 'archived'))
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id),
  brand_id uuid references public.brands (id),
  name text not null,
  slug text not null unique,
  description text,
  external_id text,
  source_url text,
  source_consulted_at timestamptz,
  last_synced_at timestamptz,
  manual_lock boolean not null default false,
  publication_status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_present check (char_length(btrim(name)) > 0),
  constraint products_status check (publication_status in ('draft', 'published', 'archived'))
);

create unique index products_external_id_unique
  on public.products (external_id)
  where external_id is not null;

create index products_category_idx on public.products (category_id);
create index products_brand_idx on public.products (brand_id);
create index products_name_idx on public.products (name);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text,
  presentation text,
  flavor text,
  net_weight_grams numeric(12, 3),
  serving_count integer,
  regular_price_pen numeric(12, 2),
  promotional_price_pen numeric(12, 2),
  currency_code text not null default 'PEN',
  availability_status text not null default 'unknown',
  external_id text,
  source_url text,
  source_consulted_at timestamptz,
  manual_lock boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_variants_currency check (currency_code = 'PEN'),
  constraint product_variants_weight check (net_weight_grams is null or net_weight_grams > 0),
  constraint product_variants_servings check (serving_count is null or serving_count > 0),
  constraint product_variants_regular_price check (regular_price_pen is null or regular_price_pen >= 0),
  constraint product_variants_promo_price check (
    promotional_price_pen is null or promotional_price_pen >= 0
  ),
  constraint product_variants_availability check (
    availability_status in ('unknown', 'in_stock', 'out_of_stock')
  )
);

create unique index product_variants_sku_unique
  on public.product_variants (sku)
  where sku is not null;

create index product_variants_product_idx on public.product_variants (product_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  public_url text not null,
  alt_text text,
  sort_order integer not null default 0,
  source_url text,
  created_at timestamptz not null default now(),
  constraint product_images_sort check (sort_order >= 0)
);

create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.nutritional_facts (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products (id) on delete cascade,
  serving_size text,
  energy_kcal numeric(10, 2),
  protein_g numeric(10, 2),
  carbohydrate_g numeric(10, 2),
  fat_g numeric(10, 2),
  notes text,
  source_url text,
  source_consulted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint nutritional_facts_non_negative check (
    (energy_kcal is null or energy_kcal >= 0)
    and (protein_g is null or protein_g >= 0)
    and (carbohydrate_g is null or carbohydrate_g >= 0)
    and (fat_g is null or fat_g >= 0)
  )
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique,
  description text,
  percentage_off numeric(5, 2),
  starts_at timestamptz,
  ends_at timestamptz,
  publication_status text not null default 'draft',
  source_url text,
  source_consulted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint promotions_percentage check (
    percentage_off is null or (percentage_off > 0 and percentage_off <= 100)
  ),
  constraint promotions_window check (ends_at is null or starts_at is null or ends_at >= starts_at),
  constraint promotions_status check (publication_status in ('draft', 'published', 'archived'))
);

create table public.promotion_targets (
  promotion_id uuid not null references public.promotions (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  primary key (promotion_id, product_id)
);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function private.set_updated_at();
create trigger brands_set_updated_at
  before update on public.brands
  for each row execute function private.set_updated_at();
create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();
create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function private.set_updated_at();
create trigger nutritional_facts_set_updated_at
  before update on public.nutritional_facts
  for each row execute function private.set_updated_at();
create trigger promotions_set_updated_at
  before update on public.promotions
  for each row execute function private.set_updated_at();

alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.nutritional_facts enable row level security;
alter table public.promotions enable row level security;
alter table public.promotion_targets enable row level security;

grant select on public.categories, public.brands, public.products, public.product_variants,
  public.product_images, public.nutritional_facts, public.promotions, public.promotion_targets
  to anon, authenticated;
grant insert, update, delete on public.categories, public.brands, public.products,
  public.product_variants, public.product_images, public.nutritional_facts, public.promotions,
  public.promotion_targets to authenticated;

create policy categories_select on public.categories
  for select to anon, authenticated
  using (publication_status = 'published' or private.has_permission('catalog.write'));
create policy categories_write on public.categories
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy brands_select on public.brands
  for select to anon, authenticated
  using (publication_status = 'published' or private.has_permission('catalog.write'));
create policy brands_write on public.brands
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy products_select on public.products
  for select to anon, authenticated
  using (publication_status = 'published' or private.has_permission('catalog.write'));
create policy products_write on public.products
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy product_variants_select on public.product_variants
  for select to anon, authenticated
  using (
    private.has_permission('catalog.write')
    or exists (
      select 1 from public.products as product
      where product.id = product_id and product.publication_status = 'published'
    )
  );
create policy product_variants_write on public.product_variants
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy product_images_select on public.product_images
  for select to anon, authenticated
  using (
    private.has_permission('catalog.write')
    or exists (
      select 1 from public.products as product
      where product.id = product_id and product.publication_status = 'published'
    )
  );
create policy product_images_write on public.product_images
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy nutritional_facts_select on public.nutritional_facts
  for select to anon, authenticated
  using (
    private.has_permission('catalog.write')
    or exists (
      select 1 from public.products as product
      where product.id = product_id and product.publication_status = 'published'
    )
  );
create policy nutritional_facts_write on public.nutritional_facts
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy promotions_select on public.promotions
  for select to anon, authenticated
  using (publication_status = 'published' or private.has_permission('catalog.write'));
create policy promotions_write on public.promotions
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

create policy promotion_targets_select on public.promotion_targets
  for select to anon, authenticated
  using (
    private.has_permission('catalog.write')
    or exists (
      select 1 from public.promotions as promotion
      where promotion.id = promotion_id and promotion.publication_status = 'published'
    )
  );
create policy promotion_targets_write on public.promotion_targets
  for all to authenticated
  using (private.has_permission('catalog.write'))
  with check (private.has_permission('catalog.write'));

comment on column public.product_variants.availability_status is
  'unknown significa que la existencia no fue verificada. No equivale a stock cero ni a stock disponible.';
