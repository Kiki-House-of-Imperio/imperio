import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useRows } from '../lib/data'
import { fmt, paragraphs } from '../lib/format'
import { Cover, NewsCard, PageHero, seedFrom } from '../components/ui'
import NotFound from './NotFound'

export function NewsList() {
  const { t } = useTranslation()
  const { rows } = useRows('news', { order: 'published_at', published: true })
  const [tag, setTag] = useState(null) // null = todas
  const tags = [null, ...new Set((rows || []).map((n) => n.tag))]
  const list = (rows || []).filter((n) => tag === null || n.tag === tag)
  return (
    <>
      <PageHero eyebrow={t('news.hero.eyebrow')} title={t('news.hero.title')} lead={t('news.hero.lead')} big={t('news.hero.big')} />
      <section className="sec" style={{ paddingTop: 20 }}>
        <div className="chips">{tags.map((x) => <button key={x ?? ''} className={`chip ${x === tag ? 'on' : ''}`} onClick={() => setTag(x)}>{x ?? t('news.filterAll')}</button>)}</div>
        {rows && !list.length && <div className="empty">{t('news.empty')}</div>}
        {/* key inclui o destaque: trocar `big` reescreve o className e apagaria a classe `in` do reveal (GlobalFx), deixando o card invisível */}
        <div className="grid3">{list.map((n, i) => { const big = i === 0 && tag === null; return <NewsCard key={`${n.id}${big ? ':big' : ''}`} n={n} big={big} /> })}</div>
      </section>
    </>
  )
}

export function NewsDetail() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { rows } = useRows('news', { order: 'published_at', published: true })
  if (!rows) return <div className="ph" />
  const i = rows.findIndex((n) => n.id === id)
  if (i < 0) return <NotFound />
  const n = rows[i], nx = rows[(i + 1) % rows.length]
  return (
    <>
      <section className="ph" style={{ paddingBottom: 30 }}>
        <div className="glow"></div>
        <span className="tag rv">{n.tag}</span>
        <h1 className="gold rv" style={{ fontSize: 'clamp(1.8rem,5vw,3.4rem)', maxWidth: 900, margin: '18px auto 12px', '--d': '.1s' }}>{n.title}</h1>
        <p className="rv" style={{ color: 'var(--mute)', letterSpacing: '.2em', fontSize: '.7rem', textTransform: 'uppercase', '--d': '.2s' }}>{fmt(n.published_at)}</p>
      </section>
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="frame rv zoom" style={{ maxWidth: 980, margin: '0 auto 60px', aspectRatio: '16/8', overflow: 'hidden' }}>
          <Cover src={n.cover_url} crop={n.crops?.cover} seed={seedFrom(n.id)} w={900} h={450} speed=".05" style={{ position: 'absolute', inset: '-8% 0' }} />
        </div>
        <div className="article">{paragraphs(n.body).map((p, k) => <p className="rv" key={k}>{p}</p>)}</div>
      </section>
      <div className="pager"><Link to="/noticias"><small>{t('news.back')}</small><h4>{t('news.allNews')}</h4></Link><Link to={`/noticias/${nx.id}`}><small>{t('news.next')}</small><h4>{nx.title}</h4></Link></div>
    </>
  )
}
