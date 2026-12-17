
-- Execute tudo no SQL Editor do Supabase.

create extension if not exists pgcrypto;

-- Tabela de respostas
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null
    check (type in ('phase1', 'phase2', 'essay')),
  answers jsonb,
  essay text,
  score integer,
  grade numeric(3,1),
  access_token uuid unique,
  status text not null default 'received',
  created_at timestamptz not null default now()
);

-- Lista de contas autorizadas como administradoras
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.submissions enable row level security;
alter table public.admin_users enable row level security;

-- Visitantes podem somente enviar respostas
drop policy if exists "public can submit" on public.submissions;

create policy "public can submit"
on public.submissions
for insert
to anon
with check (
  type in ('phase1', 'phase2', 'essay')
);

-- Administradores autorizados podem consultar respostas
drop policy if exists "admins can read" on public.submissions;

create policy "admins can read"
on public.submissions
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  )
);

-- Administradores autorizados podem corrigir redações
drop policy if exists "admins can grade" on public.submissions;

create policy "admins can grade"
on public.submissions
for update
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  )
);

-- Cada administrador pode consultar sua própria autorização
drop policy if exists "admins can see own record" on public.admin_users;

create policy "admins can see own record"
on public.admin_users
for select
to authenticated
using (user_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant insert on public.submissions to anon;
grant select, update on public.submissions to authenticated;
grant select on public.admin_users to authenticated;

-- Consulta do resultado da redação pelo token individual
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
