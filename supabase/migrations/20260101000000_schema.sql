-- =====================================================================
--  KIKI HOUSE OF IMPÉRIO — esquema do banco (Supabase / Postgres)
--  Cole tudo no Supabase: SQL Editor → New query → Run.
--  Pode rodar de novo sem medo (é idempotente).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Administradores ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Configurações do site (linha única) ----------
create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);

-- ---------- Membros ----------
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  role text not null default 'Membro',
  tagline text,
  bio text,
  categories text[] not null default '{}',
  instagram text,
  photo_url text,
  crops jsonb not null default '{}'::jsonb, -- enquadramento da foto (card: cartão e página do membro)
  achievements jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
-- (sem coluna de ordem: o site ordena por cargo e, no mesmo cargo, por nome)

-- e-mail de login de cada membro: fica fora de `members` (que é pública) e só admins leem
create table if not exists public.member_owners (
  member_id uuid primary key references public.members(id) on delete cascade,
  email text not null
);
alter table public.member_owners enable row level security;
drop policy if exists "admin all" on public.member_owners;
create policy "admin all" on public.member_owners for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.owns_member(mid text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.member_owners o
    where o.member_id::text = mid
      and lower(o.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- perfil do usuário logado (nulo se ele não for membro)
create or replace function public.my_member_id() returns uuid
language sql stable security definer set search_path = public as $$
  select o.member_id from public.member_owners o
  join public.members m on m.id = o.member_id
  where lower(o.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  order by m.created_at
  limit 1;
$$;

-- membro comum não pode mudar cargo nem slug (publicar/despublicar o próprio perfil ele pode)
create or replace function public.protect_member_cols() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.slug := old.slug;
  end if;
  return new;
end $$;
drop trigger if exists trg_protect_member_cols on public.members;
create trigger trg_protect_member_cols before update on public.members
  for each row execute function public.protect_member_cols();

-- quem tem login e ainda não tem perfil cria o seu (começa como rascunho, cargo "Membro")
create or replace function public.create_my_profile(p_name text, p_slug text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_name  text := left(btrim(coalesce(p_name, '')), 120);
  v_base  text := coalesce(p_slug, '');
  v_slug  text;
  v_id    uuid;
  n       int := 1;
begin
  if auth.uid() is null or v_email = '' then raise exception 'Faça login primeiro.'; end if;
  if v_name = '' then raise exception 'Informe o nome artístico.'; end if;
  if public.my_member_id() is not null then raise exception 'Você já tem um perfil.'; end if;
  if v_base !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then v_base := 'membro'; end if;
  v_slug := v_base;
  while exists (select 1 from public.members where slug = v_slug) loop
    n := n + 1;
    v_slug := v_base || '-' || n;
  end loop;
  insert into public.members (slug, name, published) values (v_slug, v_name, false) returning id into v_id;
  insert into public.member_owners (member_id, email) values (v_id, v_email);
  return v_id;
end $$;
revoke all on function public.create_my_profile(text, text) from public, anon;
grant execute on function public.create_my_profile(text, text) to authenticated;

-- ---------- Notícias ----------
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tag text not null default 'Casa',
  excerpt text,
  body text,
  cover_url text,
  crops jsonb not null default '{}'::jsonb, -- enquadramento da capa (cover)
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------- Agenda ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'Ball',
  starts_at timestamptz not null,
  venue text,
  price text,
  description text,
  categories text[] not null default '{}',
  cover_url text,
  crops jsonb not null default '{}'::jsonb, -- enquadramento da capa (cover)
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Acervo / galerias (member_id nulo = acervo da casa) ----------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Balls',
  year int,
  caption text,
  url text,
  member_id uuid references public.members(id) on delete cascade,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists media_member_idx on public.media(member_id);

-- ---------- RLS ----------
alter table public.settings enable row level security;
alter table public.members  enable row level security;
alter table public.news     enable row level security;
alter table public.events   enable row level security;
alter table public.media    enable row level security;

do $$
declare t text;
begin
  -- leitura pública do que está publicado + admin faz tudo
  foreach t in array array['members','news','events','media'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (published = true)', t);
    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format('create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "settings read" on public.settings;
create policy "settings read" on public.settings for select using (true);
drop policy if exists "settings admin" on public.settings;
create policy "settings admin" on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- membro enxerga e edita o próprio perfil
drop policy if exists "member own select" on public.members;
create policy "member own select" on public.members for select to authenticated
  using (public.owns_member(id::text));
drop policy if exists "member own update" on public.members;
create policy "member own update" on public.members for update to authenticated
  using (public.owns_member(id::text)) with check (public.owns_member(id::text));

-- membro gerencia a própria galeria
drop policy if exists "member media all" on public.media;
create policy "member media all" on public.media for all to authenticated
  using (member_id is not null and public.owns_member(member_id::text))
  with check (member_id is not null and public.owns_member(member_id::text));

-- admins só se leem a si mesmos (para o painel saber se você é admin)
drop policy if exists "admin self" on public.admins;
create policy "admin self" on public.admins for select to authenticated using (user_id = auth.uid());

-- ---------- Storage (fotos): só imagens, até 5 MB ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5 * 1024 * 1024, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');

-- extensão conferida só no WITH CHECK (gravações), para arquivos antigos ainda poderem ser apagados
drop policy if exists "media admin write" on storage.objects;
create policy "media admin write" on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin()
              and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp'));

drop policy if exists "media member write" on storage.objects;
create policy "media member write" on storage.objects for all to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = 'members'
         and public.owns_member((storage.foldername(name))[2]))
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = 'members'
              and public.owns_member((storage.foldername(name))[2])
              and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp'));

-- =====================================================================
--  DEPOIS de criar sua conta (Authentication → Users → Add user),
--  rode UMA vez, trocando pelo seu e-mail, para virar administrador:
--
--  insert into public.admins (user_id)
--  select id from auth.users where email = 'SEU-EMAIL@exemplo.com';
-- =====================================================================
