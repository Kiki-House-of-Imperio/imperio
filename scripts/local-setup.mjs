// Prepara o Supabase LOCAL: cria o admin e um membro de teste, coloca conteúdo de exemplo
// e escreve o .env.local. Rode depois de `npm run local:up`.  Uso: npm run local:setup
import { execSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'

const ADMIN = { email: 'admin@imperio.local', password: 'imperio123' }
const MEMBRO = { email: 'membro@imperio.local', password: 'imperio123' }
const NOVO = { email: 'novo@imperio.local', password: 'imperio123' } // login sem perfil: testa o aviso "Perfil ainda não liberado"

function status() {
  let out
  try { out = execSync('npx --yes supabase@3 status -o env', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) }
  catch (e) { throw new Error('Não consegui ler o status do Supabase local. Ele está rodando? Rode antes: npm run local:up\n' + (e.stderr || e.message)) }
  const env = {}
  for (const l of out.split('\n')) { const m = l.match(/^([A-Z_]+)="?(.*?)"?$/); if (m) env[m[1]] = m[2] }
  const url = env.API_URL || 'http://127.0.0.1:54321'
  const anon = env.ANON_KEY || env.PUBLISHABLE_KEY
  const service = env.SERVICE_ROLE_KEY || env.SECRET_KEY
  if (!anon || !service) throw new Error('Chaves não encontradas na saída do supabase status:\n' + out)
  return { url, anon, service }
}

const { url, anon, service } = status()
const H = { apikey: service, 'Content-Type': 'application/json' }
if (service.startsWith('eyJ')) H.Authorization = 'Bearer ' + service

async function api(path, opts = {}) {
  const r = await fetch(url + path, { ...opts, headers: { ...H, ...(opts.headers || {}) } })
  const text = await r.text()
  let body; try { body = text ? JSON.parse(text) : null } catch { body = text }
  return { ok: r.ok, status: r.status, body }
}

async function ensureUser({ email, password }) {
  const c = await api('/auth/v1/admin/users', { method: 'POST', body: JSON.stringify({ email, password, email_confirm: true }) })
  if (c.ok) return c.body.id
  const list = await api('/auth/v1/admin/users?per_page=200')
  const u = list.body?.users?.find((x) => x.email === email)
  if (!u) throw new Error(`Falha ao criar ${email}: ${JSON.stringify(c.body)}`)
  return u.id
}

const adminId = await ensureUser(ADMIN)
await ensureUser(MEMBRO)
await ensureUser(NOVO)
await api('/rest/v1/admins?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify({ user_id: adminId }) })

const has = await api('/rest/v1/members?select=id&limit=1')
if (has.ok && has.body.length === 0) {
  const day = 864e5, d = (n) => new Date(Date.now() + n * day).toISOString()
  const ins = (t, rows) => api('/rest/v1/' + t, { method: 'POST', body: JSON.stringify(rows) })
  // Textos em lorem ipsum; cargos e categorias seguem os valores reais das listas do painel.
  const p1 = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
  const p2 = 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
  const mem = await api('/rest/v1/members', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify([
    { slug: 'lorem-ipsum', name: 'Lorem Ipsum', role: 'Mother', tagline: 'Lorem ipsum dolor sit amet.', bio: `${p1}\n\n${p2}`, categories: ['Face', 'Runway'] },
    { slug: 'dolor-sit', name: 'Dolor Sit', role: 'Father', tagline: 'Consectetur adipiscing elit.', bio: p1, categories: ['Vogue Femme'] },
    { slug: 'amet-consectetur', name: 'Amet Consectetur', role: 'Membro', tagline: 'Sed do eiusmod tempor.', bio: p2, categories: ['Performance'] },
  ]) })
  const first = mem.ok && mem.body.find((m) => m.slug === 'lorem-ipsum')
  const r = await Promise.all([
    first ? ins('member_owners', [{ member_id: first.id, email: MEMBRO.email }]) : Promise.resolve(mem),
    ins('news', [
      { title: 'Lorem ipsum dolor sit amet, consectetur adipiscing', tag: 'Lorem', excerpt: 'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.', body: `${p1}\n\n${p2}`, published_at: d(-5) },
      { title: 'Ut enim ad minim veniam, quis nostrud exercitation', tag: 'Ipsum', excerpt: 'Duis aute irure dolor in reprehenderit in voluptate velit esse.', body: p2, published_at: d(-15) },
    ]),
    ins('media', [
      { title: 'Lorem Ipsum', category: 'Balls', year: 2026, caption: 'Lorem ipsum dolor sit amet.' },
      { title: 'Dolor Sit', category: 'Bastidores', year: 2026, caption: 'Consectetur adipiscing elit.' },
      { title: 'Amet Consectetur', category: 'Troféus', year: 2025, caption: 'Sed do eiusmod tempor.' },
    ]),
  ])
  if (r.some((x) => !x.ok)) console.warn('Aviso: algum conteúdo de exemplo não foi criado:', r.filter((x) => !x.ok).map((x) => x.body))
}

if (!existsSync('.env.local')) {
  writeFileSync('.env.local', `# Supabase LOCAL (gerado por npm run local:setup)\nVITE_SUPABASE_URL=${url}\nVITE_SUPABASE_ANON_KEY=${anon}\n`)
  console.log('✔ .env.local criado (aponta para o Supabase local).')
} else {
  console.log('ℹ .env.local já existe e não foi alterado. Para usar o banco local, ele deve conter:\n  VITE_SUPABASE_URL=' + url + '\n  VITE_SUPABASE_ANON_KEY=' + anon)
}
console.log(`
✔ Pronto!
  Site:     http://localhost:5173   (docker compose up)
  Login:    http://localhost:5173/entrar
  Admin:    ${ADMIN.email} / ${ADMIN.password}
  Membro:   ${MEMBRO.email} / ${MEMBRO.password}
  Novo:     ${NOVO.email} / ${NOVO.password}  (sem perfil: vê o aviso de perfil não liberado)
  Studio:   http://127.0.0.1:54323  (ver/editar o banco)
  E-mails:  http://127.0.0.1:54324  (caixa de teste: "esqueci a senha" chega aqui)`)
