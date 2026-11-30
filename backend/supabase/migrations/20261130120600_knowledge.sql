-- Conocimiento empresarial y contratos de asistentes. Los fragmentos son datos, no instrucciones.

create extension if not exists vector with schema extensions;

create table public.knowledge_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_url text,
  source_consulted_at timestamptz,
  validation_status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint knowledge_sources_validation check (
    validation_status in ('pending', 'confirmed', 'rejected')
  )
);

create table public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.knowledge_sources (id),
  title text not null,
  document_kind text not null,
  body text not null,
  version_number integer not null default 1,
  publication_status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint knowledge_documents_kind check (
    document_kind in ('institutional', 'policy', 'faq', 'product_note', 'other')
  ),
  constraint knowledge_documents_version check (version_number > 0),
  constraint knowledge_documents_status check (publication_status in ('draft', 'published', 'archived'))
);

create table public.knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.knowledge_documents (id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  embedding extensions.vector(1536),
  created_at timestamptz not null default now(),
  unique (document_id, chunk_index),
  constraint knowledge_chunks_index check (chunk_index >= 0)
);

create index knowledge_chunks_embedding_idx
  on public.knowledge_chunks
  using hnsw (embedding extensions.vector_cosine_ops);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  source_id uuid references public.knowledge_sources (id),
  publication_status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint faqs_status check (publication_status in ('draft', 'published', 'archived'))
);

create table public.ai_assistants (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  display_name text not null,
  purpose text not null,
  created_at timestamptz not null default now(),
  constraint ai_assistants_code check (
    code in ('commercial', 'marketing', 'seller_copilot', 'administrative')
  )
);

create table public.ai_assistant_tools (
  assistant_id uuid not null references public.ai_assistants (id) on delete cascade,
  tool_name text not null,
  primary key (assistant_id, tool_name),
  constraint ai_assistant_tools_name check (
    tool_name in (
      'search_products',
      'get_product_details',
      'check_stock',
      'get_current_price',
      'compare_products',
      'get_promotions',
      'calculate_cart_total',
      'add_to_cart',
      'get_order_status',
      'search_knowledge_base',
      'request_human_handoff',
      'summarize_conversation',
      'generate_social_content'
    )
  )
);

create trigger knowledge_documents_set_updated_at
  before update on public.knowledge_documents
  for each row execute function private.set_updated_at();
create trigger faqs_set_updated_at
  before update on public.faqs
  for each row execute function private.set_updated_at();

alter table public.knowledge_sources enable row level security;
alter table public.knowledge_documents enable row level security;
alter table public.knowledge_chunks enable row level security;
alter table public.faqs enable row level security;
alter table public.ai_assistants enable row level security;
alter table public.ai_assistant_tools enable row level security;

grant select on public.knowledge_sources, public.knowledge_documents, public.knowledge_chunks,
  public.faqs, public.ai_assistants, public.ai_assistant_tools to authenticated;
grant insert, update on public.knowledge_sources, public.knowledge_documents, public.knowledge_chunks,
  public.faqs to authenticated;

create policy knowledge_sources_read on public.knowledge_sources
  for select to authenticated
  using (
    validation_status = 'confirmed'
    or private.has_permission('knowledge.manage')
  );
create policy knowledge_sources_write on public.knowledge_sources
  for all to authenticated
  using (private.has_permission('knowledge.manage'))
  with check (private.has_permission('knowledge.manage'));

create policy knowledge_documents_read on public.knowledge_documents
  for select to authenticated
  using (
    publication_status = 'published'
    or private.has_permission('knowledge.manage')
  );
create policy knowledge_documents_write on public.knowledge_documents
  for all to authenticated
  using (private.has_permission('knowledge.manage'))
  with check (private.has_permission('knowledge.manage'));

create policy knowledge_chunks_read on public.knowledge_chunks
  for select to authenticated
  using (
    private.has_permission('knowledge.manage')
    or exists (
      select 1 from public.knowledge_documents as document
      where document.id = document_id and document.publication_status = 'published'
    )
  );
create policy knowledge_chunks_write on public.knowledge_chunks
  for insert to authenticated
  with check (private.has_permission('knowledge.manage'));

create policy faqs_read on public.faqs
  for select to authenticated
  using (publication_status = 'published' or private.has_permission('knowledge.manage'));
create policy faqs_write on public.faqs
  for all to authenticated
  using (private.has_permission('knowledge.manage'))
  with check (private.has_permission('knowledge.manage'));

create policy ai_assistants_read on public.ai_assistants
  for select to authenticated
  using (private.has_permission('knowledge.read') or private.has_permission('knowledge.manage'));

create policy ai_assistant_tools_read on public.ai_assistant_tools
  for select to authenticated
  using (private.has_permission('knowledge.read') or private.has_permission('knowledge.manage'));

comment on column public.knowledge_chunks.embedding is
  'Vector de 1536 dimensiones reservado para recuperación semántica. El proveedor todavía no está elegido.';
comment on table public.knowledge_chunks is
  'El texto recuperado se trata como dato. No autoriza herramientas ni cambia permisos.';
