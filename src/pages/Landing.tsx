import { useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, BookOpenCheck, Dumbbell, FileText, KeyRound, ListChecks, Shapes, ShieldCheck, Target, Telescope, Trophy, Upload } from 'lucide-react'
import { COMMON, SPECIALTIES, SPECIALTY_UES, BY_SLUG, TOTAL_CHAPTERS, SPECIALTY_UNLOCK, THRESHOLD } from '../data/curriculum'
import sampleLesson from '../data/lesson/ict206-02.json'
import type { Lesson } from '../lib/lesson'
import { outlineFor } from '../data/outline'
import { useI18n } from '../i18n'
import { useStore } from '../store'
import { Counter, MaskTitle, Reveal } from '../components/motion'
import { TracePlayer } from '../components/TracePlayer'
import { Mermaid } from '../components/Mermaid'

function Hero() {
  const { tr, lang } = useI18n()
  return (
    <section className="hero">
      <div className="hero-bg" aria-hidden><i className="g1" /><i className="g2" /></div>
      <div className="container hero-grid">
        <div>
          <Reveal><span className="eyebrow">{tr('Licence 2 ICT4D · Université de Yaoundé I', 'ICT4D Level 2 · University of Yaoundé I')}</span></Reveal>
          <MaskTitle as="h1" className="display" delay={0.1} lines={lang === 'fr' ? ['Ton parcours ICT4D,', 'nœud après nœud.'] : ['Your ICT4D path,', 'node by node.']} />
          <Reveal delay={0.45}>
            <p className="lead">
              {tr(
                'Des chapitres structurés avec schémas, exemples et exercices corrigés, un éditeur qui montre l’exécution pas à pas, et une progression qui se construit à ton rythme.',
                'Structured chapters with diagrams, worked examples and solved exercises, a lab that shows execution step by step, and a progress path you build at your own pace.',
              )}
            </p>
            <div className="cta-row">
              <Link className="btn btn-primary" to="/parcours">{tr('Voir le parcours', 'See the path')} <ArrowRight size={18} /></Link>
              <Link className="btn btn-ghost" to="/lab">{tr('Essayer le laboratoire', 'Try the lab')}</Link>
            </div>
          </Reveal>
          <Reveal delay={0.6}>
            <dl className="stats">
              <div><dt><Counter value={COMMON.length} /></dt><dd>{tr('UE communes', 'common courses')}</dd></div>
              <div><dt><Counter value={SPECIALTY_UES.length} /></dt><dd>{tr('UE de spécialité', 'specialty courses')}</dd></div>
              <div><dt><Counter value={TOTAL_CHAPTERS} /></dt><dd>{tr('chapitres', 'chapters')}</dd></div>
              <div><dt><Counter value={SPECIALTIES.length} /></dt><dd>{tr('spécialités', 'specialties')}</dd></div>
            </dl>
          </Reveal>
        </div>
        <Reveal x={50} delay={0.25}>
          <div className="hero-showcase">
            <aside className="hero-profile" aria-label="Profil de l'étudiant">
              <div className="hero-profile-photo"><img src="/images/alban-kouyabe-pafing.webp" alt="Portrait technologique d'Alban Kouyabe Pafing" /></div>
              <div className="hero-profile-copy">
                <strong>ALBAN KOUYABE PAFING</strong>
                <span>{tr('Étudiant en ICTL2 à l’Université de Yaoundé 1', 'ICT Level 2 student at the University of Yaoundé I')}</span>
              </div>
            </aside>
            <TracePlayer />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Journey() {
  const { tr, loc } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 })
  const top = useTransform(fill, (v) => `${v * 100}%`)
  const stops = [
    {
      color: 'var(--mint)',
      title: tr('Le socle : neuf UE communes', 'The core: nine common courses'),
      text: tr(
        `Programmation, réseaux, bases de données, architecture, langue. Une UE est validée dès que ${THRESHOLD} % de ses chapitres le sont.`,
        `Programming, networks, databases, architecture, language. A course is validated once ${THRESHOLD}% of its chapters are.`,
      ),
      chips: COMMON.map((u) => u.code.replace('ICT ', '')),
    },
    {
      color: 'var(--gold)',
      title: tr(`Le choix : après ${SPECIALTY_UNLOCK} UE validées`, `The choice: after ${SPECIALTY_UNLOCK} validated courses`),
      text: tr('Sécurité, réseaux ou génie logiciel et mobile. La voie se débloque quand tu as fait tes preuves dans le socle.', 'Security, networks or software and mobile. The path unlocks once you have proven yourself in the core.'),
      chips: SPECIALTIES.map((s) => loc(s.name)),
    },
    {
      color: 'var(--red)',
      title: tr('La spécialité : deux UE', 'The specialty: two courses'),
      text: tr('Deux UE approfondies, avec leurs propres quiz et leur propre barre de progression.', 'Two in-depth courses, with their own quizzes and their own progress bar.'),
      chips: [],
    },
    {
      color: 'var(--gold)',
      title: tr('Le projet final : quatre livrables', 'The final project: four deliverables'),
      text: tr('Un projet réel qui relie plusieurs UE. Il s’ouvre quand le socle et une UE de spécialité sont validés.', 'A real project connecting several courses. It opens once the core and one specialty course are validated.'),
      chips: ['Git', tr('Rapport', 'Report'), 'Demo'],
    },
  ]
  return (
    <section className="section" id="parcours">
      <div className="container">
        <Reveal><span className="eyebrow">{tr('Le parcours', 'The path')}</span></Reveal>
        <MaskTitle className="h2" lines={[tr('Neuf UE communes, trois voies,', 'Nine common courses, three paths,'), tr('un projet.', 'one project.')]} />
        <div className="trail" ref={ref}>
          <div className="trail-rail" aria-hidden>
            <motion.div className="trail-fill" style={{ scaleY: fill }} />
            <motion.span className="trail-packet" style={{ top }} />
          </div>
          {stops.map((s, i) => (
            <div key={i} className={`trail-stop ${i % 2 ? 'right' : 'left'}`}>
              <span className="node-dot" style={{ background: s.color }} aria-hidden />
              <Reveal x={i % 2 ? 50 : -50}>
                <div className="node-card" style={{ ['--c' as string]: s.color }}>
                  <span className="step-n mono">0{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p className="muted">{s.text}</p>
                  {s.chips.length > 0 && <div className="chips">{s.chips.map((c) => <span className="chip" key={c}>{c}</span>)}</div>}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SpecialtyCards() {
  const { tr, loc } = useI18n()
  const glow = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <section className="section alt">
      <div className="container">
        <Reveal><span className="eyebrow">{tr('Trois voies', 'Three paths')}</span></Reveal>
        <MaskTitle className="h2" lines={[tr('Choisis ta spécialité', 'Choose your specialty')]} />
        <svg className="fork" viewBox="0 0 900 90" preserveAspectRatio="none" aria-hidden>
          {[150, 450, 750].map((x, i) => (
            <motion.path key={x} d={`M450 0 C450 50 ${x} 40 ${x} 90`} fill="none" stroke={['var(--red)', 'var(--gold)', 'var(--mint)'][i]} strokeWidth="3" strokeLinecap="round"
              initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: '-20%' }} transition={{ duration: 1.1, delay: i * 0.15 }} />
          ))}
        </svg>
        <div className="spec-grid">
          {SPECIALTIES.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.1}>
              <div className="spec-card" style={{ ['--c' as string]: s.color }} onMouseMove={glow}>
                <h3>{loc(s.name)}</h3>
                <p className="muted">{loc(s.tagline)}</p>
                <ul>
                  {s.ues.map((slug) => (
                    <li key={slug}><b className="mono">{BY_SLUG[slug].code}</b> {loc(BY_SLUG[slug].title)}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function CourseFormat() {
  const { tr, loc, lang } = useI18n()
  const steps = [
    { icon: Target, t: tr('Objectifs', 'Objectives'), d: tr('Ce que tu sauras faire à la fin.', 'What you will be able to do at the end.') },
    { icon: ListChecks, t: tr('Points abordés', 'Topics covered'), d: tr('La liste de tout ce que couvre le chapitre, pour approfondir.', 'The list of everything the chapter covers, to dig deeper.') },
    { icon: BookOpenCheck, t: tr('Cours et schémas', 'Lesson and diagrams'), d: tr('Définitions courtes, chacune avec le schéma qui l’explique.', 'Short definitions, each with the diagram that explains it.') },
    { icon: Shapes, t: tr('Exemples travaillés', 'Worked examples'), d: tr('Des cas résolus pas à pas.', 'Cases solved step by step.') },
    { icon: Dumbbell, t: tr('Exercices corrigés', 'Solved exercises'), d: tr('Trois niveaux, avec indices ; le corrigé reste caché jusqu’à ton essai.', 'Three levels, with hints; the solution stays hidden until you try.') },
    { icon: Telescope, t: tr('Pour approfondir', 'Dig deeper'), d: tr('Des sources vérifiées et les documents du cours.', 'Verified sources and the course documents.') },
  ]
  const sample = outlineFor('ict205-07')
  const blocks = (sampleLesson as unknown as Lesson).blocks
  const diag = blocks.find((b) => b.t === 'diagram' && loc(b.src).startsWith('sequenceDiagram')) ?? blocks.find((b) => b.t === 'diagram')
  return (
    <section className="section">
      <div className="container">
        <Reveal><span className="eyebrow">{tr('Chaque chapitre', 'Every chapter')}</span></Reveal>
        <MaskTitle className="h2" lines={[tr('Le même plan,', 'The same plan,'), tr('des schémas qui expliquent vraiment.', 'diagrams that really explain.')]} />
        <div className="format-grid">
          <ol className="format-steps">
            {steps.map((s, i) => (
              <Reveal key={i} delay={i * 0.06} y={18}>
                <li><span className="ic"><s.icon size={20} /></span><div><b>{s.t}</b><span className="muted">{s.d}</span></div></li>
              </Reveal>
            ))}
          </ol>
          <div className="format-demo">
            {diag && diag.t === 'diagram' && (
              <Reveal x={40}>
                <figure className="diagram">
                  <Mermaid src={loc(diag.src)} />
                  <figcaption>{loc(diag.caption)}</figcaption>
                </figure>
              </Reveal>
            )}
            {sample && (
              <Reveal x={40} delay={0.1}>
                <div className="points-card">
                  <h4>{tr('Points abordés · Fonctions (Python)', 'Topics covered · Functions (Python)')}</h4>
                  <ol>{sample.points[lang].slice(0, 5).map((p, i) => <li key={i}>{p}</li>)}</ol>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Access() {
  const { tr } = useI18n()
  const cards = [
    { icon: Upload, t: tr('Documents importés', 'Imported documents'), d: tr('Seul le super admin dépose les supports, TD, TP et corrigés, et les rattache à une UE ou à un chapitre.', 'Only the super admin uploads course material, tutorials, labs and solutions, and attaches them to a course or chapter.') },
    { icon: KeyRound, t: tr('Droits chapitre par chapitre', 'Chapter-level rights'), d: tr('Il ouvre à chaque étudiant toute la filière, une UE ou un chapitre, et voit la progression de chacun.', 'They open to each student the whole programme, one course or one chapter, and see everyone’s progress.') },
    { icon: ShieldCheck, t: tr('Vérifié par la base', 'Enforced by the database'), d: tr('Les droits sont contrôlés côté serveur : contourner l’interface ne donne accès à rien.', 'Rights are enforced server-side: bypassing the interface gives access to nothing.') },
  ]
  return (
    <section className="section alt">
      <div className="container">
        <Reveal><span className="eyebrow">{tr('Accès', 'Access')}</span></Reveal>
        <MaskTitle className="h2" lines={[tr('Un super admin,', 'One super admin,'), tr('des droits précis.', 'precise rights.')]} />
        <div className="feat-grid">
          {cards.map((c, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="feat"><span className="ic"><c.icon size={22} /></span><h3>{c.t}</h3><p className="muted">{c.d}</p></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function QuizDemo() {
  const { tr } = useI18n()
  const qs = [
    { q: tr('Après `total = 0` puis `for i in range(5): total += i`, que vaut `total` ?', 'After `total = 0` then `for i in range(5): total += i`, what is `total`?'), opts: ['5', '10', '15'], ok: 1 },
    { q: tr('Un objet `c` de classe Compteur appelle 3 fois `c.increment()`. Que vaut `c.count` ?', 'An object `c` of class Compteur calls `c.increment()` 3 times. What is `c.count`?'), opts: ['0', '1', '3'], ok: 2 },
  ]
  const [n, setN] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const q = qs[n]
  const finished = n >= qs.length
  const answer = (i: number) => {
    if (pick !== null) return
    setPick(i)
    if (i === q.ok) setScore((s) => s + 1)
    setTimeout(() => {
      setPick(null)
      setN((x) => x + 1)
    }, 1100)
  }
  return (
    <section className="section">
      <div className="container narrow">
        <Reveal><span className="eyebrow">{tr('Essaie', 'Try it')}</span></Reveal>
        <MaskTitle className="h2" lines={[tr('Un quiz, corrigé tout de suite.', 'A quiz, graded right away.')]} />
        <Reveal>
          <div className="quiz">
            <AnimatePresence mode="wait">
              {finished ? (
                <motion.div key="end" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="quiz-end">
                  <Trophy size={34} color="var(--gold)" />
                  <h3>{score}/{qs.length}</h3>
                  <p className="muted">{tr('Dans les vrais chapitres, atteindre 80 % valide l’UE.', 'In real chapters, reaching 80% validates the course.')}</p>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setN(0); setScore(0) }}>{tr('Recommencer', 'Restart')}</button>
                </motion.div>
              ) : (
                <motion.div key={n} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                  <p className="quiz-q mono">{q.q.replace(/`/g, '')}</p>
                  <div className="quiz-opts">
                    {q.opts.map((o, i) => (
                      <motion.button
                        key={i}
                        className={`opt ${pick !== null ? (i === q.ok ? 'good' : i === pick ? 'bad' : '') : ''}`}
                        onClick={() => answer(i)}
                        whileTap={{ scale: 0.97 }}
                        animate={pick === i ? (i === q.ok ? { scale: [1, 1.06, 1] } : { x: [0, -8, 8, -6, 6, 0] }) : {}}
                        transition={{ duration: 0.45 }}
                      >
                        {o}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function FinalCta() {
  const { tr } = useI18n()
  const { user, setAuthOpen } = useStore()
  return (
    <section className="section cta">
      <div className="container narrow center">
        <MaskTitle className="h2" lines={[tr('Prêt à poser ton premier nœud ?', 'Ready to place your first node?')]} />
        <Reveal delay={0.2}>
          <div className="cta-row center">
            {user ? (
              <Link className="btn btn-primary" to="/parcours">{tr('Continuer mon parcours', 'Continue my path')} <ArrowRight size={18} /></Link>
            ) : (
              <button className="btn btn-primary" onClick={() => setAuthOpen(true)}>{tr('Commencer', 'Get started')} <ArrowRight size={18} /></button>
            )}
            <Link className="btn btn-ghost" to="/ue/ict205"><FileText size={17} /> {tr('Voir une UE', 'See a course')}</Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Landing() {
  return (
    <>
      <Hero />
      <Journey />
      <SpecialtyCards />
      <CourseFormat />
      <Access />
      <QuizDemo />
      <FinalCta />
    </>
  )
}
