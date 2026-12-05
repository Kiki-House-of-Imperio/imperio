import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useRows, useSettings } from '../lib/data'
import { igUrl, slugify } from '../lib/format'
import { byName, byRole, ROLES } from '../lib/roles'
import Lightbox from '../components/Lightbox'
import { Cover, Head, MediaItem, MemberCard, PageHero, seedFrom } from '../components/ui'
import NotFound from './NotFound'

// Membros publicados em ordem de hierarquia (mesmo cargo → ordem alfabética).
const usePublishedMembers = () => {
  const { rows } = useRows('members', { order: 'name', asc: true, published: true })
  return useMemo(() => rows && [...rows].sort(byRole), [rows])
}

const SORTS = {
  hierarchy: byRole,
  nameAsc: byName,
  nameDesc: (a, b) => byName(b, a),
  newest: (a, b) => (b.created_at || '').localeCompare(a.created_at || '') || byName(a, b),
}

export function MembersList() {
  const { t } = useTranslation()
  const rows = usePublishedMembers()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [cat, setCat] = useState('')
  const [sort, setSort] = useState('hierarchy')
  const all = rows || []
  const roles = ROLES.filter((r) => all.some((m) => m.role === r))
  const cats = [...new Set(all.flatMap((m) => m.categories || []))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const list = all
    .filter((m) => (!q || slugify(m.name).includes(slugify(q))) && (!role || m.role === role) && (!cat || (m.categories || []).includes(cat)))
    .sort(SORTS[sort])
  return (
    <>
      <PageHero eyebrow={t('members.hero.eyebrow')} title={t('members.hero.title')} lead={t('members.hero.lead')} big={t('members.hero.big')} />
      <section className="sec" style={{ paddingTop: 20 }}>
        {rows && !rows.length && <div className="empty">{t('members.empty')}</div>}
        {all.length > 0 && (
          <div className="mfilters">
            <div className="fld"><input id="mf-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder=" " /><label htmlFor="mf-q">{t('members.filters.search')}</label></div>
            <div className="fld"><select id="mf-role" value={role} onChange={(e) => setRole(e.target.value)}><option value="">{t('members.filters.allRoles')}</option>{roles.map((r) => <option key={r} value={r}>{r}</option>)}</select><label htmlFor="mf-role">{t('members.filters.role')}</label></div>
            <div className="fld"><select id="mf-cat" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{t('members.filters.allCategories')}</option>{cats.map((c) => <option key={c} value={c}>{c}</option>)}</select><label htmlFor="mf-cat">{t('members.filters.category')}</label></div>
            <div className="fld"><select id="mf-sort" value={sort} onChange={(e) => setSort(e.target.value)}>{Object.keys(SORTS).map((k) => <option key={k} value={k}>{t('members.filters.sorts.' + k)}</option>)}</select><label htmlFor="mf-sort">{t('members.filters.sort')}</label></div>
          </div>
        )}
        {all.length > 0 && !list.length && <div className="empty">{t('members.filters.noResults')}</div>}
        <div className="members">{list.map((m) => <MemberCard key={m.id} m={m} />)}</div>
      </section>
    </>
  )
}

export function MemberDetail() {
  const { t } = useTranslation()
  const { slug } = useParams()
  const s = useSettings()
  const rows = usePublishedMembers()
  const m = rows?.find((x) => x.slug === slug)
  const { rows: gal } = useRows('media', { published: true, eq: m ? { member_id: m.id } : {}, skip: !m }, [m?.id])
  const [idx, setIdx] = useState(null)
  if (!rows) return <div className="ph" />
  if (!m) return <NotFound />
  const i = rows.indexOf(m), pv = rows[(i + rows.length - 1) % rows.length], nx = rows[(i + 1) % rows.length]
  const ig = igUrl(m.instagram) || igUrl(s.instagram)
  const list = gal || []
  return (
    <>
      <section className="prof">
        <div className="tx">
          <span className="eyebrow rv">{t('members.detail.eyebrow', { role: m.role })}</span>
          <h1 className="gold rv" style={{ '--d': '.1s' }}>{m.name}</h1>
          {m.tagline && <p className="role rv" style={{ '--d': '.2s' }}>{m.tagline}</p>}
          <div className="rv" style={{ '--d': '.3s', display: 'flex', gap: 8, flexWrap: 'wrap', margin: '22px 0' }}>{(m.categories || []).map((c) => <span className="tag" key={c}>{c}</span>)}</div>
          {m.bio && <p className="rv" style={{ '--d': '.4s', color: '#cfc7b2', maxWidth: 520, whiteSpace: 'pre-line' }}>{m.bio}</p>}
          <div className="rv" style={{ '--d': '.5s', marginTop: 28 }}><a className="btn fill" href={ig} target="_blank" rel="noreferrer">{t('common.callOnInstagram')}</a></div>
        </div>
        <div className="pic"><Cover src={m.photo_url} crop={m.crops?.card} seed={seedFrom(m.id) * 7} w={720} h={900} fig /></div>
      </section>

      <section className="sec">
        <div className="two" style={{ alignItems: 'start' }}>
          <div>
            <Head eyebrow={t('members.detail.trajectory')} title={t('members.detail.achievements')} />
            {(m.achievements || []).length === 0 && <p style={{ color: 'var(--mute)' }}>{t('members.detail.soon')}</p>}
            <div className="tl">{(m.achievements || []).map((a, k) => <div className="rv" key={k}><b>{a.y}</b><p>{a.t}</p></div>)}</div>
          </div>
          <div className="frame pil rv zoom">
            <span className="eyebrow">{t('members.detail.sheet')}</span>
            <div className="kv" style={{ flexDirection: 'column', marginTop: 20, gap: 14 }}>
              <span><i>{t('members.detail.position')}</i> {m.role}</span>
              <span><i>{t('members.detail.house')}</i> {t('brand.name')}</span>
              {m.categories?.length > 0 && <span><i>{t('members.detail.categories')}</i> {m.categories.join(', ')}</span>}
              <span><i>{t('members.detail.instagram')}</i> <a href={ig} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>{m.instagram ? '@' + m.instagram.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '') : t('members.detail.houseProfile')}</a></span>
            </div>
          </div>
        </div>
      </section>

      {list.length > 0 && (
        <section className="sec" style={{ paddingTop: 0 }}>
          <Head className="rv" eyebrow={t('members.detail.galleryEyebrow')} title={t('members.detail.galleryTitle')} lead={t('members.detail.galleryLead')} />
          <div className="masonry" style={{ marginTop: 40 }}>{list.map((a, k) => <MediaItem key={a.id} a={a} i={k} onOpen={setIdx} />)}</div>
        </section>
      )}
      <Lightbox items={list} index={idx} onClose={() => setIdx(null)} onIndex={setIdx} />
      <div className="pager"><Link to={`/membros/${pv.slug}`}><small>{t('members.detail.prev')}</small><h4>{pv.name}</h4></Link><Link to={`/membros/${nx.slug}`}><small>{t('members.detail.next')}</small><h4>{nx.name}</h4></Link></div>
    </>
  )
}
