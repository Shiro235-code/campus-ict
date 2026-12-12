import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ExternalLink, Lock, Shapes } from 'lucide-react'
import { BY_SLUG, chapterId, ueTitle } from '../data/curriculum'
import { loadLesson } from '../data/lessons'
import { OUTLINES, outlineFor } from '../data/outline'
import { docsForChapter, fetchLesson } from '../lib/admin'
import type { DocMeta } from '../lib/demo'
import type { Lesson } from '../lib/lesson'
import { useI18n } from '../i18n'
import { useStore } from '../store'
import { MaskTitle, Reveal } from '../components/motion'
import { LessonView } from '../components/Lesson'
import { DocList } from './UEPage'
import NotFound from './NotFound'

export default function ChapterPage() {
  const { slug = '', n = '1' } = useParams()
  const ue = BY_SLUG[slug]
  const idx = parseInt(n, 10) - 1
  const valid = !!ue && idx >= 0 && idx < ue.chapters.length
  const id = valid ? chapterId(slug, idx) : ''
  const { tr, loc, lang } = useI18n()
  const { user, done, canRead, toggleChapter } = useStore()
  const open = valid && canRead(id)
  const [dbLesson, setDbLesson] = useState<Lesson | null>(null)
  const [fileLesson, setFileLesson] = useState<Lesson | null>(null)
  const [docs, setDocs] = useState<DocMeta[]>([])

  useEffect(() => {
    setDbLesson(null)
    setFileLesson(null)
    setDocs([])
    if (!valid || !open) return
    loadLesson(id).then(setFileLesson).catch(() => setFileLesson(null))
    fetchLesson(id).then(setDbLesson).catch(() => setDbLesson(null))
    docsForChapter(id, slug).then(setDocs).catch(() => setDocs([]))
  }, [id, slug, valid, open])

  if (!valid) return <NotFound />
  const outline = outlineFor(id)
  const lesson = dbLesson ?? fileLesson
  const refs = OUTLINES[slug]?.refs ?? []
  const isDone = !!done[id]
  const prev = idx > 0 ? idx : null
  const next = idx < ue.chapters.length - 1 ? idx + 2 : null

  return (
    <div className="container page chapter">
      <Reveal>
        <Link className="back" to={`/ue/${slug}`}><ArrowLeft size={15} /> {ue.code} · {ueTitle(ue, lang, user?.section)}</Link>
      </Reveal>
      <Reveal><span className="eyebrow mono">{tr('Chapitre', 'Chapter')} {idx + 1}/{ue.chapters.length}</span></Reveal>
      <MaskTitle as="h1" className="h2" lines={[loc(ue.chapters[idx])]} />

      <Reveal>
        <section className="points-card" aria-labelledby="pts">
          <h2 id="pts" className="h4">{tr('Points abordés', 'Topics covered')}</h2>
          {outline ? (
            <ol>
              {outline.points[lang].map((p, i) => (
                <li key={i}><Reveal y={10} delay={Math.min(i, 8) * 0.04}>{p}</Reveal></li>
              ))}
            </ol>
          ) : (
            <p className="muted">{tr('La liste des points abordés de ce chapitre arrive bientôt.', 'The list of topics for this chapter is coming soon.')}</p>
          )}
          {outline && outline.diagrams[lang].length > 0 && (
            <div className="diagram-chips">
              <span className="muted small"><Shapes size={14} /> {tr('Schémas à voir', 'Diagrams to study')}</span>
              {outline.diagrams[lang].map((d, i) => <span className="chip" key={i}>{d}</span>)}
            </div>
          )}
        </section>
      </Reveal>

      {!open ? (
        <Reveal>
          <div className="lock-card">
            <Lock size={26} />
            <h3>{tr('Ce chapitre n’est pas ouvert pour ton compte', 'This chapter is not open for your account')}</h3>
            <p className="muted">{user ? tr('Demande l’accès au super admin : il peut t’ouvrir ce chapitre, toute l’UE ou toute la filière.', 'Ask the super admin for access: they can open this chapter, the whole course or the whole programme.') : tr('Connecte-toi pour voir si ce chapitre t’est ouvert.', 'Sign in to see whether this chapter is open to you.')}</p>
          </div>
        </Reveal>
      ) : (
        <>
          {lesson ? (
            <LessonView lesson={lesson} />
          ) : (
            <Reveal>
              <div className="banner">
                <p>{tr('Le contenu de ce chapitre est en cours de rédaction. Les points ci-dessus indiquent ce qu’il couvrira ; le super admin peut déjà y rattacher des documents.', 'The content of this chapter is being written. The topics above show what it will cover; the super admin can already attach documents to it.')}</p>
              </div>
            </Reveal>
          )}
          {docs.length > 0 && (<><h2 className="h3 mt">{tr('Documents du chapitre', 'Chapter documents')}</h2><DocList docs={docs} /></>)}
          {refs.length > 0 && (
            <>
              <h2 className="h3 mt">{tr('Pour approfondir', 'Dig deeper')}</h2>
              <ul className="refs">
                {refs.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer"><b>{r.title}</b> <ExternalLink size={13} /></a>
                    <span className="muted small">{r[lang]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      <div className="chapter-bar">
        {prev ? <Link className="btn btn-ghost btn-sm" to={`/ue/${slug}/${prev}`}><ArrowLeft size={16} /> {tr('Précédent', 'Previous')}</Link> : <span />}
        {open && (
          <button className={`btn btn-sm ${isDone ? 'btn-done' : 'btn-primary'}`} onClick={() => toggleChapter(id)}>
            <Check size={16} /> {isDone ? tr('Chapitre terminé', 'Chapter done') : tr('Marquer comme terminé', 'Mark as done')}
          </button>
        )}
        {next ? <Link className="btn btn-ghost btn-sm" to={`/ue/${slug}/${next}`}>{tr('Suivant', 'Next')} <ArrowRight size={16} /></Link> : <span />}
      </div>
      {open && <p className="muted small center">{tr('Les quiz automatiques arrivent : en attendant, tu marques toi-même un chapitre terminé.', 'Automatic quizzes are coming: meanwhile you mark a chapter as done yourself.')}</p>}
    </div>
  )
}
