import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches
const fine = typeof matchMedia !== 'undefined' && matchMedia('(hover:hover) and (pointer:fine)').matches

/* Efeitos globais: revelar ao rolar, parallax, barra de progresso, menu que esconde */
export function GlobalFx() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    const scan = () => document.querySelectorAll('.rv:not(.in):not([data-ro])').forEach((el) => { el.dataset.ro = 1; io.observe(el) })
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })

    let mx = 0, my = 0, lastY = 0, raf
    const mv = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 }
    addEventListener('pointermove', mv)
    const prog = document.getElementById('prog'), nav = document.getElementById('nav')
    const loop = () => {
      const vh = innerHeight, y = scrollY
      if (prog) prog.style.width = (y / Math.max(1, document.documentElement.scrollHeight - vh)) * 100 + '%'
      if (nav) {
        nav.classList.toggle('solid', y > 40)
        if (!document.body.classList.contains('menu-open')) nav.classList.toggle('hide', y > lastY + 3 && y > 240 ? true : y < lastY - 3 ? false : nav.classList.contains('hide'))
      }
      lastY = y
      if (!reduce) {
        document.querySelectorAll('[data-speed]').forEach((el) => {
          const p = el.parentElement.getBoundingClientRect()
          if (p.bottom < -200 || p.top > vh + 200) return
          const off = p.top + p.height / 2 - vh / 2, m = +el.dataset.mouse || 0
          el.style.transform = `translate3d(${mx * m}px,${-off * el.dataset.speed + my * m}px,0)`
        })
      }
      const mani = document.querySelectorAll('[data-mani] span')
      if (mani.length) {
        const r = mani[0].parentElement.getBoundingClientRect(), pr = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1), n = mani.length
        mani.forEach((s, i) => (s.style.opacity = (0.15 + 0.85 * clamp(pr * n * 1.15 - i, 0, 1)).toFixed(2)))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { io.disconnect(); mo.disconnect(); removeEventListener('pointermove', mv); cancelAnimationFrame(raf) }
  }, [])
  return null
}

export function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); document.body.classList.remove('menu-open') }, [pathname])
  return null
}

/* Poeira dourada */
export function Dust() {
  const ref = useRef()
  useEffect(() => {
    if (reduce) return
    const c = ref.current, x = c.getContext('2d')
    let W, H, raf
    const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight }
    rs(); addEventListener('resize', rs)
    const P = Array.from({ length: 55 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.6 + 0.3, v: Math.random() * 0.35 + 0.08, a: Math.random() * 0.6 + 0.15, p: Math.random() * 6 }))
    const d = () => {
      x.clearRect(0, 0, W, H)
      for (const p of P) {
        p.y -= p.v; p.p += 0.02; p.x += Math.sin(p.p) * 0.25
        if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W }
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7)
        x.fillStyle = `rgba(232,196,98,${p.a * (0.6 + 0.4 * Math.sin(p.p * 2))})`
        x.shadowColor = '#d4af37'; x.shadowBlur = 8; x.fill()
      }
      raf = requestAnimationFrame(d)
    }
    d()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', rs) }
  }, [])
  return <canvas id="dust" ref={ref} />
}

/* Cursor dourado (só desktop) + inclinação 3D dos cartões */
export function Cursor() {
  const ref = useRef()
  useEffect(() => {
    if (!fine) return
    const el = ref.current
    let cx = 0, cy = 0, px = 0, py = 0, raf
    const mv = (e) => {
      cx = e.clientX; cy = e.clientY; el.classList.add('on')
      el.classList.toggle('big', Boolean(e.target.closest?.('a,button,.mi,.mem')))
      const t = e.target.closest?.('.tilt')
      document.querySelectorAll('.tilt').forEach((n) => { if (n !== t) { n.style.setProperty('--rx', '0deg'); n.style.setProperty('--ry', '0deg') } })
      if (t) { const r = t.getBoundingClientRect(); t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 10 + 'deg'); t.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 10 + 'deg') }
    }
    addEventListener('pointermove', mv)
    const loop = () => { px += (cx - px) * 0.18; py += (cy - py) * 0.18; el.style.transform = `translate(${px}px,${py}px)`; raf = requestAnimationFrame(loop) }
    loop()
    return () => { removeEventListener('pointermove', mv); cancelAnimationFrame(raf) }
  }, [])
  return <div className="cursor" ref={ref} />
}

export function Count({ n }) {
  const ref = useRef(), [v, setV] = useState(0)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      o.disconnect()
      let t0
      const st = (ts) => { t0 = t0 || ts; const p = Math.min((ts - t0) / 1400, 1); setV(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(st) }
      requestAnimationFrame(st)
    })
    o.observe(ref.current)
    return () => o.disconnect()
  }, [n])
  return <b className="gold" ref={ref}>{v}</b>
}

export function Manifesto({ text }) {
  return <p className="manifesto" data-mani>{text.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
}
