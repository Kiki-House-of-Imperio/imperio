import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { useAuth } from '../lib/auth'
import { configured } from '../lib/supabase'
import { PageHero } from '../components/ui'

export default function Login() {
  const { t } = useTranslation()
  const { user, loading, recovery, signIn, resetPassword, setPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  if (user && !recovery) return <Navigate to="/admin" replace />

  const run = async (fn) => { setBusy(true); setMsg(''); try { await fn() } catch (e) { setMsg(e.message) } setBusy(false) }
  const submit = (e) => {
    e.preventDefault()
    run(async () => {
      if (recovery) {
        const { error } = await setPassword(pass); if (error) throw error
        setMsg(t('login.passwordUpdated')); setTimeout(() => location.assign('/admin'), 900)
      } else {
        const { error } = await signIn(email, pass)
        if (error) throw new Error(error.message === 'Invalid login credentials' ? t('login.invalidCredentials') : error.message)
      }
    })
  }
  const forgot = () => run(async () => {
    if (!email) throw new Error(t('login.emailFirst'))
    const { error } = await resetPassword(email); if (error) throw error
    setMsg(t('login.resetSent'))
  })

  return (
    <>
      <PageHero eyebrow={t('login.hero.eyebrow')} title={recovery ? t('login.hero.titleRecovery') : t('login.hero.title')} lead={t('login.hero.lead')} big={t('login.hero.big')} />
      <section className="sec" style={{ paddingTop: 10, maxWidth: 520 }}>
        {!configured ? (
          <div className="frame pil"><p><Trans i18nKey="login.notConfigured" components={{ b: <b /> }} /></p></div>
        ) : (
          <form className="adm-form" onSubmit={submit}>
            {!recovery && <div className="fld"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder=" " autoComplete="email" /><label>{t('login.email')}</label></div>}
            <div className="fld"><input type="password" required minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} placeholder=" " autoComplete={recovery ? 'new-password' : 'current-password'} /><label>{recovery ? t('login.newPassword') : t('login.password')}</label></div>
            <button className="btn fill" disabled={busy || loading} type="submit" style={{ justifySelf: 'start' }}>{busy ? t('login.wait') : recovery ? t('login.savePassword') : t('login.submit')}</button>
            {!recovery && <button type="button" className="linkbtn" onClick={forgot}>{t('login.forgot')}</button>}
            {msg && <p className="note">{msg}</p>}
          </form>
        )}
      </section>
    </>
  )
}
