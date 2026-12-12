import { ALL, chapterId, type Section, type SpecialtyId } from '../data/curriculum'
import type { Done } from './progress'
import type { Lesson } from './lesson'

export type Role = 'student' | 'super_admin'
export interface Profile {
  id: string
  name: string
  section: Section | null
  role: Role
  email?: string
  suspended?: boolean
}
export interface Grant {
  id: string
  user_id: string
  scope: 'all' | 'ue' | 'chapter'
  ref: string | null
}
export interface AdminUser extends Profile {
  createdAt: string
  doneCount: number
}
export type DocKind = 'course' | 'td' | 'tp' | 'corrige' | 'exam'
export interface DocMeta {
  id: string
  ue_slug: string
  chapter_id: string | null
  kind: DocKind
  lang: 'fr' | 'en' | 'any'
  title: string
  visibility: 'visible' | 'source'
  storage_path: string
  mime: string
  size_bytes: number
  version: number
  created_at: string
}
export interface LogEntry {
  id: string
  action: string
  target: string
  created_at: string
}

export interface DemoDB {
  user: Profile | null
  done: Done
  specialty: SpecialtyId | null
  open: string[]
  grants: Grant[]
  users: AdminUser[]
  docs: DocMeta[]
  lessons: Record<string, Lesson>
  log: LogEntry[]
}

const KEY = 'campus.demo.v1'
export const allChapterIds = (): string[] =>
  ALL.flatMap((ue) => ue.chapters.map((_, i) => chapterId(ue.slug, i)))

const fresh = (): DemoDB => ({
  user: null,
  done: {},
  specialty: null,
  open: allChapterIds(),
  grants: [],
  users: [
    { id: 'demo-a', name: 'Étudiant exemple A', section: 'francophone', role: 'student', createdAt: new Date().toISOString(), doneCount: 18 },
    { id: 'demo-b', name: 'Étudiant exemple B', section: 'anglophone', role: 'student', createdAt: new Date().toISOString(), doneCount: 42 },
    { id: 'demo-c', name: 'Étudiant exemple C', section: 'francophone', role: 'student', createdAt: new Date().toISOString(), doneCount: 3 },
  ],
  docs: [],
  lessons: {},
  log: [],
})

let cache: DemoDB | null = null

export function loadDemo(): DemoDB {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      cache = { ...fresh(), ...(JSON.parse(raw) as Partial<DemoDB>) }
      return cache
    }
  } catch {
    /* stockage indisponible : on garde la mémoire seule */
  }
  cache = fresh()
  return cache
}

export function saveDemo(db: DemoDB = loadDemo()) {
  cache = db
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* ignore */
  }
}

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2))
