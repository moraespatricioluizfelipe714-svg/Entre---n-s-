-- Banco de dados do projeto Entre Nós ❤️
-- Execute este arquivo no SQL Editor do Supabase.
-- A leitura e a correção exigem usuário autenticado com app_metadata.role = 'admin'.

create extension if not exists pgcrypto;

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('phase1', 'phase2', 'essay')),
  answers jsonb,
  essay text,
  score integer,
  grade numeric(3,1),
  access_token uuid unique,
  status text not null default 'received',
  created_at timestamptz not null default now()
);

alter table public.submissions enable row level security;

-- Remove políticas antigas com os mesmos nomes, caso o script seja executado novamente.
drop policy if exists "public can submit" on public.submissions;
drop policy if exists "admin can read" on public.submissions;
drop policy if exists "admin can grade" on public.submissions;

-- Visitantes podem apenas criar envios compatíveis com cada etapa.
create policy "public can submit"
on public.submissions
for insert
to anon
with check (
  (
    type = 'phase1'
    and answers is not null
    and essay is null
    and score is null
    and grade is null
    and access_token is null
    and status = 'received'
  )
  or
  (
    type = 'phase2'
    and answers is not null
    and essay is null
    and score between 0 and 10
    and grade is null
    and access_token is null
    and status in ('passed', 'recovery')
  )
  or
  (
    type = 'essay'
    and answers is null
    and essay is not null
    and score is null
    and grade is null
    and access_token is not null
    and status = 'awaiting_review'
  )
);

-- Somente administradores podem consultar respostas.
create policy "admin can read"
on public.submissions
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Somente administradores podem corrigir redações.
create policy "admin can grade"
on public.submissions
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant insert on public.submissions to anon;
grant select, update on public.submissions to authenticated;

-- Participante consulta somente o status da própria redação por token aleatório.
create or replace function public.check_essay_status(p_token uuid)
returns json
language sql
security definer
set search_path = public
as $$
  select json_build_object(
    'status', status,
    'grade', grade
  )
  from public.submissions
  where access_token = p_token
    and type = 'essay'
  limit 1;
$$;

revoke all on function public.check_essay_status(uuid) from public;
grant execute on function public.check_essay_status(uuid) to anon;
