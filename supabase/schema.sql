-- Schema inicial para o Gestor do Casal no Supabase
-- Cole este SQL no SQL Editor do seu novo projeto Supabase e execute.

create table if not exists public.couple_workspaces (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  couple_name text not null default 'Gestor do Casal',
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- Ative RLS e crie politicas adequadas para seu uso.
-- Nota: para autenticacao por login de usuario, restrinja usando auth.uid().
alter table public.couple_workspaces enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.couple_workspaces to anon, authenticated;

-- Politica inicial para workspace compartilhado com a anon key do casal:
-- Recomendado trocar por auth.role() = 'authenticated' apos ativar Supabase Auth.
create policy "Permitir leitura e escrita do workspace do casal"
  on public.couple_workspaces
  for all
  using (true)
  with check (true);

-- Habilita atualizacao em tempo real entre celular e computador
alter publication supabase_realtime add table public.couple_workspaces;
