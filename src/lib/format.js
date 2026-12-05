import i18n from '../i18n'

const list = (key) => i18n.t(key, { returnObjects: true })
export const pd = (d) => (typeof d === 'string' && d.length === 10 ? new Date(d + 'T12:00') : new Date(d))
export const fmt = (d) => { const x = pd(d); return i18n.t('format.date', { day: x.getDate(), month: list('format.months')[x.getMonth()], year: x.getFullYear() }) }
export const hm = (d) => { const x = pd(d); return String(x.getHours()).padStart(2, '0') + 'h' + (x.getMinutes() ? String(x.getMinutes()).padStart(2, '0') : '') }
export const slugify = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
export const igUrl = (h) => (h ? (h.startsWith('http') ? h : 'https://www.instagram.com/' + h.replace(/^@/, '')) : null)
export const paragraphs = (t = '') => t.split(/\n{2,}|\n/).map((x) => x.trim()).filter(Boolean)
// <input type=datetime-local> <-> ISO
export const toLocalInput = (iso) => { if (!iso) return ''; const d = new Date(iso); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }
export const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null)
