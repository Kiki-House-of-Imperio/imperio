import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { useAuth } from '../lib/auth'
import { useSettings } from '../lib/data'
import { igUrl } from '../lib/format'
import { Dust, GlobalFx, ScrollTop, Tilt } from '../lib/fx'
import { configured } from '../lib/supabase'

const LINKS = [['/', 'nav.home'], ['/a-casa', 'nav.about'], ['/noticias', 'nav.news'], ['/acervo', 'nav.archive'], ['/membros', 'nav.members']]

export default function Layout() {
  const { t } = useTranslation()
  const [demo, setDemo] = useState(true)
  const { user } = useAuth()
  const s = useSettings()
  const { pathname } = useLocation()
  return (
    <>
      <Dust /><div id="prog"></div><Tilt /><GlobalFx /><ScrollTop />
      <header className="nav" id="nav">
        <Link className="brand" to="/" aria-label={t('nav.home')}><img src="/crest.webp" alt="" draggable={false} /><div>{t('brand.short')}<small>{t('brand.kikiHouse')}</small></div></Link>
        <button className="burger" aria-label={t('nav.menu')} onClick={() => document.body.classList.toggle('menu-open')}><i></i><i></i><i></i></button>
        <nav className="links">
          {LINKS.map(([to, k]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'act' : '')}>{t(k)}</NavLink>)}
          {user && <NavLink to="/admin" className={({ isActive }) => (isActive ? 'act' : '')}>{t('nav.panel')}</NavLink>}
        </nav>
      </header>
      <main id="app" key={pathname.split('/')[1]} className="page"><Outlet /></main>
      <footer className="foot">
        <img src="/logo.webp" alt={t('brand.name')} draggable={false} />
        <div className="orn"><b></b></div>
        <nav>
          {LINKS.map(([to, k]) => <Link key={to} to={to}>{t(k)}</Link>)}
          <a href={igUrl(s.instagram)} target="_blank" rel="noreferrer">{t('footer.instagram')}</a>
          <Link to={user ? '/admin' : '/entrar'}>{t('footer.houseArea')}</Link>
        </nav>
        <small>{t('footer.copyright')}</small>
      </footer>
      {!configured && demo && <div className="demo"><Trans i18nKey="demoBanner.text" components={{ b: <b /> }} /><button onClick={() => setDemo(false)} aria-label={t('demoBanner.close')}>×</button></div>}
    </>
  )
}
