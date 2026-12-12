import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, ExternalLink, FileDown, Lock } from 'lucide-react'
import { BY_SLUG, chapterId, ueTitle } from '../data/curriculum'
import { OUTLINES, outlineFor } from '../data/outline'
import { ueStat } from '../lib/progress'
import { docsForChapter, docUrl } from '../lib/admin'
import type { DocMeta } from '../lib/demo'
import { useI18n } from '../i18n'
import { useStore } from '../store'
import { MaskTitle, Reveal, Ring, SegmentBar } from '../components/motion'
import NotFound from './NotFound'

export function DocList({ docs }: { docs: DocMeta[] }) {
  const { tr } = useI18n()
  if (!docs.length) return null
  const open = async (d: DocMeta) => {
    const url = await docUrl(d)
    if (url) window.open(url, '_blank', 'noopener')
  }
  return (
    <ul className="doc-list">
      {docs.map((d) => (
        <li key={d.id}>
          <FileDown size={17} />
          <div><b>{d.title}</b><span className="muted small">{d.kind.toUpperCase()} · {d.lang === 'any' ? tr('FR/EN', 'FR/EN') : d.lang.toUpperCase()} · {Math.max(1, Math.round(d.size_bytes / 1024))} Ko</span></div>
          <button className="btn btn-ghost btn-sm" onClick={() => open(d)}>{tr('Ouvrir', 'Open')}</button>
        </li>
      ))}
    </ul>
  )
}

export default function UEPage() {
  const { slug = '' } = useParams()
  const ue = BY_SLUG[slug]
  const { tr, loc, lang } = useI18n()
  const { user, done, canRead } = useStore()
  const [docs, setDocs] = useState<DocMeta[]>([])
  useEffect(() => {
    if (ue && user) docsForChapter('__ue__', ue.slug).then(setDocs).catch(() => setDocs([]))
  }, [ue, user])
  if (!ue) return <NotFound />
  const s = ueStat(ue, done)
  const refs = OUTLINES[ue.slug]?.refs ?? []
  return (
    <div className="container page">
      <Reveal><span className="eyebrow mono">{ue.code} · {ue.tech}</span></Reveal>
      <MaskTitle as="h1" className="h2" lines={[ueTitle(ue, lang, user?.section)]} />
      <Reveal>
        <div className="ue-head">
          <Ring value={s.score} size={110} color={s.validated ? 'var(--mint)' : 'var(--gold)'}><b>{s.score}%</b></Ring>
          <div>
            <p className="lead">{loc(ue.blurb)}</p>
            <SegmentBar total={s.total} done={s.done} />
            <p className="muted small">{s.done}/{s.total} {tr('chapitres validés', 'chapters validated')}{s.validated ? ' · ' + tr('UE validée', 'course validated') : ''}</p>
          </div>
        </div>
      </Reveal>

      <h2 className="h3 mt">{tr('Chapitres', 'Chapters')}</h2>
      <ol className="ch-list">
        {ue.chapters.map((c, i) => {
          const id = chapterId(ue.slug, i)
          const open = canRead(id)
          const pts = outlineFor(id)?.points[lang].length
          return (
            <li key={id}>
              <Reveal y={14} delay={Math.min(i, 6) * 0.03}>
                <Link to={`/ue/${ue.slug}/${i + 1}`} className={`ch-row ${open ? '' : 'locked'} ${done[id] ? 'done' : ''}`}>
                  <span className="n mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="t">{loc(c)}{pts ? <small className="muted"> · {pts} {tr('points', 'topics')}</small> : null}</span>
                  <span className="st">{done[id] ? <Check size={16} /> : !open ? <Lock size={15} /> : null}</span>
                </Link>
              </Reveal>
            </li>
          )
        })}
      </ol>

      {docs.length > 0 && (<><h2 className="h3 mt">{tr('Documents de l’UE', 'Course documents')}</h2><DocList docs={docs} /></>)}

      {refs.length > 0 && (
        <>
          <h2 className="h3 mt">{tr('Sources de référence', 'Reference sources')}</h2>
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
    </div>
  )
}
