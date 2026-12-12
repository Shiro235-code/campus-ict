import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import { LogOut, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react'
import { useI18n } from '../i18n'
import { useStore } from '../store'
import { globalProgress } from '../lib/progress'

export function Logo() {
  return (
    <svg className="logo-mark" viewBox="0 0 36 36" aria-hidden>
      <path d="M7 24 L18 9 L29 24" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="7" cy="24" r="4" fill="var(--mint)" />
      <circle cx="18" cy="9" r="4" fill="var(--gold)" />
      <circle cx="29" cy="24" r="4" fill="var(--red)" />
    </svg>
  )
}

export function Nav() {
  const { tr, lang, setLang } = useI18n()
  const { user, isAdmin, theme, toggleTheme, setAuthOpen, signOut, done, specialty, demo } = useStore()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })
  const showBar = pathname.startsWith('/parcours') || pathname.startsWith('/ue')
  const total = globalProgress(done, specialty).total

  const links = [
    { to: '/parcours', label: tr('Parcours', 'Path') },
    { to: '/lab', label: tr('Laboratoire', 'Lab') },
    ...(isAdmin ? [{ to: '/admin', label: tr('Administration', 'Admin') }] : []),
  ]

  return (
    <header className="nav">
      <motion.div className="scrollbar" style={{ scaleX }} />
      <div className="container nav-inner">
        <Link to="/" className="logo" onClick={() => setMenu(false)}>
          <Logo />
          <span>Campus <b>ICT4D</b></span>
        </Link>
        <nav className={`nav-links ${menu ? 'open' : ''}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setMenu(false)} className={({ isActive }) => (isActive ? 'on' : '')}>
              {l.to === '/admin' && <ShieldCheck size={15} />} {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <div className="seg" role="group" aria-label={tr('Langue', 'Language')}>
            {(['fr', 'en'] as const).map((l) => (
              <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button className="icon-btn" onClick={toggleTheme} aria-label={tr('Changer de thème', 'Switch theme')}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          {user ? (
            <div className="who">
              <span className="avatar" title={user.name}>{user.name.slice(0, 1).toUpperCase()}</span>
              <button className="icon-btn" onClick={() => signOut()} aria-label={tr('Se déconnecter', 'Sign out')}>
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => setAuthOpen(true)}>
              {tr('Se connecter', 'Sign in')}
            </button>
          )}
          <button className="icon-btn burger" onClick={() => setMenu((m) => !m)} aria-label="Menu">
            {menu ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {showBar && (
        <div className="gbar" title={`${Math.round(total)} %`}>
          <motion.span initial={{ width: 0 }} animate={{ width: `${total}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
        </div>
      )}
      {demo && <div className="demo-strip">{tr('Aperçu en développement · mode démonstration : tout reste sur cet appareil', 'Preview under development · demo mode: everything stays on this device')}</div>}
    </header>
  )
}

export function Footer() {
  const { tr } = useI18n()
  return (
    <footer className="footer">
      <div className="container foot-in">
        <div className="logo"><Logo /><span>Campus <b>ICT4D</b></span></div>
        <p className="muted">
          {tr(
            'Plateforme d’étude pour la Licence 2 ICT4D, Université de Yaoundé I. Les validations de la plateforme attestent le parcours suivi ici et ne remplacent pas la validation officielle de l’université.',
            'Study platform for the ICT4D Level 2 programme, University of Yaoundé I. Validations on this platform attest the path followed here and do not replace the university’s official validation.',
          )}
        </p>
      </div>
    </footer>
  )
}
