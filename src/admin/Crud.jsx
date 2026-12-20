import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { deleteRow, saveRow, uploadImage, useRows } from '../lib/data'
import { Cover } from '../components/ui'
import Cropper from './Cropper'
import { fromLocalInput, slugify, toLocalInput } from '../lib/format'

const toUi = (f, v) => {
  if (f.type === 'tags') return (v || []).join(', ')
  if (f.type === 'lines') return (v || []).map((a) => `${a.y} | ${a.t}`).join('\n')
  if (f.type === 'datetime') return toLocalInput(v)
  if (f.type === 'bool') return v ?? true
  return v ?? ''
}
const fromUi = (f, v) => {
  if (f.type === 'tags') return v.split(',').map((x) => x.trim()).filter(Boolean)
  if (f.type === 'lines') return v.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [y, ...t] = l.split('|'); return t.length ? { y: y.trim(), t: t.join('|').trim() } : { y: '', t: l } })
  if (f.type === 'datetime') return fromLocalInput(v)
  if (f.type === 'number') return v === '' ? null : Number(v)
  if (f.type === 'image') return v || null
  if (f.type === 'select' || f.type === 'text' || f.type === 'textarea' || f.type === 'email') return v === '' ? null : v
  return v
}

// Campo de foto. Com f.crops = [{ key, aspect, label, short }], a foto original é enviada uma vez
// e cada enquadramento vira só um retângulo guardado na coluna jsonb `crops` (ui.crops[key]).
function Field({ f, value, onChange, folder, ui, setField }) {
  const { t } = useTranslation()
  const [up, setUp] = useState(false)
  const [err, setErr] = useState('')
  const [cropping, setCropping] = useState(null) // { src, file?, i, rects }
  const common = { id: 'f-' + f.name, value: value ?? '', onChange: (e) => onChange(e.target.value), required: f.required, disabled: f.disabled, placeholder: f.placeholder || ' ' }
  if (f.type === 'bool') return (
    <label className="chk"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> <span>{f.label}</span></label>
  )
  if (f.type === 'image') {
    const crops = f.crops
    const saved = ui.crops || {}
    const step = cropping && crops[cropping.i]
    const stop = () => { if (cropping?.file) URL.revokeObjectURL(cropping.src); setCropping(null) }
    const cropDone = async (rect) => {
      const rects = { ...cropping.rects, [step.key]: rect }
      if (cropping.i < crops.length - 1) { setCropping({ ...cropping, i: cropping.i + 1, rects }); return }
      const { file } = cropping
      stop()
      if (file) {
        setUp(true); setErr('')
        try { onChange(await uploadImage(file, folder)) } catch (x) { setErr(x.message); setUp(false); return }
        setUp(false)
      }
      setField('crops', { ...(ui.crops || {}), ...rects })
    }
    return (
      <div className="imgf">
        <span className="lab">{f.label}</span>
        {value && (crops
          ? <div className="imgf-shots">{crops.map((c) => (
            <figure key={c.key}>
              <div className="imgf-frame" style={{ aspectRatio: String(c.aspect) }}><Cover src={value} crop={saved[c.key]} style={{ position: 'absolute', inset: 0 }} /></div>
              {crops.length > 1 && <figcaption>{c.short || c.label}</figcaption>}
            </figure>))}</div>
          : <img src={value} alt="" draggable={false} />)}
        <div className="row">
          <label className="btn sm">{up ? t('crud.image.uploading') : value ? t('crud.image.replace') : t('crud.image.upload')}
            <input type="file" accept="image/*" hidden disabled={up} onChange={async (e) => {
              const file = e.target.files?.[0]; e.target.value = ''; if (!file) return
              setErr('')
              if (crops) { setCropping({ src: URL.createObjectURL(file), file, i: 0, rects: {} }); return }
              setUp(true)
              try { onChange(await uploadImage(file, folder)) } catch (x) { setErr(x.message) }
              setUp(false)
            }} />
          </label>
          {value && crops && !up && <button type="button" className="linkbtn" onClick={() => setCropping({ src: value, i: 0, rects: {} })}>{t('crud.image.adjust')}</button>}
          {value && <button type="button" className="linkbtn" onClick={() => { onChange(''); if (crops) setField('crops', {}) }}>{t('crud.image.remove')}</button>}
        </div>
        {crops && <small className="help">{crops.length > 1
          ? t('crud.image.helpMulti', { n: crops.length, list: crops.map((c) => c.short || c.label).join(t('crud.image.listJoin')) })
          : t('crud.image.helpSingle', { format: crops[0].short || '' })}</small>}
        {err && <p className="err">{err}</p>}
        {step && <Cropper key={cropping.i} src={cropping.src} aspect={step.aspect} label={step.label}
          initial={cropping.file ? null : saved[step.key]}
          step={crops.length > 1 ? t('crud.image.stepOf', { current: cropping.i + 1, total: crops.length }) : null}
          doneText={cropping.i < crops.length - 1 ? t('crud.image.nextCrop') : null}
          onCancel={stop} onDone={cropDone} />}
      </div>
    )
  }
  return (
    <div className="fld">
      {f.type === 'textarea' || f.type === 'lines' ? <textarea {...common} style={{ minHeight: f.type === 'lines' ? 120 : 160 }} />
        : f.type === 'select' ? <select {...common}>{f.options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option> })}</select>
        : <input {...common} type={f.type === 'datetime' ? 'datetime-local' : f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : 'text'} />}
      <label htmlFor={'f-' + f.name}>{f.label}</label>
      {f.help && <small className="help">{f.help}</small>}
    </div>
  )
}

// mapRows: completa as linhas lidas (ex.: dados de outra tabela). sortRows: comparador para reordenar a lista.
// onSave: grava no lugar de saveRow. filterRows: filtra a lista exibida. toolbar: conteúdo abaixo do título
// (ex.: filtros). formExtra(draft): conteúdo extra no fim do formulário.
// folder: pasta do storage para os envios; pode ser função dos campos do formulário (ui) => pasta.
export default function Crud({ table, title, fields, listTitle, listSub, thumb, order = 'created_at', asc = false, eq, isNull, defaults = {}, canCreate = true, canDelete = true, folder = 'house', newLabel, isAdmin = true, beforeSave, mapRows, sortRows, filterRows, toolbar, formExtra, onSave }) {
  const { t } = useTranslation()
  newLabel = newLabel || t('crud.new')
  const { rows: raw, loading, error, reload } = useRows(table, { order, asc, eq, isNull })
  let rows = raw && mapRows ? raw.map(mapRows) : raw
  if (rows && filterRows) rows = rows.filter(filterRows)
  if (rows && sortRows) rows = [...rows].sort(sortRows)
  const [draft, setDraft] = useState(null) // { id?, ui:{} }
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [confirm, setConfirm] = useState(null)
  // adminOnly: campo some para quem não é admin. adminEdit: aparece, mas só leitura (e não é enviado).
  const visible = fields.filter((f) => isAdmin || !f.adminOnly)
  const locked = (f) => !isAdmin && f.adminEdit
  const hasCrops = visible.some((f) => f.crops)

  const open = (row) => {
    const base = row || defaults
    const ui = {}
    visible.forEach((f) => { ui[f.name] = toUi(f, base[f.name]) })
    if (hasCrops) ui.crops = base.crops || {}
    setDraft({ id: row?.id, ui, extra: row ? {} : defaults }); setMsg('')
  }
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('')
    try {
      let out = { ...draft.extra }
      visible.forEach((f) => { if (!locked(f)) out[f.name] = fromUi(f, draft.ui[f.name]) })
      if (hasCrops) out.crops = draft.ui.crops || {}
      if (beforeSave) out = beforeSave(out, draft)
      if (draft.id) out.id = draft.id
      await (onSave ? onSave(out) : saveRow(table, out))
      setDraft(null); reload()
    } catch (x) { setMsg(x.message?.includes('duplicate') ? t('crud.duplicateSlug') : x.message) }
    setBusy(false)
  }
  const setField = (name, v) => setDraft((d) => ({ ...d, ui: { ...d.ui, [name]: v } }))
  const remove = async (id) => { try { await deleteRow(table, id); setConfirm(null); reload() } catch (x) { setMsg(x.message) } }

  return (
    <div>
      <div className="adm-head">
        <h2>{title}</h2>
        {canCreate && <button className="btn fill sm" onClick={() => open(null)}>+ {newLabel}</button>}
      </div>
      {toolbar}
      {error && <p className="err">{t('crud.loadError', { message: error.message })}</p>}
      {loading && <p className="note">{t('common.loading')}</p>}
      {!loading && rows.length === 0 && <div className="empty" style={{ padding: '40px 0' }}>{t('crud.empty')}</div>}
      <div className="adm-list">
        {(rows || []).map((r) => (
          <div className="adm-row" key={r.id}>
            <div className="th" style={{ backgroundImage: thumb?.(r) ? `url("${thumb(r)}")` : undefined }} />
            <div className="tx" onClick={() => open(r)}>
              <b>{listTitle(r)}</b>
              <span>{listSub?.(r)}{r.published === false ? t('crud.draft') : ''}</span>
            </div>
            <button className="linkbtn" onClick={() => open(r)}>{t('crud.edit')}</button>
            {canDelete && (confirm === r.id
              ? <button className="linkbtn danger" onClick={() => remove(r.id)}>{t('crud.confirmDelete')}</button>
              : <button className="linkbtn" onClick={() => setConfirm(r.id)}>{t('crud.delete')}</button>)}
          </div>
        ))}
      </div>

      {draft && createPortal(
        <div className="adm-modal" onMouseDown={(e) => e.target === e.currentTarget && setDraft(null)}>
          <form className="adm-sheet adm-form" onSubmit={save}>
            <div className="adm-head"><h2>{draft.id ? t('crud.edit') : newLabel}</h2><button type="button" className="linkbtn" onClick={() => setDraft(null)}>{t('common.closeX')}</button></div>
            {visible.map((f) => <Field key={f.name} f={locked(f) ? { ...f, disabled: true, required: false, help: f.lockedHelp || f.help } : f} folder={typeof folder === 'function' ? folder(draft.ui) : folder} value={draft.ui[f.name]} ui={draft.ui} setField={setField} onChange={(v) => setField(f.name, v)} />)}
            {formExtra?.(draft)}
            {msg && <p className="err">{msg}</p>}
            <div className="row"><button className="btn fill" type="submit" disabled={busy}>{busy ? t('crud.saving') : t('common.save')}</button><button type="button" className="btn" onClick={() => setDraft(null)}>{t('common.cancel')}</button></div>
          </form>
        </div>, document.body)}
    </div>
  )
}
export { slugify }
