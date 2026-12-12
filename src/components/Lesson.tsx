import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Copy, Lightbulb } from 'lucide-react'
import { useI18n } from '../i18n'
import { Reveal } from './motion'
import { Mermaid } from './Mermaid'
import type { Block, Lesson } from '../lib/lesson'

/** **gras** et `code` dans les textes de cours. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p,
      )}
    </>
  )
}

function CodeBlock({ lang, code, caption }: { lang: string; code: string; caption?: string }) {
  const { tr } = useI18n()
  const [ok, setOk] = useState(false)
  return (
    <figure className="codeblock">
      <div className="codeblock-head">
        <span className="mono">{lang}</span>
        <button
          className="icon-btn"
          onClick={() => {
            navigator.clipboard?.writeText(code).then(() => {
              setOk(true)
              setTimeout(() => setOk(false), 1400)
            })
          }}
          aria-label={tr('Copier', 'Copy')}
        >
          {ok ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function Exercise({ b }: { b: Extract<Block, { t: 'exercise' }> }) {
  const { tr, loc } = useI18n()
  const [hints, setHints] = useState(0)
  const [show, setShow] = useState(false)
  const total = b.hints?.length ?? 0
  const label = [tr('Échauffement', 'Warm-up'), tr('Application', 'Practice'), tr('Défi', 'Challenge')][b.level - 1]
  return (
    <div className="exercise">
      <div className="exercise-head">
        <span className="level" aria-hidden>{[1, 2, 3].map((n) => <i key={n} className={n <= b.level ? 'on' : ''} />)}</span>
        <b>{tr('Exercice', 'Exercise')} · {label}</b>
      </div>
      <p><Rich text={loc(b.prompt)} /></p>
      {b.hints && hints > 0 && (
        <ul className="hints">
          {b.hints.slice(0, hints).map((h, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
              <Lightbulb size={15} /> <Rich text={loc(h)} />
            </motion.li>
          ))}
        </ul>
      )}
      <div className="exercise-actions">
        {hints < total && (
          <button className="btn btn-ghost btn-sm" onClick={() => setHints(hints + 1)}>
            {tr('Un indice', 'A hint')} ({hints}/{total})
          </button>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => setShow((s) => !s)}>
          {show ? tr('Masquer le corrigé', 'Hide the solution') : tr('J’ai essayé : voir le corrigé', 'I tried: show the solution')}
          <ChevronDown size={15} className={show ? 'flip' : ''} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div className="solution" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }}>
            <div className="solution-in">
              <b className="solution-title">{tr('Corrigé', 'Solution')}</b>
              <Blocks blocks={b.solution} nested />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function BlockView({ b, nested }: { b: Block; nested?: boolean }) {
  const { tr, loc, lang } = useI18n()
  let node: ReactNode = null
  switch (b.t) {
    case 'h':
      node = <h3 className="lesson-h">{loc(b.text)}</h3>
      break
    case 'p':
      node = <p><Rich text={loc(b.text)} /></p>
      break
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul'
      node = <Tag className="lesson-list">{b.items.map((it, i) => <li key={i}><Rich text={loc(it)} /></li>)}</Tag>
      break
    }
    case 'def':
      node = (
        <div className="callout def">
          <span className="callout-tag">{tr('Définition', 'Definition')}</span>
          <p><b>{loc(b.term)}</b> : <Rich text={loc(b.text)} /></p>
        </div>
      )
      break
    case 'note':
      node = (
        <div className="callout note">
          <span className="callout-tag">{tr('À noter', 'Note')}</span>
          <p><Rich text={loc(b.text)} /></p>
        </div>
      )
      break
    case 'code':
      node = <CodeBlock lang={b.lang} code={lang === 'en' && b.code_en ? b.code_en : b.code} caption={b.caption ? loc(b.caption) : undefined} />
      break
    case 'diagram':
      node = (
        <figure className="diagram">
          <Mermaid src={loc(b.src)} />
          <figcaption>{loc(b.caption)}</figcaption>
        </figure>
      )
      break
    case 'example':
      node = (
        <div className="example">
          <span className="callout-tag">{tr('Exemple travaillé', 'Worked example')}</span>
          <h4>{loc(b.title)}</h4>
          <Blocks blocks={b.body} nested />
        </div>
      )
      break
    case 'exercise':
      node = <Exercise b={b} />
      break
    case 'recap':
      node = (
        <div className="recap">
          <h4>{tr('À retenir', 'Key takeaways')}</h4>
          <ul>{b.items.map((it, i) => <li key={i}><Check size={16} /> <Rich text={loc(it)} /></li>)}</ul>
        </div>
      )
      break
  }
  return nested ? <div className="nest">{node}</div> : <Reveal y={20}>{node}</Reveal>
}

export function Blocks({ blocks, nested }: { blocks: Block[]; nested?: boolean }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} b={b} nested={nested} />
      ))}
    </>
  )
}

export function LessonView({ lesson }: { lesson: Lesson }) {
  const { tr, loc } = useI18n()
  return (
    <div className="lesson">
      <Reveal>
        <div className="objectives">
          <h4>{tr('Objectifs', 'Objectives')}</h4>
          <ul>{lesson.objectives.map((o, i) => <li key={i}><Rich text={loc(o)} /></li>)}</ul>
        </div>
      </Reveal>
      <Blocks blocks={lesson.blocks} />
    </div>
  )
}
