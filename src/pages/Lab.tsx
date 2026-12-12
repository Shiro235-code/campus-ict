import { useI18n } from '../i18n'
import { MaskTitle, Reveal } from '../components/motion'
import { TracePlayer } from '../components/TracePlayer'

export default function Lab() {
  const { tr } = useI18n()
  return (
    <div className="container page">
      <Reveal><span className="eyebrow">{tr('Laboratoire', 'Lab')}</span></Reveal>
      <MaskTitle as="h1" className="h2" lines={[tr('Regarde le code s’exécuter,', 'Watch the code run,'), tr('une étape à la fois.', 'one step at a time.')]} />
      <Reveal>
        <p className="lead">{tr('La ligne active, les variables et la sortie évoluent à chaque étape. Pour un ping, suis le paquet de machine en machine.', 'The active line, the variables and the output change at each step. For a ping, follow the packet from machine to machine.')}</p>
      </Reveal>
      <Reveal delay={0.1}><TracePlayer big /></Reveal>
      <Reveal>
        <div className="banner">
          <p>{tr('Aperçu en développement : ces trois exemples sont préenregistrés. L’exécution de ton propre code (Python, SQL, puis Java) arrive ensuite.', 'Preview under development: these three examples are pre-recorded. Running your own code (Python, SQL, then Java) comes next.')}</p>
        </div>
      </Reveal>
    </div>
  )
}
