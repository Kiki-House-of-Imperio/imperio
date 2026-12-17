import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { art } from '../lib/art'
import { fmt, igUrl } from '../lib/format'

export const Orn = () => <div className="orn"><b></b></div>

export function Head({ eyebrow, title, lead, className = '' }) {
  return (
    <div className={className}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  )
}

export function PageHero({ eyebrow, title, lead, big }) {
  return (
    <section className="ph">
      <div className="glow"></div>
      <div className="big" data-speed=".25">{big || title}</div>
      <span className="eyebrow rv">{eyebrow}</span>
      <h1 className="gold rv" style={{ '--d': '.1s' }}>{title}</h1>
      {lead && <p className="lead rv" style={{ '--d': '.2s' }}>{lead}</p>}
    </section>
  )
}

/* Enquadramento salvo no painel ({ x, y, w, h, a } em frações da foto): uma camada interna
   com a proporção do quadro cobre o espaço disponível, e o fundo mostra só aquela parte da foto.
   Se o espaço tiver a mesma proporção do quadro, aparece exatamente o que foi escolhido. */
const pos = (o, s) => (Math.abs(1 - s) < 1e-4 ? 50 : (o / (1 - s)) * 100)
export const cropStyle = (src, c) => ({
  backgroundImage: `url("${src}")`,
  backgroundSize: `${100 / c.w}% ${100 / c.h}%`,
  backgroundPosition: `${pos(c.x, c.w)}% ${pos(c.y, c.h)}%`,
  aspectRatio: String(c.a),
  width: `max(100cqw, calc(100cqh * ${c.a}))`,
})

/* Foto real quando existir; arte dourada gerada quando não. */
export function Cover({ src, crop, seed = 1, w = 400, h = 500, fig = false, className = '', style = {}, speed, children }) {
  if (src && crop?.w > 0) return (
    <div className={`art crop ${className}`} style={style} data-speed={speed}><div className="crop-in" style={cropStyle(src, crop)} />{children}</div>
  )
  const bg = src ? `url("${src}")` : art(seed, w, h, fig)
  return <div className={`art ${className}`} style={{ backgroundImage: bg, ...style }} data-speed={speed}>{children}</div>
}

export const IGButton = ({ s, fill, children }) => (
  <a className={`btn ${fill ? 'fill' : ''}`} href={igUrl(s?.instagram)} target="_blank" rel="noreferrer">{children}</a>
)

export function NewsCard({ n, big }) {
  const { t } = useTranslation()
  return (
    <Link className={`news frame ${big ? 'big' : ''} rv`} to={`/noticias/${n.id}`}>
      <div className="im"><Cover src={n.cover_url} crop={n.crops?.cover} seed={n.id.length * 7 + (n.title?.length || 1)} w={600} h={380} /></div>
      <div className="bd">
        <span className="tag" style={{ alignSelf: 'flex-start' }}>{n.tag}</span>
        <time>{fmt(n.published_at)}</time>
        <h3>{n.title}</h3>
        <p>{n.excerpt}</p>
        <span className="eyebrow" style={{ marginTop: 'auto', fontSize: '.58rem' }}>{t('ui.readMore')}</span>
      </div>
    </Link>
  )
}

export const seedFrom = (id = '') => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7)

export function MemberCard({ m }) {
  const { t } = useTranslation()
  return (
    <Link className="mem tilt rv" to={`/membros/${m.slug}`}>
      <Cover src={m.photo_url} crop={m.crops?.card} seed={seedFrom(m.id) * 7} w={400} h={540} fig className="" style={{ position: 'absolute', inset: 0 }} />
      <div className="ov">
        <span className="tag" style={{ alignSelf: 'flex-start' }}>{m.role}</span>
        <h3>{m.name}</h3>
        <div style={{ fontSize: '.74rem', color: 'var(--mute)' }}>{(m.categories || []).join(' · ')}</div>
        <div className="go">{t('ui.seePortfolio')}</div>
      </div>
    </Link>
  )
}

export function MediaItem({ a, i, onOpen }) {
  const kinds = [[400, 540], [420, 420], [560, 380]]
  const [w, h] = kinds[(seedFrom(a.id) + i) % 3]
  return (
    <button className="mi rv" style={{ '--d': `${(i % 6) * 0.05}s` }} onClick={() => onOpen(i)} aria-label={a.title}>
      {a.url
        ? <img src={a.url} alt={a.title} loading="lazy" draggable={false} style={{ width: '100%', display: 'block' }} />
        : <Cover seed={seedFrom(a.id)} w={w} h={h} fig={seedFrom(a.id) % 3 === 0} style={{ width: '100%', aspectRatio: `${w}/${h}` }} />}
      <div className="cap"><span>{a.category} {a.year ? `· ${a.year}` : ''}</span><b>{a.title}</b></div>
    </button>
  )
}
