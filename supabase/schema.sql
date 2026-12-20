-- Ejecutar una sola vez en el SQL Editor de un proyecto dedicado.
-- La tabla privada jamás se publica a Realtime.
create table if not exists public.navidad_state (
  id text primary key check (id = 'navidad'),
  version bigint not null default 0,
  data jsonb not null
);
alter table public.navidad_state enable row level security;
revoke all on public.navidad_state from anon, authenticated;
grant select, insert, update on public.navidad_state to service_role;

-- Solo señal de cambio: no lleva registros, PIN, respuestas ni secretos.
create table if not exists public.navidad_updates (
  id text primary key check (id = 'navidad'),
  version bigint not null default 0
);
alter table public.navidad_updates enable row level security;
revoke all on public.navidad_updates from anon, authenticated;
grant select on public.navidad_updates to anon, authenticated;
grant select, insert, update on public.navidad_updates to service_role;
drop policy if exists navidad_public_signal on public.navidad_updates;
create policy navidad_public_signal on public.navidad_updates for select to anon, authenticated using (true);
insert into public.navidad_updates(id,version) values('navidad',0) on conflict do nothing;

create or replace function public.navidad_signal() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.navidad_updates(id,version) values(new.id,new.version)
    on conflict(id) do update set version=excluded.version;
  return new;
end;
$$;
revoke all on function public.navidad_signal() from public;
drop trigger if exists navidad_signal_trigger on public.navidad_state;
create trigger navidad_signal_trigger after insert or update on public.navidad_state for each row execute function public.navidad_signal();

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='navidad_updates') then
    alter publication supabase_realtime add table public.navidad_updates;
  end if;
end $$;
