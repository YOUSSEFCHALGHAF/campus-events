import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyRegistrations } from '../api/me';
import { unregisterFromEvent } from '../api/events';
import CategoryBadge from '../components/CategoryBadge';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { formatDate, isUpcoming } from '../utils/format';

// F8 : page « Mes inscriptions »
export default function MyRegistrations() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getMyRegistrations().then((list) => { setEvents(list); setError(''); }).catch((err) => setError(err.message));
  }, [reload]);

  const handleUnregister = async (id) => {
    setActionError('');
    try {
      await unregisterFromEvent(id);
      setEvents(events.filter((e) => e.id !== id)); // la ligne disparaît
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (error) return <ErrorMessage message={error} onRetry={() => setReload((n) => n + 1)} />;
  if (!events) return <Loader />;

  return (
    <>
      <div className="page-head page-head-row">
        <div>
          <h1>Mes inscriptions</h1>
          <p className="muted">{events.length} inscription{events.length > 1 ? 's' : ''}, de la plus proche à la plus lointaine</p>
        </div>
        <Link to="/" className="btn btn-secondary">Parcourir les événements</Link>
      </div>
      {actionError && <div className="alert alert-error" role="alert">{actionError}</div>}
      {events.length === 0 ? (
        <EmptyState title="Vous n’êtes inscrit à aucun événement" text="Parcourez la liste et réservez votre place.">
          <Link to="/" className="btn btn-primary">Voir les événements</Link>
        </EmptyState>
      ) : (
        <ul className="row-list">
          {events.map((e) => {
            const d = new Date(e.date);
            const open = isUpcoming(e);
            return (
              <li key={e.id} className="card row">
                <div className="date-box" aria-hidden="true">
                  <span className="date-day">{d.getDate()}</span>
                  <span className="date-month">{d.toLocaleDateString('fr-FR', { month: 'short' })}</span>
                </div>
                <div className="row-main">
                  <div className="event-card-top start">
                    <CategoryBadge category={e.category} />
                    <span className="small muted">{e.club}</span>
                  </div>
                  <Link to={`/events/${e.id}`} className="row-title">{e.title}</Link>
                  <span className="small muted">{formatDate(e.date)} · {e.location}</span>
                </div>
                <div className="row-actions">
                  {e.status === 'cancelled' ? <span className="badge badge-cancelled">Annulé</span>
                    : open ? <span className="badge badge-ok">Inscrit</span>
                    : <span className="badge badge-past">Passé</span>}
                  {open && (
                    <button type="button" className="btn btn-danger" onClick={() => handleUnregister(e.id)}>Se désinscrire</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
