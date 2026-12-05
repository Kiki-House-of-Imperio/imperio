import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useRows } from '../lib/data'
import Lightbox from '../components/Lightbox'
import { MediaItem, PageHero } from '../components/ui'

export default function Archive() {
  const { t } = useTranslation()
  const { rows } = useRows('media', { published: true, isNull: ['member_id'] })
  const [cat, setCat] = useState(null) // null = tudo
  const [idx, setIdx] = useState(null)
  const cats = [null, ...new Set((rows || []).map((a) => a.category))]
  const list = (rows || []).filter((a) => cat === null || a.category === cat)
  return (
    <>
      <PageHero eyebrow={t('archive.hero.eyebrow')} title={t('archive.hero.title')} lead={t('archive.hero.lead')} big={t('archive.hero.big')} />
      <section className="sec" style={{ paddingTop: 20 }}>
        <div className="chips">{cats.map((x) => <button key={x ?? ''} className={`chip ${x === cat ? 'on' : ''}`} onClick={() => setCat(x)}>{x ?? t('archive.filterAll')}</button>)}</div>
        {rows && !list.length && <div className="empty">{t('archive.empty')}</div>}
        <div className="masonry">{list.map((a, i) => <MediaItem key={a.id} a={a} i={i} onOpen={setIdx} />)}</div>
      </section>
      <Lightbox items={list} index={idx} onClose={() => setIdx(null)} onIndex={setIdx} />
    </>
  )
}
