-- La reserva de cuota escribe en private y debe ejecutarse como propietario.
-- Realtime publica mensajes y conversaciones para el canal autenticado.

create or replace function public.reserve_ai_call()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent integer;
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'ai_quota_requires_server';
  end if;
  perform pg_advisory_xact_lock(640511);
  select count(*) into recent
  from private.ai_call_log
  where created_at > now() - interval '1 hour';
  if recent >= 40 then
    raise exception 'ai_quota';
  end if;
  insert into private.ai_call_log default values;
end;
$$;

revoke all on function public.reserve_ai_call() from public, anon, authenticated;
grant execute on function public.reserve_ai_call() to service_role;

alter table public.messages replica identity full;
alter table public.conversations replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'conversations'
  ) then
    alter publication supabase_realtime add table public.conversations;
  end if;
end;
$$;
