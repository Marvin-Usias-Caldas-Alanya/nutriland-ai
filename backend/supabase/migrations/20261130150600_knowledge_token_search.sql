-- La búsqueda textual coincide con cualquier término significativo, no exige la frase completa.

create or replace function public.search_knowledge_text(p_query text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  term text := left(btrim(coalesce(p_query, '')), 200);
  tokens text[];
begin
  if char_length(term) < 2 then
    return '[]'::jsonb;
  end if;

  select coalesce(array_agg(distinct token), '{}')
  into tokens
  from (
    select regexp_replace(lower(raw), '[%_\\]', '', 'g') as token
    from unnest(regexp_split_to_array(term, '[^[:alnum:]áéíóúüñÁÉÍÓÚÜÑ]+')) as raw
  ) as candidate
  where char_length(token) >= 4;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'title', document.title,
      'sourceUrl', source.source_url,
      'content', chunk.content
    ) order by chunk.chunk_index)
    from public.knowledge_chunks as chunk
    join public.knowledge_documents as document on document.id = chunk.document_id
    left join public.knowledge_sources as source on source.id = document.source_id
    where document.publication_status = 'published'
      and (
        chunk.content ilike '%' || replace(replace(term, '%', ''), '_', '') || '%'
        or exists (
          select 1
          from unnest(tokens) as token
          where chunk.search_vector @@ plainto_tsquery('spanish', token)
            or chunk.content ilike '%' || token || '%'
        )
      )
    limit 5
  ), '[]'::jsonb);
end;
$$;
