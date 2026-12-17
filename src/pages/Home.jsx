import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useRows, useSettings } from '../lib/data'
import { Manifesto } from '../lib/fx'
import { byRole } from '../lib/roles'
import { Cover, Head, IGButton, MemberCard, NewsCard, Orn, seedFrom } from '../components/ui'

export default function Home() {
  const { t } = useTranslation()
  const marq = t('home.marquee', { returnObjects: true })
  const s = useSettings()
  const { rows: news } = useRows('news', { order: 'published_at', published: true })
  const { rows } = useRows('members', { order: 'name', asc: true, published: true })
  const members = rows && [...rows].sort(byRole)
  const { rows: media } = useRows('media', { published: true, isNull: ['member_id'] })
  const tag = (s.tagline || '').split('\n')
  const pics = (media || []).slice(0, 3)

  return (
    <>
      <section className="hero">
        <div className="layer glow" data-speed=".12"></div>
        <div className="rings" data-speed=".2"><svg viewBox="0 0 400 400" fill="none" stroke="#d4af37" strokeWidth=".4"><circle cx="200" cy="200" r="198" strokeOpacity=".5" /><circle cx="200" cy="200" r="170" strokeOpacity=".3" strokeDasharray="2 6" /><circle cx="200" cy="200" r="140" strokeOpacity=".4" /><rect x="62" y="62" width="276" height="276" strokeOpacity=".25" transform="rotate(45 200 200)" /><rect x="62" y="62" width="276" height="276" strokeOpacity=".25" /><circle cx="200" cy="200" r="100" strokeOpacity=".25" strokeDasharray="1 4" /></svg></div>
        <img className="hero-crest" src="/crest.webp" data-speed="-.1" data-mouse="14" alt={t('brand.crestAlt')} draggable={false} />
        <small>{t('home.hero.kicker')}</small>
        <h1 aria-label={t('home.hero.titleLabel')}>{[...t('home.hero.title')].map((c, i) => <span className="gold" style={{ '--i': i }} key={i}>{c}</span>)}</h1>
        <p className="sub">{tag.map((l, i) => <span key={i}>{l}{i < tag.length - 1 && <br />}</span>)}</p>
        <div className="cta"><Link className="btn fill" to="/membros">{t('home.hero.ctaHouse')}</Link></div>
        <div className="scrollhint">{t('home.hero.scroll')}<i></i></div>
      </section>

      <div className="marq"><div className="tr">{[...marq, ...marq].map((w, i) => <span key={i}>{w}<em style={{ padding: '0 0 0 22px', WebkitTextStroke: 0 }}>◆</em></span>)}</div></div>

      <section className="sec">
        <Manifesto text={s.manifesto} />
      </section>

      {news?.length > 0 && (
        <section className="sec">
          <div className="split"><Head eyebrow={t('home.news.eyebrow')} title={t('home.news.title')} /><Link className="btn arrow" to="/noticias">{t('home.news.all')}</Link></div>
          <div className="grid3">{news.slice(0, 3).map((n) => <NewsCard key={n.id} n={n} />)}</div>
        </section>
      )}

      {members?.length > 0 && (
        <section className="sec" style={{ paddingRight: 0 }}>
          <div className="split" style={{ paddingRight: 'clamp(18px,5vw,64px)' }}><Head eyebrow={t('home.members.eyebrow')} title={t('home.members.title')} lead={t('home.members.lead')} /><Link className="btn arrow" to="/membros">{t('home.members.all')}</Link></div>
          <div className="scroller">{members.map((m) => <MemberCard key={m.id} m={m} />)}</div>
        </section>
      )}

      <section className="sec">
        <Head className="center rv" eyebrow={t('home.archive.eyebrow')} title={t('home.archive.title')} lead={t('home.archive.lead')} />
        <div className="pcol">
          {[0, 1, 2].map((i) => (
            <div className="rv" style={{ '--d': `${i * 0.12}s` }} key={i}>
              <Cover src={pics[i]?.url} seed={pics[i] ? seedFrom(pics[i].id) : 40 + i * 5} w={400} h={600} fig={i !== 1} speed={[0.12, -0.08, 0.14][i]} />
            </div>
          ))}
        </div>
        <div className="center" style={{ marginTop: 44 }}><Link className="btn arrow" to="/acervo">{t('home.archive.explore')}</Link></div>
      </section>

      <section className="sec center">
        <Orn />
        <h2 className="gold rv" style={{ fontSize: 'clamp(2rem,6vw,4.2rem)' }}>{t('home.contact.title')}</h2>
        <p className="lead rv" style={{ maxWidth: 600, margin: '0 auto 34px' }}>{t('home.contact.lead')}</p>
        <div className="rv"><IGButton s={s} fill>{t('common.callOnInstagram')}</IGButton></div>
      </section>
    </>
  )
}
