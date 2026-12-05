// Arte dourada gerada por código — usada quando um item ainda não tem foto.
const cache = {}
export function seedOf(str = '') {
  let h = 7
  for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 100000
  return h
}
export function art(seed = 1, w = 400, h = 500, fig = false) {
  const k = [seed, w, h, fig].join()
  if (cache[k]) return cache[k]
  let s = seed * 9301 + 49297
  const r = () => ((s = (s * 9301 + 49297) % 233280), s / 233280)
  const P = [['#1b1305', '#d4af37'], ['#1a070d', '#e0b85a'], ['#07120d', '#cfae4a'], ['#0c0b18', '#e8cd7c'], ['#150a04', '#f0c75e']]
  const [bg, g] = P[seed % P.length]
  const cx = w * (0.3 + r() * 0.4), cy = h * (0.3 + r() * 0.3), m = Math.min(w, h)
  let o = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='a' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${bg}'/><stop offset='1' stop-color='#030303'/></linearGradient><radialGradient id='b' cx='${cx / w}' cy='${cy / h}' r='.7'><stop offset='0' stop-color='${g}' stop-opacity='.42'/><stop offset='1' stop-color='${g}' stop-opacity='0'/></radialGradient><linearGradient id='f' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${g}' stop-opacity='.55'/><stop offset='1' stop-color='${g}' stop-opacity='.05'/></linearGradient></defs><rect width='${w}' height='${h}' fill='url(#a)'/><rect width='${w}' height='${h}' fill='url(#b)'/>`
  const n = 5 + Math.floor(r() * 4)
  for (let i = 1; i <= n; i++) {
    const q = i * m * 0.12
    o += `<rect x='${cx - q}' y='${cy - q}' width='${2 * q}' height='${2 * q}' fill='none' stroke='${g}' stroke-opacity='${(0.5 / i + 0.05).toFixed(2)}' transform='rotate(45 ${cx} ${cy})'/>`
  }
  for (let i = 0; i < 16; i++) o += `<circle cx='${(r() * w).toFixed(0)}' cy='${(r() * h).toFixed(0)}' r='${(r() * 2 + 0.5).toFixed(1)}' fill='${g}' fill-opacity='${(r() * 0.6 + 0.2).toFixed(2)}'/>`
  if (fig) {
    const fx = w * (0.45 + r() * 0.1), hy = h * 0.4, hr = m * 0.12
    o += `<ellipse cx='${fx}' cy='${hy}' rx='${hr}' ry='${hr * 1.25}' fill='url(#f)'/><path d='M${fx - w * 0.34} ${h} C${fx - w * 0.3} ${h * 0.68} ${fx - w * 0.13} ${h * 0.6} ${fx} ${h * 0.58} C${fx + w * 0.13} ${h * 0.6} ${fx + w * 0.3} ${h * 0.68} ${fx + w * 0.34} ${h} Z' fill='url(#f)'/>`
  }
  o += `<rect x='10' y='10' width='${w - 20}' height='${h - 20}' fill='none' stroke='${g}' stroke-opacity='.3'/></svg>`
  const uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(o)
  return (cache[k] = 'url("' + uri.replace(/"/g, '%22') + '")')
}
