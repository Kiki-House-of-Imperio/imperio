import { useTranslation } from 'react-i18next'
import { useRows, useSettings } from '../lib/data'
import { Head, MemberCard, PageHero } from '../components/ui'
import { paragraphs } from '../lib/format'
import { byRole, isLeader } from '../lib/roles'

export default function About() {
  const { t } = useTranslation()
  const s = useSettings()
  const { rows: members } = useRows('members', { order: 'name', asc: true, published: true })
  const leaders = (members || []).filter((m) => isLeader(m.role)).sort(byRole)
  const pillars = t('about.pillars', { returnObjects: true })
  return (
    <>
      <PageHero eyebrow={t('about.hero.eyebrow')} title={t('about.hero.title')} lead={t('about.hero.lead')} big={t('about.hero.big')} />
      <section className="sec">
        <div className="two">
          <div>
            <span className="eyebrow rv">{t('about.who.eyebrow')}</span>
            <h2 className="rv">{t('about.who.title')}</h2>
            {paragraphs(s.about).map((p, i) => <p className="rv" key={i}>{p}</p>)}
          </div>
          <div className="rv zoom center"><img className="logo-big" src="/logo.webp" alt={t('brand.logoAlt')} draggable={false} /></div>
        </div>
        <div className="pillars">
          {pillars.map((p, i) => <div className="pil frame rv" style={{ '--d': `${i * 0.1}s` }} key={p.n}><div className="n">{p.n}</div><h3>{p.title}</h3><p>{p.text}</p></div>)}
        </div>
      </section>
      {leaders.length > 0 && (
        <section className="sec" style={{ paddingTop: 0 }}>
          <Head className="center rv" eyebrow={t('about.leadership.eyebrow')} title={t('about.leadership.title')} />
          <div className="members" style={{ marginTop: 44 }}>{leaders.map((m) => <MemberCard key={m.id} m={m} />)}</div>
        </section>
      )}
    </>
  )
}
