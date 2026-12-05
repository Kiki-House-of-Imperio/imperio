# Kiki House of Império — site oficial

Site em **React + Vite**, com banco de dados, **login** e **painel** para cadastrar notícias, acervo e perfis de membros — sem mexer em código.

- Visitantes: site público (início, A Casa, notícias, acervo, membros e portfólios).
- Liderança (admin): painel em `/admin` para tudo.
- Membros: cada um entra em `/entrar` e edita **só o próprio perfil e galeria**.
- Tudo grátis para começar: Supabase (banco + login + fotos) e Vercel (hospedagem).

Sem configurar nada, o site abre em **modo demonstração** com conteúdo de exemplo.

**Conteúdo:** [Desenvolvimento](#desenvolvimento) · [Validação](#validacao) · [Deploy (produção)](#deploy-produção) · [Usar o site](#usar-o-site) · [Referência](#referência)

---

## Desenvolvimento

O ambiente local sobe **tudo** no seu computador: o site (Docker) e um Supabase completo — banco, login e fotos, também em Docker, via Supabase CLI. Funciona offline e é igual ao de produção.

**Você precisa de:** Docker Desktop (ligado) e Node.js LTS (só para rodar os comandos `npm`/`npx`; o site em si roda no Docker).

### Primeira vez
```bash
npm run local:up       # sobe o Supabase local (1ª vez baixa as imagens;)
npm run local:setup    # cria o admin, um membro de teste, conteúdo de exemplo e o .env.local
docker compose up      # sobe o site
```
Pronto: site em **http://localhost:5173** (logins e ferramentas em [Testes](#testes)).

### Dia a dia
```bash
npm run local:up && docker compose up    # ligar
docker compose down && npm run local:down   # desligar
npm run local:migrate                    # aplica migrações novas de supabase/migrations/ sem apagar dados
npm run local:reset                      # apagar tudo e recriar o banco (depois rode local:setup de novo)
```
Edite os arquivos em `src/` (VS Code etc.): a página atualiza sozinha. Os dados do banco local ficam guardados entre uma execução e outra.

Se mudar o `package.json`: `docker compose down -v && docker compose up --build`.

### Sem Docker para o site
```bash
npm install && npm run dev
```

### Usar o banco da nuvem no ambiente local
1. Tenha o Supabase da nuvem pronto (passos 1 a 3 do [Deploy](#deploy-produção)).
2. No `.env.local`, troque as duas linhas pelas chaves do projeto da nuvem (veja `.env.example`).
3. `docker compose restart dev`.

Para voltar ao local, coloque de volta `VITE_SUPABASE_URL=http://127.0.0.1:54321` e a chave anon que o `npm run local:setup` imprime (ou apague o `.env.local` e rode `npm run local:setup`).

### Estrutura
```
src/pages/      páginas públicas
src/admin/      painel (Crud genérico + abas)
src/lib/        dados, login, efeitos, arte
Dockerfile, docker-compose.yml, nginx.conf   ambiente local e build de produção
supabase/       migrations/…_schema.sql (tabelas, permissões, fotos) e config.toml (banco local)
scripts/        local-setup.mjs (prepara o banco local)
public/         brasão e logo (crest.webp, logo.webp)
```

---

## Validação

Com o ambiente local no ar (`npm run local:setup` já executado):

- Site: **http://localhost:5173** · Login: **/entrar**
- Admin: `admin@imperio.local` / `imperio123`
- Membro de teste: `membro@imperio.local` / `imperio123` (só edita o próprio perfil)
- Login sem perfil: `novo@imperio.local` / `imperio123` (ao entrar, cria o próprio perfil)
- Studio (ver/editar o banco): **http://127.0.0.1:54323**
- Caixa de e-mails de teste (o “esqueci a senha” chega aqui): **http://127.0.0.1:54324**

### Só ver o visual (modo demonstração)
Sem banco nenhum: apague/não crie o `.env.local` e rode `docker compose up`. O site abre com conteúdo de exemplo, mas sem login nem painel.

### Testar a versão final (nginx)
```bash
docker compose --env-file .env.local --profile prod up --build     # http://localhost:8080
```

---

## Deploy (produção)

### 1) Criar o banco no Supabase
1. Crie uma conta em **supabase.com** → **New project** (guarde a senha do banco; região: South America).
2. No projeto, abra **SQL Editor → New query**, cole **todo** o arquivo `supabase/migrations/20260101000000_schema.sql` e toque em **Run**. Repita com cada um dos outros arquivos de `supabase/migrations/`, em ordem de nome.
   (Pode rodar de novo sem problema. Quando surgir um arquivo novo nessa pasta, rode só ele.)

### 2) Criar o seu acesso de administrador
1. **Authentication → Users → Add user → Create new user**: coloque seu e-mail, uma senha e marque **Auto Confirm User**.
2. Volte ao **SQL Editor** e rode, trocando pelo seu e-mail:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'SEU-EMAIL@exemplo.com';
   ```
3. **Obrigatório:** em **Authentication → Sign In / Providers**, **desative “Allow new users to sign up”**. Assim só entra quem você cadastrar — importante porque quem tem login pode criar e publicar o próprio perfil.

### 3) Pegar as chaves
**Project Settings → API**: copie a **Project URL** e a chave **anon / public**.
(Nunca use a chave `service_role` no site.)

### 4) Publicar na Vercel
1. Suba este projeto para um repositório seu no **GitHub**.
2. Em **vercel.com → Add New → Project**, importe o repositório (o Vercel detecta Vite sozinho).
3. Em **Environment Variables**, cadastre:
   - `VITE_SUPABASE_URL` = a Project URL
   - `VITE_SUPABASE_ANON_KEY` = a chave anon
4. **Deploy**. Pronto: o site está no ar.
5. No Supabase, **Authentication → URL Configuration**: em **Site URL** coloque o endereço do site (necessário para o “Esqueci minha senha” funcionar).
6. Domínio próprio: **Vercel → Settings → Domains**.

> Alternativa à Vercel: o alvo `prod` do `Dockerfile` (nginx) serve para publicar em qualquer servidor que rode containers.

---

## Usar o site

### Painel
Entre em **seu-site/entrar** (ou “Área da casa” no rodapé).
- **Notícias, Acervo**: criar, editar, excluir, enviar fotos e deixar como rascunho (desmarque “Publicado”).
- **Membros**: defina o **cargo** de cada um (os próprios membros criam e preenchem o perfil). A lista do site segue a hierarquia — Overall Mother, Overall Father, Mother, Father, Overseer, Godmother, Princess, Prince, Membro — e, no mesmo cargo, ordem alfabética.
- **Textos**: Instagram, frase da página inicial, manifesto e o texto de “A Casa”.

### Dar acesso a um membro
1. No Supabase, **Authentication → Users → Invite user** (ou Add user, com **Auto Confirm User**) com o e-mail do membro.
2. O membro entra em `/entrar`, escolhe o nome artístico e o perfil é criado como **rascunho**, com cargo “Membro”. Depois ele completa **Meu perfil** e **Minha galeria** e marca “Publicado” quando quiser aparecer no site.
3. Você ajusta o cargo no painel, em **Membros**. O membro não consegue alterar cargo nem endereço (slug), nem mexer em perfis alheios — isso é garantido pelo banco, não só pela tela.

O link do portfólio de cada membro é `seu-site/membros/nome-do-membro`.

---

## Referência

### Segurança (resumo)
- Visitantes só leem o que está **publicado**.
- Só admins escrevem em tudo; membros só no próprio perfil/galeria/pasta de fotos.
- Regras vivem no banco (RLS), então valem mesmo se alguém tentar burlar a tela.
- A chave `anon` é pública por natureza; a proteção está nas regras do banco.
- O e-mail de login de cada membro fica na tabela `member_owners`, que só admins leem (não aparece no site nem na API pública).
- O armazenamento de fotos só aceita JPG/PNG/WebP de até 5 MB.

### Limites do plano gratuito
Supabase: 500 MB de banco e 1 GB de fotos (o painel já reduz as fotos antes de enviar). Se o projeto ficar uns 7 dias sem uso, ele é pausado e basta reativar no painel.

### E-mail por membro com o domínio da casa (ex.: nome@suacasa.com.br)

Importante: **o login no painel não depende disso**. O membro pode entrar com qualquer e-mail (Gmail etc.); basta ser o mesmo cadastrado no campo “E-mail do membro”. E-mail com o domínio é um extra de identidade.

| Opção | Custo | Como funciona | Limite |
|---|---|---|---|
| **Encaminhamento (Cloudflare Email Routing)** | grátis | `nome@dominio` chega no Gmail pessoal do membro | só recebe; para responder usa-se “Enviar como” do Gmail; o DNS do domínio precisa estar na Cloudflare |
| **Caixa real grátis (Zoho Mail Free)** | grátis | cada pessoa tem caixa própria no domínio | até 5 usuários, 5 GB cada, só webmail/app (sem IMAP) |
| **Caixa real paga (Google Workspace, Microsoft 365, Zoho pago)** | por usuário/mês | caixa completa para todos | custo cresce com o número de membros |

Sugestão para uma house: **encaminhamento para todos os membros** + **caixa real só para a liderança** (até 5 no Zoho grátis).

Passos do encaminhamento: compre o domínio → coloque o DNS na Cloudflare → *Email → Email Routing* → crie um endereço por membro apontando para o e-mail pessoal dele → (opcional) no Gmail, *Configurações → Contas → Enviar e-mail como*.
