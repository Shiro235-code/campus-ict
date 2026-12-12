import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { PROGRAMS, type Program } from '../data/traces'
import { useI18n } from '../i18n'

const NODES = ['PC-A', 'Switch', 'Routeur', 'PC-B']

function NetworkView({ hop, dir }: { hop: number; dir: 'req' | 'rep' }) {
  const xs = [70, 210, 350, 490]
  return (
    <svg className="net" viewBox="0 0 560 150" role="img" aria-label="PC-A, switch, routeur, PC-B">
      {xs.slice(0, -1).map((x, i) => (
        <line key={i} x1={x} y1="70" x2={xs[i + 1]} y2="70" stroke="var(--line)" strokeWidth="3" strokeDasharray="6 6" />
      ))}
      {xs.map((x, i) => (
        <g key={i}>
          <rect x={x - 38} y="44" width="76" height="52" rx="12" fill="var(--surface2)" stroke={i === hop ? (dir === 'req' ? 'var(--gold)' : 'var(--mint)') : 'var(--line)'} strokeWidth="2" />
          <text x={x} y="75" textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--text)">{NODES[i]}</text>
          <text x={x} y="124" textAnchor="middle" fontSize="11" fill="var(--muted)" className="mono">{['10.0.0.10', 'L2', '.1 / .1', '10.0.0.20'][i]}</text>
        </g>
      ))}
      <motion.circle r="9" cy="70" fill={dir === 'req' ? 'var(--gold)' : 'var(--mint)'} animate={{ cx: xs[hop], fill: dir === 'req' ? '#E9B949' : '#3FD8A0' }} transition={{ type: 'spring', stiffness: 140, damping: 18 }} />
      <motion.circle r="18" cy="70" fill="none" stroke={dir === 'req' ? 'var(--gold)' : 'var(--mint)'} strokeWidth="2" animate={{ cx: xs[hop], opacity: [0.7, 0], scale: [0.6, 1.5] }} transition={{ duration: 1, repeat: Infinity }} />
    </svg>
  )
}

export function TracePlayer({ initial = 'python', big = false }: { initial?: Program['id']; big?: boolean }) {
  const { tr, loc } = useI18n()
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const visible = useInView(box, { amount: 0.4 })
  const [id, setId] = useState<Program['id']>(initial)
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(!reduce)
  const prog = PROGRAMS[id]
  const step = prog.steps[Math.min(i, prog.steps.length - 1)]
  const last = prog.steps.length - 1

  useEffect(() => {
    if (!playing || !visible) return
    const t = setTimeout(() => setI((n) => (n >= last ? 0 : n + 1)), 1250)
    return () => clearTimeout(t)
  }, [playing, visible, i, last])

  const pick = (p: Program['id']) => {
    setId(p)
    setI(0)
  }
  const names: Record<Program['id'], string> = { python: 'Python', java: 'Java', network: tr('Réseau', 'Network') }

  return (
    <div className={`trace ${big ? 'big' : ''}`} ref={box}>
      <div className="trace-head">
        <div className="dots" aria-hidden><i /><i /><i /></div>
        <div className="trace-tabs" role="tablist">
          {(Object.keys(PROGRAMS) as Program['id'][]).map((p) => (
            <button key={p} role="tab" aria-selected={p === id} className={p === id ? 'on' : ''} onClick={() => pick(p)}>
              {names[p]}
            </button>
          ))}
        </div>
        <span className="mono file">{prog.file}</span>
      </div>

      <div className="trace-body">
        <div className="trace-left">
          {id === 'network' ? (
            <NetworkView hop={step.hop ?? 0} dir={step.dir ?? 'req'} />
          ) : null}
          <div className="code mono" aria-label={prog.file}>
            {prog.code.map((ln, n) => (
              <div key={n} className={`code-line ${step.line === n + 1 ? 'on' : ''}`}>
                {step.line === n + 1 && <motion.span layoutId={`cursor-${big ? 'b' : 's'}`} className="code-cursor" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="ln">{n + 1}</span>
                <span className="src">{ln || ' '}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="trace-right">
          <div className="panel-title">{id === 'network' ? tr('Paquet', 'Packet') : tr('Variables', 'Variables')}</div>
          <div className="vars">
            {Object.entries(step.vars).map(([k, v]) => (
              <div className="var" key={k}>
                <span className="mono">{k}</span>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.b key={String(v)} className="mono" initial={{ y: -10, opacity: 0, color: '#E9B949' }} animate={{ y: 0, opacity: 1, color: 'var(--text)' }} exit={{ y: 10, opacity: 0 }} transition={{ duration: 0.35 }}>
                    {String(v)}
                  </motion.b>
                </AnimatePresence>
              </div>
            ))}
          </div>
          <div className="panel-title">{tr('Sortie', 'Output')}</div>
          <div className="out mono">
            {step.out.length === 0 ? <span className="muted">—</span> : step.out.map((o, n) => <div key={n}>{o}</div>)}
          </div>
        </div>
      </div>

      <div className="trace-foot">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={`${id}-${i}`} className="note-line" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {loc(step.note)}
          </motion.p>
        </AnimatePresence>
        <div className="controls">
          <button className="icon-btn" onClick={() => { setPlaying(false); setI((n) => Math.max(0, n - 1)) }} aria-label={tr('Étape précédente', 'Previous step')}><ChevronLeft size={18} /></button>
          <button className="icon-btn primary" onClick={() => setPlaying((p) => !p)} aria-label={playing ? tr('Pause', 'Pause') : tr('Lecture', 'Play')}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button className="icon-btn" onClick={() => { setPlaying(false); setI((n) => Math.min(last, n + 1)) }} aria-label={tr('Étape suivante', 'Next step')}><ChevronRight size={18} /></button>
          <button className="icon-btn" onClick={() => { setI(0); setPlaying(false) }} aria-label={tr('Recommencer', 'Restart')}><RotateCcw size={16} /></button>
          <span className="mono muted step-count">{Math.min(i, last) + 1}/{last + 1}</span>
        </div>
      </div>
    </div>
  )
}
