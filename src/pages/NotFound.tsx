import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'

export default function NotFound() {
  const { tr } = useI18n()
  return (
    <div className="container page center">
      <h1 className="h2">404</h1>
      <p className="muted">{tr('Cette page n’existe pas.', 'This page does not exist.')}</p>
      <Link className="btn btn-primary" to="/">{tr('Retour à l’accueil', 'Back home')}</Link>
    </div>
  )
}
