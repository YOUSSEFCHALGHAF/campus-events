import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty not-found">
      <p className="code-404">404</p>
      <p className="empty-title">Cette page n’existe pas</p>
      <p className="muted">Le lien est peut-être incorrect, ou l’événement a été supprimé.</p>
      <Link to="/" className="btn btn-primary">Voir les événements</Link>
    </div>
  );
}
