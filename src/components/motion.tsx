import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1] as const

/** Apparition au défilement : la section monte, se précise et devient opaque quand elle entre dans l'écran. */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  x = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  y?: number
  x?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, x, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, x: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Titre dont chaque ligne se dévoile derrière un masque. */
export function MaskTitle({
  lines,
  as: Tag = 'h2',
  className,
  delay = 0,
}: {
  lines: string[]
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span className="mask" key={i}>
          <motion.span
            className="mask-in"
            initial={reduce ? false : { y: '112%' }}
            animate={inView || reduce ? { y: 0 } : undefined}
            transition={{ duration: 0.95, delay: delay + i * 0.13, ease: EASE }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

export function Counter({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => v.toFixed(decimals) + suffix)
  useEffect(() => {
    if (reduce) return void mv.set(value)
    if (!inView) return
    const c = animate(mv, value, { duration: 1.4, ease: EASE })
    return () => c.stop()
  }, [inView, value, reduce, mv])
  return <motion.span ref={ref}>{text}</motion.span>
}

export function Ring({
  value,
  color = 'var(--gold)',
  size = 120,
  stroke = 9,
  children,
}: {
  value: number
  color?: string
  size?: number
  stroke?: number
  children?: ReactNode
}) {
  const r = 60 - stroke / 2 - 1
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: Math.max(0.001, Math.min(1, value / 100)) }}
          viewport={{ once: true }}
          transition={{ duration: 1.3, ease: EASE }}
        />
      </svg>
      <div className="ring-in">{children}</div>
    </div>
  )
}

/** Une case par chapitre : les cases validées s'allument l'une après l'autre. */
export function SegmentBar({ total, done, color = 'var(--mint)' }: { total: number; done: number; color?: string }) {
  return (
    <motion.div className="segbar" initial="off" whileInView="on" viewport={{ once: true }} aria-label={`${done}/${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <motion.span
          key={i}
          variants={{ off: { opacity: 0.35, scaleY: 0.6 }, on: { opacity: 1, scaleY: 1 } }}
          transition={{ delay: i * 0.035, duration: 0.4 }}
          style={{ background: i < done ? color : 'var(--line)' }}
        />
      ))}
    </motion.div>
  )
}
