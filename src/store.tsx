import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ALL, BY_SLUG, SPECIALTY_UNLOCK, UE_BY_CHAPTER, chapterId, type Section, type SpecialtyId } from './data/curriculum'
import { globalProgress, ueStat, type Done } from './lib/progress'
import { supabase } from './lib/supabase'
import { allChapterIds, loadDemo, saveDemo, uid, type Grant, type Profile } from './lib/demo'
import { useI18n } from './i18n'

export interface Toast {
  id: number
  title: string
  body?: string
}
type Op = { k: 'set' | 'del'; id: string } | { k: 'spec'; v: SpecialtyId | null }

interface Store {
  ready: boolean
  demo: boolean
  user: Profile | null
  isAdmin: boolean
  done: Done
  specialty: SpecialtyId | null
  open: Set<string>
  grants: Grant[]
  theme: 'dark' | 'light'
  toasts: Toast[]
  authOpen: boolean
  setAuthOpen: (v: boolean) => void
  toggleTheme: () => void
  canRead: (chapterId: string) => boolean
  canReadUe: (slug: string) => boolean
  toggleChapter: (id: string) => void
  chooseSpecialty: (id: SpecialtyId) => boolean
  signUp: (p: { email: string; password: string; name: string; section: Section }) => Promise<string | null>
  signIn: (email: string, password: string) => Promise<string | null>
  demoStart: (name: string, section: Section, admin: boolean) => void
  signOut: () => Promise<void>
  resetProgress: () => void
  refreshAccess: () => Promise<void>
  pushToast: (title: string, body?: string) => void
  dismissToast: (id: number) => void
}

const Ctx = createContext<Store | null>(null)
const CACHE = 'campus.cache.v1'
const THEME = 'campus.theme.v2'

interface Cache {
  done: Done
  specialty: SpecialtyId | null
  queue: Op[]
}
const readCache = (): Cache => {
  try {
    const raw = localStorage.getItem(CACHE)
    if (raw) return { done: {}, specialty: null, queue: [], ...(JSON.parse(raw) as Partial<Cache>) }
  } catch {
    /* ignore */
  }
  return { done: {}, specialty: null, queue: [] }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { tr } = useI18n()
  const demo = supabase === null
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<Profile | null>(null)
  const [done, setDone] = useState<Done>({})
  const [specialty, setSpecialty] = useState<SpecialtyId | null>(null)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [grants, setGrants] = useState<Grant[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [authOpen, setAuthOpen] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const t = localStorage.getItem(THEME)
      if (t === 'light' || t === 'dark') return t
    } catch {
      /* ignore */
    }
    return 'light'
  })
  const queue = useRef<Op[]>([])
  const toastId = useRef(1)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME, theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const pushToast = useCallback((title: string, body?: string) => {
    const id = toastId.current++
    setToasts((t) => [...t.slice(-2), { id, title, body }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200)
  }, [])
  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const persist = useCallback(
    (d: Done, s: SpecialtyId | null) => {
      if (demo) {
        const db = loadDemo()
        db.done = d
        db.specialty = s
        saveDemo(db)
      } else {
        try {
          localStorage.setItem(CACHE, JSON.stringify({ done: d, specialty: s, queue: queue.current } satisfies Cache))
        } catch {
          /* ignore */
        }
      }
    },
    [demo],
  )

  /* ---- synchronisation Supabase ---- */
  const flush = useCallback(async () => {
    if (!supabase || !queue.current.length || !navigator.onLine) return
    const { data } = await supabase.auth.getUser()
    const uidv = data.user?.id
    if (!uidv) return
    const rest: Op[] = []
    for (const op of queue.current) {
      let error: { message: string } | null = null
      if (op.k === 'set') ({ error } = await supabase.from('progress').upsert({ user_id: uidv, chapter_id: op.id }))
      else if (op.k === 'del') ({ error } = await supabase.from('progress').delete().eq('user_id', uidv).eq('chapter_id', op.id))
      else ({ error } = await supabase.from('profiles').update({ specialty: (op as { k: 'spec'; v: SpecialtyId | null }).v }).eq('id', uidv))
      if (error) rest.push(op)
    }
    queue.current = rest
    try {
      localStorage.setItem(CACHE, JSON.stringify({ ...readCache(), queue: rest }))
    } catch {
      /* ignore */
    }
  }, [])

  const pull = useCallback(async () => {
    if (!supabase) return
    const { data: sess, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) {
      pushToast(tr('Erreur de session', 'Session error'), sessionError.message)
      return
    }
    const u = sess.session?.user
    if (!u) {
      setUser(null)
      setGrants([])
      setOpen(new Set())
      return
    }
    const [p, prog, gr, op] = await Promise.all([
      supabase.from('profiles').select('full_name, section, specialty, role, suspended, email').eq('id', u.id).maybeSingle(),
      supabase.from('progress').select('chapter_id, validated_at').eq('user_id', u.id),
      supabase.from('access_grant').select('id, user_id, scope, ref').eq('user_id', u.id),
      supabase.from('chapter_open').select('chapter_id'),
    ])
    if (p.error) {
      pushToast(tr('Impossible de charger ton profil', 'Unable to load your profile'), p.error.message)
    }
    if (op.error) {
      pushToast(tr('Impossible de charger les accès aux cours', 'Unable to load course access'), op.error.message)
    }
    const prof = p.data
    setUser({
      id: u.id,
      name: prof?.full_name || u.email?.split('@')[0] || 'Étudiant',
      section: (prof?.section as Section | null) ?? null,
      role: (prof?.role as Profile['role']) ?? 'student',
      email: u.email ?? undefined,
      suspended: prof?.suspended ?? false,
    })
    const remote: Done = Object.fromEntries((prog.data ?? []).map((r) => [r.chapter_id, r.validated_at]))
    const cache = readCache()
    queue.current = cache.queue
    setDone((local) => {
      const merged = { ...remote, ...cache.done, ...local }
      for (const op2 of queue.current) if (op2.k === 'del') delete merged[op2.id]
      return merged
    })
    setSpecialty((prof?.specialty as SpecialtyId | null) ?? cache.specialty)
    setGrants((gr.data ?? []) as Grant[])
    setOpen(new Set((op.data ?? []).map((r) => r.chapter_id)))
    flush()
  }, [flush])

  const refreshAccess = useCallback(async () => {
    if (demo) {
      const db = loadDemo()
      setOpen(new Set(db.open))
      setGrants(db.grants.filter((g) => g.user_id === db.user?.id))
    } else await pull()
  }, [demo, pull])

  /* ---- démarrage ---- */
  useEffect(() => {
    if (demo) {
      const db = loadDemo()
      setUser(db.user)
      setDone(db.done)
      setSpecialty(db.specialty)
      setOpen(new Set(db.open.length || db.user ? db.open : allChapterIds()))
      setGrants(db.grants.filter((g) => g.user_id === db.user?.id))
      setReady(true)
      return
    }
    const cache = readCache()
    setDone(cache.done)
    setSpecialty(cache.specialty)
    queue.current = cache.queue
    pull().finally(() => setReady(true))
    // Supabase auth callbacks run while its internal auth lock is held.
    // Defer database/session reads so pull() cannot deadlock the login flow.
    const { data: sub } = supabase!.auth.onAuthStateChange(() => {
      window.setTimeout(() => { void pull() }, 0)
    })
    const online = () => flush()
    window.addEventListener('online', online)
    return () => {
      sub.subscription.unsubscribe()
      window.removeEventListener('online', online)
    }
  }, [demo, pull, flush])

  /* ---- droits de lecture ---- */
  const isAdmin = !demo && user?.role === 'super_admin'
  const canReadUe = useCallback(
    (slug: string) => {
      if (!user || user.suspended) return false
      if (isAdmin) return true
      if (specialty && BY_SLUG[slug]?.specialty === specialty) return true
      if (grants.some((g) => g.scope === 'all' || (g.scope === 'ue' && g.ref === slug))) return true
      const ue = BY_SLUG[slug]
      return ue ? ue.chapters.some((_, i) => open.has(chapterId(slug, i)) || grants.some((g) => g.scope === 'chapter' && g.ref === chapterId(slug, i))) : false
    },
    [user, isAdmin, grants, open, specialty],
  )
  const canRead = useCallback(
    (id: string) => {
      const meta = UE_BY_CHAPTER[id]
      if (!meta) return false
      if (!user || user.suspended) return false
      if (isAdmin) return true
      if (specialty && meta.ue.specialty === specialty) return true
      if (open.has(id)) return true
      return grants.some((g) => g.scope === 'all' || (g.scope === 'ue' && g.ref === meta.ue.slug) || (g.scope === 'chapter' && g.ref === id))
    },
    [user, isAdmin, grants, open, specialty],
  )

  /* ---- progression ---- */
  const toggleChapter = useCallback(
    (id: string) => {
      const meta = UE_BY_CHAPTER[id]
      if (!meta) return
      if (!user) return setAuthOpen(true)
      const was = !!done[id]
      const next: Done = { ...done }
      if (was) delete next[id]
      else next[id] = new Date().toISOString()
      setDone(next)
      persist(next, specialty)
      if (!demo) {
        queue.current.push({ k: was ? 'del' : 'set', id })
        persist(next, specialty)
        flush()
      }
      if (!was) {
        const before = ueStat(meta.ue, done)
        const after = ueStat(meta.ue, next)
        if (!before.validated && after.validated)
          pushToast(tr(`${meta.ue.code} validée`, `${meta.ue.code} validated`), tr('Tu as passé le seuil de 80 %.', 'You passed the 80% threshold.'))
        else pushToast(tr('Chapitre validé', 'Chapter validated'), `${meta.ue.code} · ${after.done}/${after.total}`)
      }
    },
    [user, done, specialty, demo, persist, flush, pushToast, tr],
  )

  const chooseSpecialty = useCallback(
    (id: SpecialtyId) => {
      if (!user) {
        setAuthOpen(true)
        return false
      }
      setSpecialty(id)
      persist(done, id)
      if (!demo) {
        queue.current.push({ k: 'spec', v: id })
        persist(done, id)
        flush()
      }
      return true
    },
    [user, done, specialty, demo, persist, flush],
  )

  /* ---- comptes ---- */
  const signUp: Store['signUp'] = async ({ email, password, name, section }) => {
    if (!supabase) return tr('Mode démonstration : utilise « Essayer sans compte ».', 'Demo mode: use "Try without an account".')
    const { lang } = { lang: document.documentElement.lang }
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name, lang, section }, emailRedirectTo: 'https://campus-ict.vercel.app' } })
    if (error) return error.message
    if (!data.session) return tr(
      'Le compte a été créé, mais Supabase exige encore une confirmation par e-mail. Vérifie que « Confirm email » est désactivé dans Authentication > Providers > Email.',
      'The account was created, but Supabase still requires email confirmation. Make sure “Confirm email” is disabled in Authentication > Providers > Email.',
    )
    setAuthOpen(false)
    await pull()
    return null
  }
  const signIn: Store['signIn'] = async (email, password) => {
    if (!supabase) return tr('Mode démonstration : utilise « Essayer sans compte ».', 'Demo mode: use "Try without an account".')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return error.message
    // Load the authoritative profile and chapter permissions before closing the login dialog.
    await pull()
    setAuthOpen(false)
    return null
  }
  const demoStart: Store['demoStart'] = (name, section, admin) => {
    const db = loadDemo()
    const profile: Profile = { id: db.user?.id ?? uid(), name: name.trim() || 'Étudiant', section, role: admin ? 'super_admin' : 'student' }
    db.user = profile
    saveDemo(db)
    setUser(profile)
    setDone(db.done)
    setSpecialty(db.specialty)
    setOpen(new Set(db.open))
    setGrants(db.grants.filter((g) => g.user_id === profile.id))
    setAuthOpen(false)
  }
  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
      setDone({})
      setSpecialty(null)
      try {
        localStorage.removeItem(CACHE)
      } catch {
        /* ignore */
      }
    } else {
      const db = loadDemo()
      db.user = null
      saveDemo(db)
    }
    setUser(null)
  }
  const resetProgress = () => {
    setDone({})
    setSpecialty(null)
    persist({}, null)
    pushToast(tr('Progression remise à zéro', 'Progress reset'))
  }

  const value: Store = useMemo(
    () => ({
      ready, demo, user, isAdmin, done, specialty, open, grants, theme, toasts, authOpen, setAuthOpen,
      toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
      canRead, canReadUe, toggleChapter, chooseSpecialty, signUp, signIn, demoStart, signOut, resetProgress, refreshAccess,
      pushToast, dismissToast,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, demo, user, isAdmin, done, specialty, open, grants, theme, toasts, authOpen, canRead, canReadUe, toggleChapter, chooseSpecialty, refreshAccess],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const v = useContext(Ctx)
  if (!v) throw new Error('StoreProvider manquant')
  return v
}

export { ALL }
