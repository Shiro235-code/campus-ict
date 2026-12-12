import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Lock, ArrowRight, Award } from 'lucide-react'
import { COMMON, PROJECT, SPECIALTIES, BY_SLUG, SPECIALTY_UNLOCK, ueTitle } from '../data/curriculum'
import { badgesFor, globalProgress, nextChapter, ueStat } from '../lib/progress'
import { useI18n } from '../i18n'
import { useStore } from '../store'
import { Counter, MaskTitle, Reveal, Ring, SegmentBar } from '../components/motion'

export default function Dashboard() {
  const { tr, loc, lang } = useI18n()
  const navigate = useNavigate()
  const { user, isAdmin, done, specialty, canReadUe, chooseSpecialty, setAuthOpen, resetProgress } = useStore()
  const g = globalProgress(done, specialty)
  const next = nextChapter(done)
  const badges = badgesFor(done, specialty)
  const unlocked = true
  const projectOpen = g.validatedCommon === COMMON.length && g.specValidated >= 1
  const section = user?.section ?? null
  const bars = [
    { label: tr('Socle', 'Core'), v: g.socle, max: 50, color: 'var(--mint)' },
    { label: tr('Spécialité', 'Specialty'), v: g.spec, max: 30, color: 'var(--gold)' },
    { label: tr('Projet', 'Project'), v: g.project, max: 20, color: 'var(--red)' },
  ]
  const noAccess = user && !isAdmin && !COMMON.some((u) => canReadUe(u.slug))

  return (
    <div className="container page">
      <Reveal><span className="eyebrow">{tr('Ton parcours', 'Your path')}</span></Reveal>
      <MaskTitle as="h1" className="h2" lines={[user ? tr(`Bonjour ${user.name}`, `Hello ${user.name}`) : tr('Ton tableau de bord', 'Your dashboard')]} />

      {!user && (
        <Reveal><div className="banner">
          <p>{tr('Connecte-toi pour enregistrer ta progression et ouvrir tes chapitres.', 'Sign in to save your progress and open your chapters.')}</p>
          <button className="btn btn-primary btn-sm" onClick={() => setAuthOpen(true)}>{tr('Se connecter', 'Sign in')}</button>
        </div></Reveal>
      )}
      {user?.suspended && <div className="banner warn"><p>{tr('Ton compte est suspendu : contacte le super admin.', 'Your account is suspended: contact the super admin.')}</p></div>}
      {noAccess && !user?.suspended && (
        <div className="banner"><p>{tr('Ton compte est en attente : tu vois les chapitres ouverts à tous. Le super admin peut t’ouvrir le reste.', 'Your account is pending: you see the chapters open to everyone. The super admin can open the rest for you.')}</p></div>
      )}

      <Reveal>
        <div className="dash-top">
          <div className="card total">
            <Ring value={g.total} size={150} stroke={10}>
              <b className="big"><Counter value={g.total} />%</b>
              <span className="muted small">{tr('du parcours', 'of the path')}</span>
            </Ring>
            <div className="bars">
              {bars.map((b) => (
                <div key={b.label} className="bar-row">
                  <span>{b.label}</span>
                  <div className="bar"><motion.i style={{ background: b.color }} initial={{ width: 0 }} whileInView={{ width: `${(b.v / b.max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} /></div>
                  <span className="mono small">{b.v.toFixed(1)}/{b.max}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card next">
            <span className="eyebrow">{tr('Prochain chapitre conseillé', 'Next recommended chapter')}</span>
            {next ? (
              <>
                <h3>{loc(next.ue.chapters[next.index])}</h3>
                <p className="muted">{next.ue.code} · {tr('chapitre', 'chapter')} {next.index + 1}/{next.ue.chapters.length}</p>
                <Link className="btn btn-primary btn-sm" to={`/ue/${next.ue.slug}/${next.index + 1}`}>{tr('Ouvrir', 'Open')} <ArrowRight size={16} /></Link>
              </>
            ) : (
              <h3>{tr('Tout le socle est validé.', 'The whole core is validated.')}</h3>
            )}
            {badges.length > 0 && (
              <div className="badges">
                {badges.map((b) => (
                  <motion.span key={b.id} className="badge" style={{ ['--c' as string]: b.color }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}>
                    <Award size={13} /> {b.label}
                  </motion.span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Reveal>

      <h2 className="h3 mt">{tr('Les 9 UE communes', 'The 9 common courses')}</h2>
      <div className="ue-grid">
        {COMMON.map((ue, i) => {
          const s = ueStat(ue, done)
          const open = canReadUe(ue.slug)
          return (
            <Reveal key={ue.slug} delay={(i % 3) * 0.07} y={22}>
              <Link to={`/ue/${ue.slug}`} className={`ue-card ${open ? '' : 'locked'}`}>
                <div className="ue-top">
                  <span className="mono code">{ue.code}</span>
                  {s.validated ? <span className="ok"><Check size={14} /></span> : !open ? <Lock size={15} /> : null}
                </div>
                <h3>{ueTitle(ue, lang, section)}</h3>
                <span className="tech mono">{ue.tech}</span>
                <SegmentBar total={s.total} done={s.done} />
                <span className="muted small">{s.done}/{s.total} · {s.score} %</span>
              </Link>
            </Reveal>
          )
        })}
      </div>

      <h2 className="h3 mt">{tr('Ta spécialité', 'Your specialty')}</h2>
      {!unlocked && <p className="muted">{tr(`Valide ${SPECIALTY_UNLOCK} UE communes pour choisir (${g.validatedCommon}/${SPECIALTY_UNLOCK}).`, `Validate ${SPECIALTY_UNLOCK} common courses to choose (${g.validatedCommon}/${SPECIALTY_UNLOCK}).`)}</p>}
      <div className="spec-grid">
        {SPECIALTIES.map((s) => (
          <div key={s.id} className={`spec-card ${specialty === s.id ? 'chosen' : ''} ${!unlocked ? 'dim' : ''}`} style={{ ['--c' as string]: s.color }}>
            <h3>{loc(s.name)}</h3>
            <p className="muted">{loc(s.tagline)}</p>
            <ul>
              {s.ues.map((slug) => {
                const st = ueStat(BY_SLUG[slug], done)
                return <li key={slug}><Link to={`/ue/${slug}`}><b className="mono">{BY_SLUG[slug].code}</b> {loc(BY_SLUG[slug].title)}</Link> <span className="muted small">{st.done}/{st.total}</span></li>
              })}
            </ul>
            <button className="btn btn-ghost btn-sm" disabled={!unlocked || specialty === s.id} onClick={() => { if (chooseSpecialty(s.id)) navigate(`/ue/${s.ues[0]}`) }}>
              {specialty === s.id ? tr('Ouvrir ma spécialité', 'Open my specialty') : unlocked ? tr('Choisir et ouvrir', 'Choose and open') : <><Lock size={14} /> {tr('Verrouillé', 'Locked')}</>}
            </button>
          </div>
        ))}
      </div>

      <h2 className="h3 mt">{tr('Projet final', 'Final project')}</h2>
      <Link to={projectOpen ? '/ue/projet' : '#'} className={`ue-card wide ${projectOpen ? '' : 'locked'}`} onClick={(e) => !projectOpen && e.preventDefault()}>
        <div className="ue-top"><span className="mono code">{PROJECT.code}</span>{!projectOpen && <Lock size={15} />}</div>
        <h3>{loc(PROJECT.title)}</h3>
        <p className="muted">{projectOpen ? loc(PROJECT.blurb) : tr('S’ouvre quand les 9 UE communes et une UE de spécialité sont validées.', 'Opens once the 9 common courses and one specialty course are validated.')}</p>
        <SegmentBar total={4} done={ueStat(PROJECT, done).done} color="var(--red)" />
      </Link>

      {user && Object.keys(done).length > 0 && (
        <button className="btn btn-ghost btn-sm mt" onClick={() => confirm(tr('Remettre toute ta progression à zéro ?', 'Reset all your progress?')) && resetProgress()}>
          {tr('Remettre ma progression à zéro', 'Reset my progress')}
        </button>
      )}
    </div>
  )
}
