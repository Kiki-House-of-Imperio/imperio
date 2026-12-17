-- Permissões de tabela para os papéis da API do Supabase.
-- Projetos novos na nuvem não concedem isso automaticamente a tabelas criadas
-- por SQL, e sem elas a API responde "permission denied for table ...".
-- Quem pode ver/alterar cada linha continua decidido pelas políticas de RLS
-- do schema (todas as tabelas de public têm RLS ligado).

grant usage on schema public to anon, authenticated;

-- Visitantes: só leitura das tabelas públicas (o RLS filtra o que está publicado).
grant select on public.settings, public.members, public.news, public.events, public.media to anon;

-- Usuários logados: o RLS decide o que cada um pode fazer.
grant select, insert, update, delete on
  public.admins, public.settings, public.members, public.member_owners,
  public.news, public.events, public.media
to authenticated;
