-- Controle de criação e edição de perfis.
--  * Só administradores criam perfis: o membro não cria mais o próprio (sai a função
--    create_my_profile). Sem política de INSERT para membros em `members`, o RLS já barra o resto.
--  * Nome artístico, cargo e slug só mudam por administradores; o membro com login edita o restante.

drop function if exists public.create_my_profile(text, text);

create or replace function public.protect_member_cols() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.name := old.name;
    new.role := old.role;
    new.slug := old.slug;
  end if;
  return new;
end $$;
