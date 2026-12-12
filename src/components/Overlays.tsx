import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, X } from 'lucide-react'
import { useI18n } from '../i18n'
import { useStore } from '../store'
import type { Section } from '../data/curriculum'

export function Toasts() {
  const { toasts, dismissToast } = useStore()
  return (
    <div className="toasts" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className="toast"
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={() => dismissToast(t.id)}
          >
            <CheckCircle2 size={20} color="var(--mint)" />
            <div>
              <b>{t.title}</b>
              {t.body && <span>{t.body}</span>}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function AuthModal() {
  const { tr } = useI18n()
  const { authOpen, setAuthOpen, demo, signIn, signUp, demoStart } = useStore()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [section, setSection] = useState<Section>('francophone')
  const [asAdmin, setAsAdmin] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    if (demo) demoStart(name, section, asAdmin)
    else setMsg(mode === 'in' ? await signIn(email, password) : await signUp({ email, password, name, section }))
    setBusy(false)
  }

  const sectionField = (
    <label className="field">
      <span>{tr('Section', 'Section')}</span>
      <select value={section} onChange={(e) => setSection(e.target.value as Section)}>
        <option value="francophone">{tr('Francophone', 'Francophone')}</option>
        <option value="anglophone">{tr('Anglophone', 'Anglophone')}</option>
      </select>
    </label>
  )

  return (
    <AnimatePresence>
      {authOpen && (
        <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAuthOpen(false)}>
          <motion.form
            className="modal"
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 30, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          >
            <button type="button" className="icon-btn close" onClick={() => setAuthOpen(false)} aria-label={tr('Fermer', 'Close')}>
              <X size={18} />
            </button>
            {demo ? (
              <>
                <h3>{tr('Essayer sans compte', 'Try without an account')}</h3>
                <p className="muted">
                  {tr(
                    'Mode démonstration : rien n’est envoyé, ta progression reste sur cet appareil.',
                    'Demo mode: nothing is sent, your progress stays on this device.',
                  )}
                </p>
                <label className="field">
                  <span>{tr('Ton prénom', 'Your first name')}</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Shiro" autoFocus />
                </label>
                {sectionField}
                <label className="check">
                  <input type="checkbox" checked={asAdmin} onChange={(e) => setAsAdmin(e.target.checked)} />
                  <span>{tr('Aperçu de l’espace super admin (démo)', 'Preview the super admin space (demo)')}</span>
                </label>
              </>
            ) : (
              <>
                <div className="seg wide">
                  <button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => setMode('in')}>{tr('Connexion', 'Sign in')}</button>
                  <button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => setMode('up')}>{tr('Inscription', 'Sign up')}</button>
                </div>
                {mode === 'up' && (
                  <label className="field">
                    <span>{tr('Nom complet', 'Full name')}</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} required />
                  </label>
                )}
                <label className="field">
                  <span>Email</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
                </label>
                <label className="field">
                  <span>{tr('Mot de passe', 'Password')}</span>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
                </label>
                {mode === 'up' && sectionField}
                {mode === 'up' && (
                  <p className="muted small">
                    {tr(
                      'Un compte neuf voit les chapitres ouverts à tous. Le super admin ouvre le reste selon tes besoins.',
                      'A new account sees the chapters open to everyone. The super admin opens the rest as you need it.',
                    )}
                  </p>
                )}
              </>
            )}
            {msg && <p className="form-msg">{msg}</p>}
            <button className="btn btn-primary" disabled={busy}>
              {demo ? tr('Commencer', 'Start') : mode === 'in' ? tr('Se connecter', 'Sign in') : tr('Créer mon compte', 'Create my account')}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
