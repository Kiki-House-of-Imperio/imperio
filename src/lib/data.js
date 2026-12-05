import { useCallback, useEffect, useState } from 'react'
import { supabase, configured } from './supabase'
import { DEMO, DEMO_SETTINGS } from './demo'
import i18n from '../i18n'

// Lista uma tabela. Páginas públicas pedem só o que está publicado.
export async function listRows(table, { order = 'created_at', asc = false, eq = {}, isNull = [], published = false, skip = false } = {}) {
  if (skip) return []
  if (!configured) {
    let rows = [...(DEMO[table] || [])]
    for (const [k, v] of Object.entries(eq)) rows = rows.filter((r) => r[k] === v)
    for (const k of isNull) rows = rows.filter((r) => r[k] == null)
    rows.sort((a, b) => (a[order] > b[order] ? 1 : -1) * (asc ? 1 : -1))
    return rows
  }
  let q = supabase.from(table).select('*')
  if (published) q = q.eq('published', true)
  for (const [k, v] of Object.entries(eq)) q = q.eq(k, v)
  for (const k of isNull) q = q.is(k, null)
  q = q.order(order, { ascending: asc })
  const { data, error } = await q
  if (error) throw error
  return data || []
}

export function useRows(table, opts = {}, deps = []) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let alive = true
    listRows(table, opts).then((r) => alive && setRows(r)).catch((e) => alive && (setError(e), setRows([])))
    return () => { alive = false }
    // eslint-disable-next-line
  }, [table, tick, ...deps])
  return { rows, loading: rows === null, error, reload: useCallback(() => setTick((t) => t + 1), []) }
}

export function useSettings() {
  const [s, setS] = useState(DEMO_SETTINGS)
  useEffect(() => {
    if (!configured) return
    supabase.from('settings').select('value').eq('key', 'site').maybeSingle().then(({ data }) => {
      if (data?.value) setS({ ...DEMO_SETTINGS, ...data.value })
    })
  }, [])
  return s
}

// Devolve o id da linha (útil logo após criar).
export async function saveRow(table, row) {
  const { id, ...rest } = row
  if (id) {
    const { error } = await supabase.from(table).update(rest).eq('id', id)
    if (error) throw error
    return id
  }
  const { data, error } = await supabase.from(table).insert(rest).select('id').single()
  if (error) throw error
  return data.id
}

// E-mail de login do membro (tabela privada, só admins). Vazio remove o acesso.
export async function setMemberOwner(memberId, email) {
  const e = (email || '').trim()
  const { error } = e
    ? await supabase.from('member_owners').upsert({ member_id: memberId, email: e })
    : await supabase.from('member_owners').delete().eq('member_id', memberId)
  if (error) throw error
}
// Membro logado sem perfil cria o seu (o banco liga o perfil ao e-mail do login).
export async function createMyProfile(name, slug) {
  const { data, error } = await supabase.rpc('create_my_profile', { p_name: name, p_slug: slug })
  if (error) throw error
  return data
}
export async function deleteRow(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}
export async function saveSettings(value) {
  const { error } = await supabase.from('settings').upsert({ key: 'site', value })
  if (error) throw error
}

// Reduz a foto (celulares geram imagens enormes) e envia ao Storage.
export async function uploadImage(file, folder) {
  const blob = await shrink(file, 1800)
  const path = `${folder}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from('media').upload(path, blob, { contentType: 'image/jpeg', upsert: false })
  if (error) throw error
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
}
function shrink(file, max) {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((b) => (b ? res(b) : rej(new Error(i18n.t('errors.imageProcess')))), 'image/jpeg', 0.86)
      URL.revokeObjectURL(img.src)
    }
    img.onerror = () => rej(new Error(i18n.t('errors.imageInvalid')))
    img.src = URL.createObjectURL(file)
  })
}
