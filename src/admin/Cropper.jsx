import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'

const Z_MAX = 4
const r4 = (n) => Math.round(n * 10000) / 10000

// Escolhe um enquadramento com proporção fixa sobre a foto original — nada é recortado
// nem reenviado: devolve só o retângulo { x, y, w, h, a } em frações da foto
// (a = proporção do quadro), que o site usa para exibir aquela parte.
// Arraste para mover; zoom pelo controle, roda do mouse ou pinça no celular.
export default function Cropper({ src, aspect, initial, label, step, doneText, onCancel, onDone }) {
  const { t } = useTranslation()
  const [img, setImg] = useState(null) // { w, h }
  const [box, setBox] = useState(null) // { W, H } tamanho da janela em px de tela
  const [view, setView] = useState(null) // { z, cx, cy } zoom + centro em px da foto
  const [err, setErr] = useState('')
  const boxRef = useRef(null)
  const ptrs = useRef(new Map())
  const pinch = useRef(null)

  useEffect(() => {
    const el = new Image()
    el.onload = () => setImg({ w: el.naturalWidth, h: el.naturalHeight })
    el.onerror = () => setErr(t('cropper.loadError'))
    el.src = src
  }, [src])

  useEffect(() => {
    const n = boxRef.current; if (!n) return
    const ro = new ResizeObserver(() => { const r = n.getBoundingClientRect(); setBox({ W: r.width, H: r.height }) })
    ro.observe(n)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onCancel])

  const loaded = img && box
  // escala "cobrir" (z = 1) e o menor zoom, que mostra a foto inteira com faixas escuras
  const cover = loaded ? Math.max(box.W / img.w, box.H / img.h) : 1
  const zMin = loaded ? Math.min(box.W / img.w, box.H / img.h) / cover : 1
  const ready = loaded && view

  const clamp = (v) => {
    const z = Math.min(Z_MAX, Math.max(zMin, v.z))
    const s = cover * z, vw = box.W / s, vh = box.H / s
    const cl = (c, vis, full) => (vis >= full ? full / 2 : Math.min(full - vis / 2, Math.max(vis / 2, c)))
    return { z, cx: cl(v.cx, vw, img.w), cy: cl(v.cy, vh, img.h) }
  }
  const update = (fn) => setView((v) => clamp(fn(v)))
  const centered = () => ({ z: 1, cx: img.w / 2, cy: img.h / 2 })

  // posição inicial (enquadramento salvo, ou centro) e ajuste ao redimensionar a janela
  useEffect(() => {
    if (!loaded) return
    setView((v) => {
      if (v) return clamp(v)
      if (initial?.w > 0) return clamp({ z: box.W / (initial.w * img.w) / cover, cx: (initial.x + initial.w / 2) * img.w, cy: (initial.y + initial.h / 2) * img.h })
      return centered()
    })
  }, [box?.W, box?.H, img]) // eslint-disable-line

  const onDown = (e) => {
    if (!ready) return
    e.currentTarget.setPointerCapture(e.pointerId)
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()]
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: view.z }
    }
  }
  const onMove = (e) => {
    const p = ptrs.current.get(e.pointerId); if (!p) return
    const dx = e.clientX - p.x, dy = e.clientY - p.y
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptrs.current.size === 2 && pinch.current) {
      const [a, b] = [...ptrs.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      update((v) => ({ ...v, z: pinch.current.z * (d / pinch.current.d) }))
    } else if (ptrs.current.size === 1) {
      update((v) => { const s = cover * v.z; return { ...v, cx: v.cx - dx / s, cy: v.cy - dy / s } })
    }
  }
  const onUp = (e) => { ptrs.current.delete(e.pointerId); if (ptrs.current.size < 2) pinch.current = null }

  useEffect(() => {
    const n = boxRef.current; if (!n || !ready) return
    const wheel = (e) => { e.preventDefault(); update((v) => ({ ...v, z: v.z * Math.exp(-e.deltaY * 0.0015) })) }
    n.addEventListener('wheel', wheel, { passive: false })
    return () => n.removeEventListener('wheel', wheel)
  })

  const confirm = () => {
    const s = cover * view.z
    const vw = box.W / s, vh = box.H / s // área escolhida, em px da foto
    onDone({ x: r4((view.cx - vw / 2) / img.w), y: r4((view.cy - vh / 2) / img.h), w: r4(vw / img.w), h: r4(vh / img.h), a: r4(aspect) })
  }

  let imgStyle
  if (ready) {
    const s = cover * view.z
    imgStyle = { width: img.w * s, height: img.h * s, transform: `translate(${box.W / 2 - view.cx * s}px, ${box.H / 2 - view.cy * s}px)` }
  }

  return createPortal(
    <div className="crop-modal" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="crop-sheet">
        <div className="adm-head"><h2>{t('cropper.title')}{step && <small className="crop-step">{step}</small>}</h2><button type="button" className="linkbtn" onClick={onCancel}>{t('common.closeX')}</button></div>
        <p className="help" style={{ marginTop: -12, marginBottom: 14 }}>{label ? label + ' · ' : ''}{t('cropper.help')}</p>
        <div className="crop-box" ref={boxRef} style={{ aspectRatio: String(aspect), width: `min(100%, calc(62vh * ${aspect}))` }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          {ready && <img src={src} alt="" draggable={false} style={imgStyle} />}
          <div className="crop-grid" />
        </div>
        <div className="crop-zoom">
          <button type="button" aria-label={t('cropper.zoomOut')} onClick={() => update((v) => ({ ...v, z: v.z / 1.15 }))} disabled={!ready}>−</button>
          <input type="range" min={Math.log(zMin)} max={Math.log(Z_MAX)} step="0.01" value={ready ? Math.log(view.z) : 0} disabled={!ready}
            onChange={(e) => update((v) => ({ ...v, z: Math.exp(+e.target.value) }))} aria-label={t('cropper.zoom')} />
          <button type="button" aria-label={t('cropper.zoomIn')} onClick={() => update((v) => ({ ...v, z: v.z * 1.15 }))} disabled={!ready}>+</button>
        </div>
        {err && <p className="err">{err}</p>}
        <div className="row" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
          <button type="button" className="btn fill" onClick={confirm} disabled={!ready}>{doneText || t('cropper.use')}</button>
          <button type="button" className="btn" onClick={() => setView(centered())} disabled={!ready}>{t('cropper.center')}</button>
          <button type="button" className="btn" onClick={() => setView((v) => clamp({ ...v, z: zMin }))} disabled={!ready}>{t('cropper.fit')}</button>
        </div>
      </div>
    </div>, document.body)
}
