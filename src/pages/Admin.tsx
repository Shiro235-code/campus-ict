import { useCallback, useEffect, useState, type DragEvent, type ReactNode } from 'react'
import { Download, FileUp, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react'
import { ALL, BY_SLUG, chapterId } from '../data/curriculum'
import {
  ACCEPT, MAX_FILE_MB, docUrl, grantAccess, listDocs, listGrants, listLog, listUsers, removeDoc, revokeAccess,
  saveLesson, setChapterOpen, setRole, setSuspended, uploadDoc, type UploadMeta,
} from '../lib/admin'
import type { AdminUser, DocKind, DocMeta, Grant, LogEntry } from '../lib/demo'
import { validateLesson } from '../lib/lesson'
import { useI18n } from '../i18n'
import { useStore } from '../store'
import { Reveal } from '../components/motion'

function useLoad<T>(fn: () => Promise<T>, init: T): [T, () => void] {
  const [data, setData] = useState<T>(init)
  const load = useCallback(() => {
    fn().then(setData).catch(() => undefined)
  }, [fn])
  useEffect(load, [load])
  return [data, load]
}

const TABS = ['users', 'docs', 'chapters', 'lessons', 'log'] as const
type Tab = (typeof TABS)[number]

function UeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { loc } = useI18n()
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {ALL.map((u) => <option key={u.slug} value={u.slug}>{u.code} · {loc(u.title)}</option>)}
    </select>
  )
}
function ChapterSelect({ ue, value, onChange, allowUe }: { ue: string; value: string; onChange: (v: string) => void; allowUe?: string }) {
  const { loc, tr } = useI18n()
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {allowUe && <option value="">{allowUe}</option>}
      {BY_SLUG[ue].chapters.map((c, i) => <option key={i} value={chapterId(ue, i)}>{String(i + 1).padStart(2, '0')} · {loc(c)}</option>)}
      {!BY_SLUG[ue].chapters.length && <option>{tr('—', '—')}</option>}
    </select>
  )
}

function Msg({ m }: { m: string | null }) {
  return m ? <p className="form-msg">{m}</p> : null
}

/* ---------------- utilisateurs et droits ---------------- */
function UsersTab() {
  const { tr, loc, lang } = useI18n()
  const { user: me, refreshAccess, pushToast } = useStore()
  const [users, reloadU] = useLoad(listUsers, [] as AdminUser[])
  const [grants, reloadG] = useLoad(listGrants, [] as Grant[])
  const [sel, setSel] = useState<string | null>(null)
  const [scope, setScope] = useState<Grant['scope']>('ue')
  const [ue, setUe] = useState('ict205')
  const [ch, setCh] = useState(chapterId('ict205', 0))
  const [msg, setMsg] = useState<string | null>(null)
  const u = users.find((x) => x.id === sel)
  const mine = grants.filter((g) => g.user_id === sel)
  const reload = () => { reloadU(); reloadG(); refreshAccess() }
  const label = (g: Grant) => g.scope === 'all' ? tr('Toute la filière', 'Whole programme') : g.scope === 'ue' ? BY_SLUG[g.ref ?? '']?.code ?? g.ref : g.ref
  const run = async (p: Promise<string | null>, ok: string) => {
    const e = await p
    setMsg(e)
    if (!e) pushToast(ok)
    reload()
  }
  return (
    <div className="admin-split">
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>{tr('Nom', 'Name')}</th><th>{tr('Rôle', 'Role')}</th><th>{tr('Chapitres', 'Chapters')}</th><th /></tr></thead>
          <tbody>
            {users.map((x) => (
              <tr key={x.id} className={sel === x.id ? 'sel' : ''} onClick={() => setSel(x.id)}>
                <td><b>{x.name || x.email}</b><span className="muted small">{x.email}{x.section ? ` · ${x.section}` : ''}</span></td>
                <td><span className={`pill ${x.role === 'super_admin' ? 'gold' : ''}`}>{x.role === 'super_admin' ? 'Super admin' : tr('Étudiant', 'Student')}</span>{x.suspended && <span className="pill red">{tr('Suspendu', 'Suspended')}</span>}</td>
                <td className="mono">{x.doneCount}</td>
                <td><button className="btn btn-ghost btn-sm" onClick={() => setSel(x.id)}>{tr('Droits', 'Rights')}</button></td>
              </tr>
            ))}
            {!users.length && <tr><td colSpan={4} className="muted">{tr('Aucun utilisateur pour l’instant.', 'No users yet.')}</td></tr>}
          </tbody>
        </table>
      </div>
      <aside className="card side">
        {!u ? <p className="muted">{tr('Choisis un utilisateur pour gérer ses droits.', 'Pick a user to manage their rights.')}</p> : (
          <>
            <h3>{u.name || u.email}</h3>
            <p className="muted small">{tr('Inscrit le', 'Joined')} {new Date(u.createdAt).toLocaleDateString(lang)}</p>
            <h4>{tr('Accès accordés', 'Granted access')}</h4>
            <div className="chips">
              {mine.length === 0 && <span className="muted small">{tr('Aucun : seulement les chapitres ouverts à tous.', 'None: only the chapters open to everyone.')}</span>}
              {mine.map((g) => (
                <span className="chip removable" key={g.id}>{label(g)}<button aria-label={tr('Retirer', 'Remove')} onClick={() => run(revokeAccess(g), tr('Accès retiré', 'Access removed'))}>×</button></span>
              ))}
            </div>
            <div className="grant-form">
              <select value={scope} onChange={(e) => setScope(e.target.value as Grant['scope'])}>
                <option value="all">{tr('Toute la filière', 'Whole programme')}</option>
                <option value="ue">{tr('Une UE', 'One course')}</option>
                <option value="chapter">{tr('Un chapitre', 'One chapter')}</option>
              </select>
              {scope !== 'all' && <UeSelect value={ue} onChange={(v) => { setUe(v); setCh(chapterId(v, 0)) }} />}
              {scope === 'chapter' && <ChapterSelect ue={ue} value={ch} onChange={setCh} />}
              <button className="btn btn-primary btn-sm" onClick={() => run(grantAccess(u.id, scope, scope === 'all' ? null : scope === 'ue' ? ue : ch), tr('Accès accordé', 'Access granted'))}>
                {tr('Accorder', 'Grant')}
              </button>
            </div>
            <Msg m={msg} />
            {u.id !== me?.id && (
              <div className="side-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => run(setRole(u.id, u.role === 'super_admin' ? 'student' : 'super_admin'), tr('Rôle modifié', 'Role updated'))}>
                  <ShieldCheck size={15} /> {u.role === 'super_admin' ? tr('Retirer super admin', 'Remove super admin') : tr('Nommer super admin', 'Make super admin')}
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => run(setSuspended(u.id, !u.suspended), tr('Compte mis à jour', 'Account updated'))}>
                  {u.suspended ? tr('Réactiver le compte', 'Reactivate account') : tr('Suspendre le compte', 'Suspend account')}
                </button>
              </div>
            )}
            <p className="muted small">{loc({ fr: 'Chaque action est inscrite au journal.', en: 'Every action is written to the log.' })}</p>
          </>
        )}
      </aside>
    </div>
  )
}

/* ---------------- documents ---------------- */
const KINDS: DocKind[] = ['course', 'td', 'tp', 'corrige', 'exam']

function DocsTab() {
  const { tr, loc } = useI18n()
  const { pushToast } = useStore()
  const [docs, reload] = useLoad(listDocs, [] as DocMeta[])
  const [file, setFile] = useState<File | null>(null)
  const [ue, setUe] = useState('ict205')
  const [ch, setCh] = useState('')
  const [kind, setKind] = useState<DocKind>('course')
  const [lang, setLang] = useState<'fr' | 'en' | 'any'>('fr')
  const [visibility, setVisibility] = useState<'visible' | 'source'>('visible')
  const [title, setTitle] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const kindLabel: Record<DocKind, string> = { course: tr('Support de cours', 'Course material'), td: 'TD', tp: 'TP', corrige: tr('Corrigé', 'Solution'), exam: tr('Épreuve', 'Exam') }

  const pick = (f: File | undefined) => {
    if (!f) return
    setFile(f)
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ''))
  }
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]) }
  const meta = (): UploadMeta => ({ ue_slug: ue, chapter_id: ch || null, kind, lang, title: title || file?.name || '', visibility })
  const send = async (replace?: DocMeta, f?: File) => {
    const target = f ?? file
    if (!target) return
    setBusy(true)
    const e = await uploadDoc(target, replace ? { ...meta(), ue_slug: replace.ue_slug, chapter_id: replace.chapter_id, kind: replace.kind, lang: replace.lang, title: replace.title, visibility: replace.visibility } : meta(), replace)
    setBusy(false)
    setMsg(e)
    if (!e) { pushToast(replace ? tr('Document remplacé', 'Document replaced') : tr('Document importé', 'Document uploaded')); setFile(null); setTitle('') ; reload() }
  }
  const open = async (d: DocMeta) => { const u = await docUrl(d); if (u) window.open(u, '_blank', 'noopener') }

  return (
    <>
      <div className="card form-card">
        <label className={`drop ${over ? 'over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
          <FileUp size={26} />
          <b>{file ? file.name : tr('Dépose un fichier ici ou clique pour choisir', 'Drop a file here or click to choose')}</b>
          <span className="muted small">PDF, Word, PowerPoint, PNG, JPG, SVG, Markdown · {tr('maximum', 'max')} {MAX_FILE_MB} Mo</span>
          <input type="file" accept={ACCEPT} onChange={(e) => pick(e.target.files?.[0])} hidden />
        </label>
        <div className="form-grid">
          <label className="field"><span>{tr('Titre', 'Title')}</span><input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field"><span>UE</span><UeSelect value={ue} onChange={(v) => { setUe(v); setCh('') }} /></label>
          <label className="field"><span>{tr('Chapitre', 'Chapter')}</span><ChapterSelect ue={ue} value={ch} onChange={setCh} allowUe={tr('Toute l’UE', 'Whole course')} /></label>
          <label className="field"><span>{tr('Type', 'Type')}</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as DocKind)}>{KINDS.map((k) => <option key={k} value={k}>{kindLabel[k]}</option>)}</select></label>
          <label className="field"><span>{tr('Langue', 'Language')}</span>
            <select value={lang} onChange={(e) => setLang(e.target.value as 'fr' | 'en' | 'any')}><option value="fr">Français</option><option value="en">English</option><option value="any">FR + EN</option></select></label>
          <label className="field"><span>{tr('Visibilité', 'Visibility')}</span>
            <select value={visibility} onChange={(e) => setVisibility(e.target.value as 'visible' | 'source')}><option value="visible">{tr('Visible (téléchargeable)', 'Visible (downloadable)')}</option><option value="source">{tr('Source (pour rédiger)', 'Source (for writing)')}</option></select></label>
        </div>
        <Msg m={msg} />
        <button className="btn btn-primary" disabled={!file || busy} onClick={() => send()}>{busy ? tr('Envoi…', 'Uploading…') : tr('Importer', 'Upload')}</button>
      </div>

      <div className="table-wrap mt">
        <table className="table">
          <thead><tr><th>{tr('Document', 'Document')}</th><th>UE</th><th>{tr('Rattaché à', 'Attached to')}</th><th>v</th><th /></tr></thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id}>
                <td><b>{d.title}</b><span className="muted small">{kindLabel[d.kind]} · {d.lang.toUpperCase()} · {d.visibility === 'visible' ? tr('visible', 'visible') : tr('source', 'source')}</span></td>
                <td className="mono">{BY_SLUG[d.ue_slug]?.code}</td>
                <td className="small">{d.chapter_id ? loc(BY_SLUG[d.ue_slug].chapters[parseInt(d.chapter_id.split('-')[1], 10) - 1]) : tr('Toute l’UE', 'Whole course')}</td>
                <td className="mono">{d.version}</td>
                <td className="row-actions">
                  <button className="icon-btn" aria-label={tr('Télécharger', 'Download')} onClick={() => open(d)}><Download size={16} /></button>
                  <label className="icon-btn" aria-label={tr('Remplacer', 'Replace')}><RefreshCw size={16} /><input type="file" accept={ACCEPT} hidden onChange={(e) => e.target.files?.[0] && send(d, e.target.files[0])} /></label>
                  <button className="icon-btn danger" aria-label={tr('Supprimer', 'Delete')} onClick={() => confirm(tr('Supprimer ce document ?', 'Delete this document?')) && removeDoc(d).then(reload)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {!docs.length && <tr><td colSpan={5} className="muted">{tr('Aucun document importé.', 'No documents uploaded.')}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------------- chapitres ouverts à tous ---------------- */
function ChaptersTab() {
  const { tr, loc } = useI18n()
  const { open, refreshAccess } = useStore()
  const toggle = async (ids: string[], on: boolean) => { await setChapterOpen(ids, on); refreshAccess() }
  return (
    <div className="stack">
      <p className="muted">{tr('Un chapitre « ouvert à tous » est lisible par tout compte, même sans accès accordé. Tout le reste demande ton accord.', 'A chapter “open to everyone” can be read by any account, even without granted access. Everything else needs your approval.')}</p>
      {ALL.map((ue) => {
        const ids = ue.chapters.map((_, i) => chapterId(ue.slug, i))
        const n = ids.filter((i) => open.has(i)).length
        return (
          <details key={ue.slug} className="card acc">
            <summary><b className="mono">{ue.code}</b> {loc(ue.title)} <span className="pill">{n}/{ids.length}</span></summary>
            <div className="acc-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => toggle(ids, true)}>{tr('Tout ouvrir', 'Open all')}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => toggle(ids, false)}>{tr('Tout fermer', 'Close all')}</button>
            </div>
            <ul className="check-list">
              {ue.chapters.map((c, i) => (
                <li key={ids[i]}>
                  <label className="check"><input type="checkbox" checked={open.has(ids[i])} onChange={(e) => toggle([ids[i]], e.target.checked)} /><span>{String(i + 1).padStart(2, '0')} · {loc(c)}</span></label>
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </div>
  )
}

/* ---------------- cours importés ---------------- */
const TEMPLATE = {
  objectives: [{ fr: 'Ce que tu sauras faire', en: 'What you will be able to do' }],
  blocks: [
    { t: 'h', text: { fr: 'Première section', en: 'First section' } },
    { t: 'p', text: { fr: 'Un **paragraphe** avec du `code`.', en: 'A **paragraph** with `code`.' } },
    { t: 'diagram', src: { fr: 'flowchart LR\n  A["Début"] --> B["Fin"]', en: 'flowchart LR\n  A["Start"] --> B["End"]' }, caption: { fr: 'Un schéma Mermaid.', en: 'A Mermaid diagram.' } },
    { t: 'exercise', level: 1, prompt: { fr: 'Une question ?', en: 'A question?' }, hints: [{ fr: 'Un indice.', en: 'A hint.' }], solution: [{ t: 'p', text: { fr: 'La réponse.', en: 'The answer.' } }] },
    { t: 'recap', items: [{ fr: 'Point clé', en: 'Key point' }] },
  ],
}

function LessonsTab() {
  const { tr } = useI18n()
  const { pushToast } = useStore()
  const [ue, setUe] = useState('ict205')
  const [ch, setCh] = useState(chapterId('ict205', 0))
  const [text, setText] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const save = async (publish: boolean) => {
    let json: unknown
    try { json = JSON.parse(text) } catch (e) { return setMsg(tr('JSON invalide : ', 'Invalid JSON: ') + (e as Error).message) }
    const v = validateLesson(json)
    if (!v.ok) return setMsg(v.error)
    const e = await saveLesson(ch, v.lesson, publish)
    setMsg(e)
    if (!e) pushToast(publish ? tr('Cours publié', 'Lesson published') : tr('Brouillon enregistré', 'Draft saved'))
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(TEMPLATE, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'modele-cours.json'; a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="card form-card">
      <p className="muted">{tr('Importe un cours au format JSON (titres, paragraphes, schémas Mermaid, exemples, exercices corrigés). Le fichier est vérifié avant l’enregistrement.', 'Import a lesson as JSON (headings, paragraphs, Mermaid diagrams, examples, solved exercises). The file is checked before saving.')}</p>
      <div className="form-grid">
        <label className="field"><span>UE</span><UeSelect value={ue} onChange={(v) => { setUe(v); setCh(chapterId(v, 0)) }} /></label>
        <label className="field"><span>{tr('Chapitre', 'Chapter')}</span><ChapterSelect ue={ue} value={ch} onChange={setCh} /></label>
      </div>
      <div className="row-actions">
        <label className="btn btn-ghost btn-sm">{tr('Choisir un fichier .json', 'Choose a .json file')}<input type="file" accept=".json,application/json" hidden onChange={(e) => e.target.files?.[0]?.text().then(setText)} /></label>
        <button className="btn btn-ghost btn-sm" onClick={download}><Download size={15} /> {tr('Télécharger un modèle', 'Download a template')}</button>
      </div>
      <textarea className="json" rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder='{ "objectives": [...], "blocks": [...] }' spellCheck={false} />
      <Msg m={msg} />
      <div className="row-actions">
        <button className="btn btn-ghost" disabled={!text} onClick={() => save(false)}>{tr('Enregistrer en brouillon', 'Save as draft')}</button>
        <button className="btn btn-primary" disabled={!text} onClick={() => save(true)}>{tr('Publier', 'Publish')}</button>
      </div>
    </div>
  )
}

/* ---------------- journal ---------------- */
function LogTab() {
  const { tr, lang } = useI18n()
  const [log, reload] = useLoad(listLog, [] as LogEntry[])
  return (
    <div className="table-wrap">
      <div className="row-actions"><button className="btn btn-ghost btn-sm" onClick={reload}><RefreshCw size={15} /> {tr('Actualiser', 'Refresh')}</button></div>
      <table className="table">
        <thead><tr><th>{tr('Quand', 'When')}</th><th>{tr('Action', 'Action')}</th><th>{tr('Sur quoi', 'On what')}</th></tr></thead>
        <tbody>
          {log.map((l) => <tr key={l.id}><td className="small">{new Date(l.created_at).toLocaleString(lang)}</td><td className="mono">{l.action}</td><td className="small">{l.target}</td></tr>)}
          {!log.length && <tr><td colSpan={3} className="muted">{tr('Rien pour l’instant.', 'Nothing yet.')}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export default function Admin() {
  const { tr } = useI18n()
  const { user, isAdmin, demo, setAuthOpen } = useStore()
  const [tab, setTab] = useState<Tab>('users')
  const names: Record<Tab, string> = {
    users: tr('Utilisateurs et droits', 'Users and rights'), docs: tr('Documents', 'Documents'),
    chapters: tr('Chapitres ouverts', 'Open chapters'), lessons: tr('Cours (JSON)', 'Lessons (JSON)'), log: tr('Journal', 'Log'),
  }
  let body: ReactNode
  if (!user) body = (<div className="lock-card"><h3>{tr('Connexion requise', 'Sign-in required')}</h3><button className="btn btn-primary" onClick={() => setAuthOpen(true)}>{tr('Se connecter', 'Sign in')}</button></div>)
  else if (!isAdmin) body = (<div className="lock-card"><ShieldCheck size={26} /><h3>{tr('Espace réservé au super admin', 'Space reserved for the super admin')}</h3></div>)
  else body = (
    <>
      <div className="tabs" role="tablist">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{names[t]}</button>)}
      </div>
      {demo && <div className="banner"><p>{tr('Aperçu de démonstration : les données restent sur cet appareil et les utilisateurs listés sont des exemples. Avec Supabase, ce sont les vrais comptes.', 'Demo preview: data stays on this device and the listed users are examples. With Supabase, these are the real accounts.')}</p></div>}
      {tab === 'users' && <UsersTab />}
      {tab === 'docs' && <DocsTab />}
      {tab === 'chapters' && <ChaptersTab />}
      {tab === 'lessons' && <LessonsTab />}
      {tab === 'log' && <LogTab />}
    </>
  )
  return (
    <div className="container page admin">
      <Reveal><span className="eyebrow">{tr('Super admin', 'Super admin')}</span></Reveal>
      <h1 className="h2">{tr('Administration', 'Administration')}</h1>
      {body}
    </div>
  )
}
