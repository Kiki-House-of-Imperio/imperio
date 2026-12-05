import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase, configured } from './supabase'

const Ctx = createContext({ loading: false, user: null, isAdmin: false, member: null, recovery: false })
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: configured, user: null, isAdmin: false, member: null, recovery: false })
  const loadRef = useRef(null)

  useEffect(() => {
    if (!configured) return
    let alive = true
    const load = async (session, recovery = false) => {
      const user = session?.user || null
      if (!user) return alive && setState({ loading: false, user: null, isAdmin: false, member: null, recovery })
      // o vínculo e-mail → membro é resolvido no banco (comparação exata; e-mails não são públicos)
      const [{ data: adm }, { data: mid }] = await Promise.all([supabase.rpc('is_admin'), supabase.rpc('my_member_id')])
      const { data: mem } = mid ? await supabase.from('members').select('*').eq('id', mid).maybeSingle() : { data: null }
      alive && setState({ loading: false, user, isAdmin: adm === true, member: mem || null, recovery })
    }
    loadRef.current = load
    supabase.auth.getSession().then(({ data }) => load(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((evt, session) => {
      // adia para fora do callback do Supabase (evita deadlock)
      setTimeout(() => load(session, evt === 'PASSWORD_RECOVERY'), 0)
    })
    return () => { alive = false; sub.subscription.unsubscribe() }
  }, [])

  const value = {
    ...state,
    signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signOut: () => supabase.auth.signOut(),
    // relê admin/perfil (ex.: logo depois de o membro criar o próprio perfil)
    refresh: async () => { const { data } = await supabase.auth.getSession(); await loadRef.current?.(data.session) },
    resetPassword: (email) => supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/entrar' }),
    setPassword: (password) => supabase.auth.updateUser({ password }),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
