-- Referencia pública consultada el 2026-11-30. No carga productos, precios ni existencias.

insert into public.company_settings (
  legal_name,
  trade_name,
  slogan,
  address_line,
  city,
  country_code,
  contact_email,
  contact_phone,
  currency_code,
  presentation_time_zone,
  source_url,
  source_consulted_at
)
values (
  'Nutriland Sport',
  'Nutriland Sport',
  'Impulsando tu mejor versión',
  'Jr. Ayacucho 322',
  'Huancayo',
  'PE',
  'ventas@nutrilandsport.pe',
  '+51983510180',
  'PEN',
  'America/Lima',
  'https://nutrilandsport.pe/',
  '2026-11-30T06:19:00Z'
);

insert into public.categories (name, slug, source_url, source_consulted_at, publication_status)
values
  ('Proteínas', 'proteinas', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Ganador de peso', 'ganador-de-peso', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Aminoácidos', 'aminoacidos', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Pre-entreno', 'pre-entreno', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Quemador de grasa', 'quemador-de-grasa', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Testosterona', 'testosterona', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Vitaminas y minerales', 'vitaminas-y-minerales', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Huesos y articulaciones', 'huesos-y-articulaciones', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Snacks', 'snacks', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Shakers', 'shakers', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published'),
  ('Accesorios', 'accesorios', 'https://nutrilandsport.pe/', '2026-11-30T06:19:00Z', 'published');

insert into public.brands (name, slug, source_url, source_consulted_at, publication_status)
values (
  'Gaspari Nutrition',
  'gaspari-nutrition',
  'https://nutrilandsport.pe/wp-json/wc/store/v1/products?per_page=5',
  '2026-11-30T06:19:00Z',
  'published'
);

insert into public.social_channels (code, display_name, external_publish_enabled)
values
  ('facebook', 'Facebook', false),
  ('instagram', 'Instagram', false),
  ('tiktok', 'TikTok', false);

insert into public.ai_assistants (code, display_name, purpose)
values
  ('commercial', 'Asistente comercial', 'Consultas de catálogo, precio, stock y pedidos del cliente autenticado'),
  ('marketing', 'Asistente de marketing', 'Borradores de contenido sujetos a aprobación humana'),
  ('seller_copilot', 'Copiloto del vendedor', 'Sugerencias privadas que no se envían solas al cliente'),
  ('administrative', 'Asistente administrativo', 'Consultas empresariales dentro del permiso del usuario');

insert into public.ai_assistant_tools (assistant_id, tool_name)
select assistant.id, tool_name
from public.ai_assistants as assistant
join (
  values
    ('commercial', 'search_products'),
    ('commercial', 'get_product_details'),
    ('commercial', 'check_stock'),
    ('commercial', 'get_current_price'),
    ('commercial', 'compare_products'),
    ('commercial', 'get_promotions'),
    ('commercial', 'calculate_cart_total'),
    ('commercial', 'add_to_cart'),
    ('commercial', 'get_order_status'),
    ('commercial', 'search_knowledge_base'),
    ('commercial', 'request_human_handoff'),
    ('commercial', 'summarize_conversation'),
    ('marketing', 'search_products'),
    ('marketing', 'get_promotions'),
    ('marketing', 'search_knowledge_base'),
    ('marketing', 'generate_social_content'),
    ('seller_copilot', 'search_products'),
    ('seller_copilot', 'get_product_details'),
    ('seller_copilot', 'check_stock'),
    ('seller_copilot', 'get_current_price'),
    ('seller_copilot', 'get_promotions'),
    ('seller_copilot', 'get_order_status'),
    ('seller_copilot', 'search_knowledge_base'),
    ('seller_copilot', 'summarize_conversation'),
    ('administrative', 'search_knowledge_base'),
    ('administrative', 'summarize_conversation')
) as tool_map(assistant_code, tool_name)
  on tool_map.assistant_code = assistant.code;

comment on table public.categories is
  'Menú público observado el 2026-11-30. No afirma que el surtido esté completo ni que haya stock.';
comment on table public.brands is
  'Solo Gaspari Nutrition apareció en la muestra de cinco productos. El resto de marcas sigue pendiente.';
