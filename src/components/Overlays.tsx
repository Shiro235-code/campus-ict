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
  const { authOpen, setAuthOpen, demo, signIn, signUp } = useStore()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [section, setSection] = useState<Section>('francophone')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      if (demo) {
        setMsg(tr(
          'La création de compte est momentanément indisponible : la connexion au serveur doit être configurée.',
          'Account creation is temporarily unavailable: server connection must be configured.',
        ))
        return
      }
      const error = mode === 'in'
        ? await signIn(email.trim(), password)
        : await signUp({ email: email.trim(), password, name: name.trim(), section })
      setMsg(error)
    } finally {
      setBusy(false)
    }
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
            <div className="seg wide">
              <button type="button" className={mode === 'in' ? 'on' : ''} onClick={() => { setMode('in'); setMsg(null) }}>{tr('Connexion', 'Sign in')}</button>
              <button type="button" className={mode === 'up' ? 'on' : ''} onClick={() => { setMode('up'); setMsg(null) }}>{tr('Inscription', 'Sign up')}</button>
            </div>
            {mode === 'up' && (
              <label className="field">
                <span>{tr('Nom complet', 'Full name')}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="name" />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </label>
            <label className="field">
              <span>{tr('Mot de passe', 'Password')}</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
              {mode === 'up' && <small className="muted">{tr('8 caractères minimum.', 'At least 8 characters.')}</small>}
            </label>
            {mode === 'up' && sectionField}
            {mode === 'up' && (
              <p className="muted small">
                {tr(
                  'Tu pourras te connecter immédiatement après la création du compte. Aucune confirmation par e-mail n’est demandée pour le moment.',
                  'You can sign in immediately after creating your account. Email confirmation is not required for now.',
                )}
              </p>
            )}
            {demo && <p className="form-msg">{tr('Serveur d’authentification non configuré. Réessaie après le déploiement de la configuration.', 'Authentication server is not configured. Try again after the configuration is deployed.')}</p>}
            {msg && <p className="form-msg">{msg}</p>}
            <button className="btn btn-primary" disabled={busy || demo}>
              {busy ? tr('Patiente…', 'Please wait…') : mode === 'in' ? tr('Se connecter', 'Sign in') : tr('Créer mon compte', 'Create my account')}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
