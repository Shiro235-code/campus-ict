import { supabase } from './supabase'
import { loadDemo, saveDemo, uid, type AdminUser, type DocKind, type DocMeta, type Grant, type LogEntry, type Role } from './demo'
import type { Lesson } from './lesson'

export const MAX_FILE_MB = 50
export const ACCEPT = '.pdf,.docx,.pptx,.png,.jpg,.jpeg,.svg,.md,.txt'

const BUCKET = 'documents'
const err = (e: { message: string } | null) => (e ? e.message : null)

async function log(action: string, target: string) {
  if (!supabase) {
    const db = loadDemo()
    db.log.unshift({ id: uid(), action, target, created_at: new Date().toISOString() })
    db.log = db.log.slice(0, 200)
    saveDemo(db)
    return
  }
  const { data } = await supabase.auth.getUser()
  await supabase.from('admin_log').insert({ actor: data.user?.id, action, target })
}

/* ---------- utilisateurs et droits ---------- */

export async function listUsers(): Promise<AdminUser[]> {
  if (!supabase) return loadDemo().users
  const [{ data: profs }, { data: counts }] = await Promise.all([
    supabase.from('profiles').select('id, full_name, email, section, role, suspended, created_at').order('created_at'),
    supabase.rpc('admin_progress_counts'),
  ])
  const n = new Map<string, number>((counts ?? []).map((c: { user_id: string; n: number }) => [c.user_id, Number(c.n)]))
  return (profs ?? []).map((p) => ({
    id: p.id,
    name: p.full_name ?? '',
    email: p.email ?? undefined,
    section: p.section,
    role: p.role,
    suspended: p.suspended,
    createdAt: p.created_at,
    doneCount: n.get(p.id) ?? 0,
  }))
}

export async function listGrants(): Promise<Grant[]> {
  if (!supabase) return loadDemo().grants
  const { data } = await supabase.from('access_grant').select('id, user_id, scope, ref')
  return (data ?? []) as Grant[]
}

export async function grantAccess(userId: string, scope: Grant['scope'], ref: string | null): Promise<string | null> {
  if (!supabase) {
    const db = loadDemo()
    if (!db.grants.some((g) => g.user_id === userId && g.scope === scope && g.ref === ref))
      db.grants.push({ id: uid(), user_id: userId, scope, ref })
    saveDemo(db)
  } else {
    const { error } = await supabase.from('access_grant').insert({ user_id: userId, scope, ref })
    if (error && !error.message.includes('duplicate')) return error.message
  }
  await log('grant', `${userId}:${scope}:${ref ?? '*'}`)
  return null
}

export async function revokeAccess(g: Grant): Promise<string | null> {
  if (!supabase) {
    const db = loadDemo()
    db.grants = db.grants.filter((x) => x.id !== g.id)
    saveDemo(db)
  } else {
    const { error } = await supabase.from('access_grant').delete().eq('id', g.id)
    if (error) return error.message
  }
  await log('revoke', `${g.user_id}:${g.scope}:${g.ref ?? '*'}`)
  return null
}

export async function setRole(userId: string, role: Role): Promise<string | null> {
  if (role !== 'student') return 'Le rôle Super Admin est réservé au processus de vérification du compte propriétaire.'
  if (!supabase) return 'La gestion des rôles est indisponible en mode démonstration.'
  const { error } = await supabase.rpc('admin_set_role', { target: userId, new_role: 'student' })
  if (error) return error.message
  await log('role', `${userId}:student`)
  return null
}

export async function setSuspended(userId: string, suspended: boolean): Promise<string | null> {
  if (!supabase) {
    const db = loadDemo()
    db.users = db.users.map((u) => (u.id === userId ? { ...u, suspended } : u))
    saveDemo(db)
  } else {
    const { error } = await supabase.rpc('admin_set_suspended', { target: userId, value: suspended })
    if (error) return error.message
  }
  await log(suspended ? 'suspend' : 'unsuspend', userId)
  return null
}

/* ---------- chapitres ouverts à tous ---------- */

export async function setChapterOpen(ids: string[], open: boolean): Promise<string | null> {
  if (!supabase) {
    const db = loadDemo()
    const s = new Set(db.open)
    ids.forEach((i) => (open ? s.add(i) : s.delete(i)))
    db.open = [...s]
    saveDemo(db)
  } else if (open) {
    const { error } = await supabase.from('chapter_open').upsert(ids.map((chapter_id) => ({ chapter_id })))
    if (error) return error.message
  } else {
    const { error } = await supabase.from('chapter_open').delete().in('chapter_id', ids)
    if (error) return error.message
  }
  await log(open ? 'open' : 'close', ids.length === 1 ? ids[0] : `${ids.length} chapitres`)
  return null
}

/* ---------- documents ---------- */

export async function listDocs(): Promise<DocMeta[]> {
  if (!supabase) return loadDemo().docs
  const { data } = await supabase.from('document').select('*').order('created_at', { ascending: false })
  return (data ?? []) as DocMeta[]
}

export interface UploadMeta {
  ue_slug: string
  chapter_id: string | null
  kind: DocKind
  lang: DocMeta['lang']
  title: string
  visibility: DocMeta['visibility']
}

const memoryFiles = new Map<string, string>() // démo : fichiers gardés dans l'onglet seulement
const safe = (n: string) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_')

export async function uploadDoc(file: File, meta: UploadMeta, replace?: DocMeta): Promise<string | null> {
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `Fichier trop gros (maximum ${MAX_FILE_MB} Mo).`
  const path = `${meta.ue_slug}/${meta.chapter_id ?? 'ue'}/${Date.now()}-${safe(file.name)}`
  if (!supabase) {
    const db = loadDemo()
    memoryFiles.set(path, URL.createObjectURL(file))
    const row: DocMeta = {
      id: replace?.id ?? uid(),
      ...meta,
      storage_path: path,
      mime: file.type,
      size_bytes: file.size,
      version: (replace?.version ?? 0) + 1,
      created_at: new Date().toISOString(),
    }
    db.docs = replace ? db.docs.map((d) => (d.id === replace.id ? row : d)) : [row, ...db.docs]
    saveDemo(db)
  } else {
    const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined })
    if (up.error) return up.error.message
    if (replace) {
      await supabase.from('document_version').insert({
        document_id: replace.id,
        version: replace.version,
        storage_path: replace.storage_path,
      })
      const { error } = await supabase
        .from('document')
        .update({ ...meta, storage_path: path, mime: file.type, size_bytes: file.size, version: replace.version + 1 })
        .eq('id', replace.id)
      if (error) return error.message
    } else {
      const { data: u } = await supabase.auth.getUser()
      const { error } = await supabase
        .from('document')
        .insert({ ...meta, storage_path: path, mime: file.type, size_bytes: file.size, uploaded_by: u.user?.id })
      if (error) return error.message
    }
  }
  await log(replace ? 'doc-replace' : 'doc-upload', meta.title)
  return null
}

export async function removeDoc(d: DocMeta): Promise<string | null> {
  if (!supabase) {
    const db = loadDemo()
    db.docs = db.docs.filter((x) => x.id !== d.id)
    saveDemo(db)
  } else {
    await supabase.storage.from(BUCKET).remove([d.storage_path])
    const { error } = await supabase.from('document').delete().eq('id', d.id)
    if (error) return error.message
  }
  await log('doc-delete', d.title)
  return null
}

/** Documents lisibles pour un chapitre (RLS côté Supabase ; filtre local en démo). */
export async function docsForChapter(chapterId: string, ueSlug: string): Promise<DocMeta[]> {
  if (!supabase) {
    return loadDemo().docs.filter((d) => d.visibility === 'visible' && (d.chapter_id === chapterId || (d.chapter_id === null && d.ue_slug === ueSlug)))
  }
  const { data } = await supabase
    .from('document')
    .select('*')
    .eq('ue_slug', ueSlug)
    .eq('visibility', 'visible')
    .or(`chapter_id.eq.${chapterId},chapter_id.is.null`)
  return (data ?? []) as DocMeta[]
}

export async function docUrl(d: DocMeta): Promise<string | null> {
  if (!supabase) return memoryFiles.get(d.storage_path) ?? null
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(d.storage_path, 300)
  return data?.signedUrl ?? null
}

/* ---------- cours importés (JSON) ---------- */

export async function saveLesson(chapterId: string, lesson: Lesson, publish: boolean): Promise<string | null> {
  if (!supabase) {
    const db = loadDemo()
    db.lessons[chapterId] = lesson
    saveDemo(db)
  } else {
    const { error } = await supabase
      .from('lesson')
      .upsert({ chapter_id: chapterId, blocks: lesson, status: publish ? 'published' : 'draft', updated_at: new Date().toISOString() })
    if (error) return error.message
  }
  await log(publish ? 'lesson-publish' : 'lesson-draft', chapterId)
  return null
}

export async function fetchLesson(chapterId: string): Promise<Lesson | null> {
  if (!supabase) return loadDemo().lessons[chapterId] ?? null
  const { data } = await supabase.from('lesson').select('blocks').eq('chapter_id', chapterId).eq('status', 'published').maybeSingle()
  return (data?.blocks as Lesson | undefined) ?? null
}

export async function listLog(): Promise<LogEntry[]> {
  if (!supabase) return loadDemo().log
  const { data } = await supabase.from('admin_log').select('id, action, target, created_at').order('created_at', { ascending: false }).limit(100)
  return (data ?? []) as LogEntry[]
}

export { err }
