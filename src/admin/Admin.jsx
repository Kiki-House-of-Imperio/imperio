import { useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../lib/auth'
import { saveRow, saveSettings, setMemberOwner, useRows, useSettings } from '../lib/data'
import { configured } from '../lib/supabase'
import { fmt, slugify } from '../lib/format'
import { byRole, MEMBER, ROLES } from '../lib/roles'
import Crud from './Crud'

// Valores gravados no banco (não traduzir: são dados, não textos de interface)
const CATS = ['Balls', 'Ensaios', 'Bastidores', 'Troféus', 'Zines']
const year = new Date().getFullYear()

const pub = (t) => ({ name: 'published', label: t('admin.fields.published'), type: 'bool' })

const NewsAdmin = () => {
  const { t } = useTranslation()
  return (
    <Crud table="news" title={t('admin.news.title')} newLabel={t('admin.news.new')} order="published_at"
      listTitle={(r) => r.title} listSub={(r) => `${r.tag} · ${fmt(r.published_at)}`} thumb={(r) => r.cover_url}
      defaults={{ tag: 'Casa', published: true, published_at: new Date().toISOString() }}
      fields={[
        { name: 'title', label: t('admin.fields.title'), type: 'text', required: true },
        { name: 'tag', label: t('admin.news.tag'), type: 'text', required: true },
        { name: 'excerpt', label: t('admin.news.excerpt'), type: 'textarea' },
        { name: 'body', label: t('admin.news.body'), type: 'textarea', help: t('admin.help.paragraphs') },
        { name: 'cover_url', label: t('admin.news.cover'), type: 'image', crops: [{ key: 'cover', aspect: 16 / 9, short: t('admin.news.coverCropShort'), label: t('admin.news.coverCropLabel') }] },
        { name: 'published_at', label: t('admin.news.publishedAt'), type: 'datetime' },
        pub(t),
      ]} />
  )
}

// Filtro por dono na URL (?dono=casa ou ?dono=<id do membro>), para a aba Membros poder abrir a galeria de alguém.
const HOUSE = 'casa'
function MediaAdmin() {
  const { t } = useTranslation()
  const { rows: members } = useRows('members', { order: 'name', asc: true })
  const [params, setParams] = useSearchParams()
  const owner = params.get('dono') || ''
  const setOwner = (v) => setParams(v ? { dono: v } : {}, { replace: true })
  const portfolioOf = (name) => t('admin.media.portfolioOf', { name })
  const filterRows = !owner ? undefined : owner === HOUSE ? (r) => !r.member_id : (r) => r.member_id === owner
  // foto nova já nasce no portfólio filtrado
  const defaults = owner && owner !== HOUSE
    ? { member_id: owner, category: 'Portfólio', year, published: true }
    : { category: 'Balls', year, published: true }
  const toolbar = (
    <div className="fld adm-filter">
      <select id="f-owner-filter" value={owner} onChange={(e) => setOwner(e.target.value)}>
        <option value="">{t('admin.media.filterAll')}</option>
        <option value={HOUSE}>{t('admin.media.houseArchive')}</option>
        {(members || []).map((m) => <option key={m.id} value={m.id}>{portfolioOf(m.name)}</option>)}
      </select>
      <label htmlFor="f-owner-filter">{t('admin.media.filter')}</label>
    </div>
  )
  return (
    <Crud table="media" title={t('admin.media.title')} newLabel={t('admin.media.new')}
      listTitle={(r) => r.title} listSub={(r) => `${r.member_id ? portfolioOf(members?.find((m) => m.id === r.member_id)?.name || t('admin.media.memberFallback')) : r.category}${r.year ? ' · ' + r.year : ''}`} thumb={(r) => r.url}
      filterRows={filterRows} toolbar={toolbar} defaults={defaults}
      // a pasta do envio segue o dono escolhido; por isso "Pertence a" vem antes da foto
      folder={(ui) => (ui.member_id ? `members/${ui.member_id}` : 'house')}
      fields={[
        { name: 'member_id', label: t('admin.media.owner'), type: 'select', help: t('admin.media.ownerHelp'), options: [['', t('admin.media.houseArchive')], ...(members || []).map((m) => [m.id, portfolioOf(m.name)])] },
        { name: 'url', label: t('admin.fields.photo'), type: 'image' },
        { name: 'title', label: t('admin.fields.title'), type: 'text', required: true },
        { name: 'category', label: t('admin.fields.category'), type: 'select', options: [...CATS, 'Portfólio'] },
        { name: 'year', label: t('admin.fields.year'), type: 'number' },
        { name: 'caption', label: t('admin.fields.caption'), type: 'textarea' },
        pub(t),
      ]} />
  )
}

const memberFields = (t) => [
  { name: 'name', label: t('admin.members.name'), type: 'text', required: true, adminEdit: true, lockedHelp: t('admin.members.lockedHelp') },
  { name: 'photo_url', label: t('admin.members.photo'), type: 'image', crops: [
    { key: 'card', aspect: 3 / 4, short: t('admin.members.photoCropShort'), label: t('admin.members.photoCropLabel') },
  ] },
  { name: 'tagline', label: t('admin.members.tagline'), type: 'text' },
  { name: 'bio', label: t('admin.members.bio'), type: 'textarea' },
  { name: 'categories', label: t('admin.members.categories'), type: 'tags', help: t('admin.members.categoriesHelp') },
  { name: 'instagram', label: t('admin.members.instagram'), type: 'text' },
  { name: 'achievements', label: t('admin.members.achievements'), type: 'lines', help: t('admin.members.achievementsHelp') },
  { name: 'slug', label: t('admin.members.slug'), type: 'text', adminOnly: true },
  { name: 'role', label: t('admin.members.role'), type: 'select', options: ROLES, adminEdit: true, lockedHelp: t('admin.members.lockedHelp') },
  { name: 'owner_email', label: t('admin.members.ownerEmail'), type: 'email', adminOnly: true, help: t('admin.members.ownerEmailHelp') },
  pub(t),
]
const MembersAdmin = ({ own }) => {
  const { t } = useTranslation()
  const { isAdmin, member } = useAuth()
  // owner_email não é coluna de `members` (que é pública): vem de member_owners, que só admins leem
  const { rows: owners, reload: reloadOwners } = useRows('member_owners', { order: 'member_id', asc: true, skip: !isAdmin })
  const emailOf = Object.fromEntries((owners || []).map((o) => [o.member_id, o.email]))
  const save = async ({ owner_email, ...row }) => {
    const id = await saveRow('members', row)
    if (isAdmin) { await setMemberOwner(id, owner_email); reloadOwners() }
  }
  return (
    <Crud table="members" title={own ? t('admin.members.titleOwn') : t('admin.members.title')} newLabel={t('admin.members.new')} order="name" asc sortRows={byRole} isAdmin={isAdmin}
      eq={own ? { id: member.id } : undefined} canCreate={!own} canDelete={!own}
      folder={own ? `members/${member.id}` : 'house'}
      listTitle={(r) => r.name} listSub={(r) => `${r.role}${r.owner_email ? ' · ' + r.owner_email : ''}`} thumb={(r) => r.photo_url}
      defaults={{ role: MEMBER, published: true }} fields={memberFields(t)}
      mapRows={isAdmin ? (r) => ({ ...r, owner_email: emailOf[r.id] || '' }) : undefined} onSave={save}
      beforeSave={(o) => (isAdmin && !o.slug ? { ...o, slug: slugify(o.name) } : o)}
      formExtra={!own && isAdmin ? (d) => d.id && <Link className="linkbtn" to={`/admin/acervo?dono=${d.id}`}>{t('admin.members.viewGallery')}</Link> : undefined} />
  )
}

const MyGallery = () => {
  const { t } = useTranslation()
  const { member } = useAuth()
  return (
    <Crud table="media" title={t('admin.gallery.title')} newLabel={t('admin.gallery.new')} eq={{ member_id: member.id }} folder={`members/${member.id}`}
      listTitle={(r) => r.title} listSub={(r) => (r.year ? String(r.year) : '')} thumb={(r) => r.url}
      defaults={{ member_id: member.id, category: 'Portfólio', year, published: true }}
      fields={[
        { name: 'url', label: t('admin.fields.photo'), type: 'image' },
        { name: 'title', label: t('admin.fields.title'), type: 'text', required: true },
        { name: 'year', label: t('admin.fields.year'), type: 'number' },
        { name: 'caption', label: t('admin.fields.caption'), type: 'textarea' },
        pub(t),
      ]} />
  )
}

// Login sem perfil: só administradores criam perfis, então o membro aguarda o vínculo do e-mail.
function NoProfile() {
  const { t } = useTranslation()
  const { user, signOut } = useAuth()
  return (
    <section className="sec" style={{ paddingTop: 160 }}>
      <div className="frame pil adm-form">
        <h3>{t('admin.noProfile.title')}</h3>
        <p>{t('admin.noProfile.text', { email: user.email })}</p>
        <div className="row"><button type="button" className="btn" onClick={signOut}>{t('common.signOut')}</button></div>
      </div>
    </section>
  )
}

function SettingsAdmin() {
  const { t } = useTranslation()
  const s = useSettings()
  const [v, setV] = useState(null)
  const [msg, setMsg] = useState('')
  const cur = v || s
  const set = (k) => (e) => setV({ ...cur, [k]: e.target.value })
  return (
    <form className="adm-form" onSubmit={async (e) => { e.preventDefault(); try { await saveSettings(cur); setMsg(t('admin.settings.saved')) } catch (x) { setMsg(x.message) } }}>
      <div className="adm-head"><h2>{t('admin.settings.title')}</h2></div>
      <div className="fld"><input value={cur.instagram || ''} onChange={set('instagram')} placeholder=" " /><label>{t('admin.settings.instagram')}</label></div>
      <div className="fld"><textarea value={cur.tagline || ''} onChange={set('tagline')} placeholder=" " /><label>{t('admin.settings.tagline')}</label></div>
      <div className="fld"><textarea value={cur.manifesto || ''} onChange={set('manifesto')} placeholder=" " /><label>{t('admin.settings.manifesto')}</label></div>
      <div className="fld"><textarea value={cur.about || ''} onChange={set('about')} placeholder=" " style={{ minHeight: 240 }} /><label>{t('admin.settings.about')}</label><small className="help">{t('admin.help.paragraphs')}</small></div>
      <button className="btn fill" style={{ justifySelf: 'start' }}>{t('common.save')}</button>
      {msg && <p className="note">{msg}</p>}
    </form>
  )
}

export default function Admin() {
  const { t } = useTranslation()
  const { loading, user, isAdmin, member, signOut } = useAuth()
  if (!configured) return <section className="sec"><div className="frame pil"><p>{t('admin.notConfigured')}</p></div></section>
  if (loading) return <section className="sec"><p className="note">{t('common.loading')}</p></section>
  if (!user) return <Navigate to="/entrar" replace />
  if (!isAdmin && !member) return <NoProfile />
  // abas somadas: um admin que também é membro vê as da casa e as do próprio portfólio.
  // "membros" e "perfil" usam o mesmo componente: as keys forçam remontar (e recarregar a lista) na troca.
  const tabs = [
    ...(isAdmin ? [['noticias', 'admin.tabs.news'], ['acervo', 'admin.tabs.archive'], ['membros', 'admin.tabs.members'], ['casa', 'admin.tabs.texts']] : []),
    ...(member ? [['perfil', 'admin.tabs.profile'], ['galeria', 'admin.tabs.gallery']] : []),
  ]
  return (
    <section className="adm">
      <div className="adm-top">
        <span className="eyebrow">{isAdmin ? t('admin.eyebrowAdmin') : t('admin.eyebrowMember')}</span>
        <div className="adm-user"><span>{user.email}</span><button className="linkbtn" onClick={signOut}>{t('common.signOut')}</button></div>
      </div>
      <nav className="adm-tabs">{tabs.map(([to, k]) => <NavLink key={to} to={`/admin/${to}`} className={({ isActive }) => (isActive ? 'on' : '')}>{t(k)}</NavLink>)}</nav>
      <div className="adm-body">
        <Routes>
          <Route index element={<Navigate to={tabs[0][0]} replace />} />
          {isAdmin && <>
            <Route path="noticias" element={<NewsAdmin />} />
            <Route path="acervo" element={<MediaAdmin />} />
            <Route path="membros" element={<MembersAdmin key="all" />} />
            <Route path="casa" element={<SettingsAdmin />} />
          </>}
          {member && <>
            <Route path="perfil" element={<MembersAdmin key="own" own />} />
            <Route path="galeria" element={<MyGallery />} />
          </>}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </section>
  )
}
