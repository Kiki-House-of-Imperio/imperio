import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { art } from '../lib/art'
import { seedFrom } from './ui'

export default function Lightbox({ items, index, onClose, onIndex }) {
  const { t } = useTranslation()
  const open = index !== null && items[index]
  const tx = useRef(0)
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const k = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length)
    }
    addEventListener('keydown', k)
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', k) }
  }, [open, index, items.length, onClose, onIndex])
  if (!open) return null
  const a = items[index]
  const step = (d) => onIndex((index + d + items.length) % items.length)
  // portal no body: #app (z-index:1) cria um stacking context que prenderia o lightbox abaixo do .nav
  return createPortal(
    <div className="lb on" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (tx.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - tx.current; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1) }}>
      <span className="ct">{index + 1} / {items.length}</span>
      <button className="x" onClick={onClose} aria-label={t('common.close')}>×</button>
      <button className="pv" onClick={() => step(-1)} aria-label={t('lightbox.prev')}>‹</button>
      <button className="nx" onClick={() => step(1)} aria-label={t('lightbox.next')}>›</button>
      <div className="pic" style={{ backgroundImage: a.url ? `url("${a.url}")` : art(seedFrom(a.id), 840, 840, seedFrom(a.id) % 3 === 0) }} />
      <div className="info">
        <span className="tag">{a.category}{a.year ? ` · ${a.year}` : ''}</span>
        <h4 style={{ marginTop: 12 }}>{a.title}</h4>
        {a.caption && <p>{a.caption}</p>}
      </div>
    </div>,
    document.body
  )
}
