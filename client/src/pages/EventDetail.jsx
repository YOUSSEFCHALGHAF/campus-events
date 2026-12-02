import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getEvent, registerToEvent, unregisterFromEvent } from '../api/events';
import { useAuth } from '../hooks/useAuth';
import CategoryBadge from '../components/CategoryBadge';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import Comments from '../components/Comments';
import { formatLongDate, seatsInfo } from '../utils/format';

// F5 (détail) + F8 (bouton S'inscrire / Se désinscrire)
export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);       // { status, message } : chargement impossible
  const [actionError, setActionError] = useState(''); // erreur d'inscription (409…)
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setEvent(await getEvent(id));
      setError(null);
    } catch (err) {
      setError({ status: err.status, message: err.message });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  if (loading) return <Loader />;
  if (error?.status === 404 || error?.status === 400) {
    return (
      <div className="empty">
        <p className="empty-title">Événement introuvable</p>
        <p className="muted">Il a peut-être été supprimé par son organisateur.</p>
        <Link to="/" className="btn btn-primary">Voir les événements</Link>
      </div>
    );
  }
  if (error) return <ErrorMessage message={error.message} onRetry={load} />;

  const seats = seatsInfo(event);
  const registered = Boolean(user) && event.participants.includes(user._id);
  const isOrganizer = Boolean(user) && event.organizer?._id === user._id;
  const canEdit = isOrganizer || user?.role === 'admin'; // F13 : l'admin peut tout modifier
  const closed = event.status === 'cancelled' || new Date(event.date) <= new Date();
  const percent = Math.min(100, Math.round(((event.capacity - seats.left) / event.capacity) * 100));

  const handleAction = async () => {
    setBusy(true);
    setActionError('');
    setNotice('');
    try {
      if (registered) {
        await unregisterFromEvent(event.id);
        setNotice('Vous êtes désinscrit. Votre place est libérée.');
      } else {
        await registerToEvent(event.id); // le bandeau vert « Vous êtes inscrit » s'affiche ensuite
      }
      await load(); // relit l'événement : places restantes à jour
    } catch (err) {
      if (err.status === 401) {
        navigate('/login', { state: { from: location } }); // session expirée
        return;
      }
      setActionError(err.message); // ex. 409 « Événement complet »
      await load();                // quelqu'un a peut-être pris la dernière place
    } finally {
      setBusy(false);
    }
  };

  let action;
  if (!user) {
    action = <Link to="/login" state={{ from: location }} className="btn btn-primary btn-block">Connectez-vous pour vous inscrire</Link>;
  } else if (closed) {
    action = <button type="button" className="btn btn-secondary btn-block" disabled>Inscriptions fermées</button>;
  } else if (registered) {
    action = <button type="button" className="btn btn-danger btn-block" onClick={handleAction} disabled={busy}>{busy ? 'Patientez…' : 'Se désinscrire'}</button>;
  } else if (seats.left === 0) {
    action = <button type="button" className="btn btn-secondary btn-block" disabled>Complet</button>;
  } else {
    action = <button type="button" className="btn btn-primary btn-block" onClick={handleAction} disabled={busy}>{busy ? 'Patientez…' : 'S’inscrire'}</button>;
  }

  return (
    <>
      <Link to="/" className="back-link">← Retour aux événements</Link>
      <div className="detail">
        <div className="detail-main">
          <div className="event-card-top">
            <CategoryBadge category={event.category} />
            <span className="small muted">{event.club}</span>
            {event.status === 'cancelled' && <span className="badge badge-cancelled">Annulé</span>}
          </div>
          <h1>{event.title}</h1>
          <dl className="card info-grid">
            <div><dt>Date</dt><dd>{formatLongDate(event.date)}</dd></div>
            <div><dt>Lieu</dt><dd>{event.location}</dd></div>
            <div><dt>Organisateur</dt><dd>{event.organizer?.name}</dd></div>
            <div><dt>Club</dt><dd>{event.club}</dd></div>
          </dl>
          <section className="card">
            <h2>Description</h2>
            <p className="description">{event.description}</p>
          </section>
          <Comments eventId={event.id} />
        </div>

        <aside className="card detail-side">
          <span className="small muted">Places</span>
          <p className={`seats-big seats-${seats.level}`}>{seats.left === 0 ? 'Complet' : seats.label}</p>
          <div className="progress" aria-hidden="true">
            <div className={`progress-bar progress-${seats.level}`} style={{ width: `${percent}%` }} />
          </div>
          <span className="small muted">{event.participantsCount} inscrits sur {event.capacity} places</span>
          {registered && <div className="alert alert-success">Vous êtes inscrit à cet événement.</div>}
          {notice && !actionError && <p className="small" role="status">{notice}</p>}
          {actionError && <div className="alert alert-error" role="alert">{actionError}</div>}
          {action}
          {canEdit && (
            <p className="small muted">
              {isOrganizer ? 'Vous êtes l’organisateur.' : 'Vous êtes administrateur.'}{' '}
              <Link to={`/events/${event.id}/edit`}>Modifier l’événement</Link>
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
