import { Link } from 'react-router-dom';

// Écran 08 — Page introuvable (route *)
export default function NotFound({ message = "La page demandée n'existe pas ou l'événement a été supprimé." }) {
  return (
    <div className="not-found">
      <p className="not-found__code">404</p>
      <h1 className="h2">Page introuvable</h1>
      <p className="lead">{message}</p>
      <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
    </div>
  );
}
