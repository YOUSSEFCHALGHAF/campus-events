import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteEvent, getEvent, updateEvent } from '../api/events';
import { useAuth } from '../hooks/useAuth';
import EventForm from '../components/EventForm';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';

// F7 : modifier, annuler ou supprimer son événement (organisateur ou administrateur).
export default function EventEdit() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getEvent(id).then(setEvent).catch((err) => setLoadError(err));
  }, [id]);

  if (loadError) {
    return loadError.status === 404 || loadError.status === 400
      ? <EmptyState title="Événement introuvable"><Link to="/" className="btn btn-primary">Voir les événements</Link></EmptyState>
      : <ErrorMessage message={loadError.message} />;
  }
  if (!event) return <Loader />;

  // Confort d'affichage seulement : la vraie vérification est faite par l'API (403).
  const allowed = event.organizer?._id === user._id || user.role === 'admin';
  if (!allowed) {
    return (
      <EmptyState title="Accès refusé" text="Seul l’organisateur ou un administrateur peut modifier cet événement.">
        <Link to={`/events/${id}`} className="btn btn-secondary">Retour à l’événement</Link>
      </EmptyState>
    );
  }

  const handleSubmit = async (data) => {
    await updateEvent(id, data);
    navigate(`/events/${id}`);
  };

  const toggleStatus = async () => {
    const cancelling = event.status === 'published';
    if (cancelling && !window.confirm('Annuler cet événement ? Il disparaîtra de la liste publique.')) return;
    setBusy(true);
    setActionError('');
    try {
      setEvent(await updateEvent(id, { status: cancelling ? 'cancelled' : 'published' }));
    } catch (err) {
      setActionError(err.errors?.[0]?.message || err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Supprimer définitivement cet événement et ses inscriptions ?')) return;
    setBusy(true);
    try {
      await deleteEvent(id);
      navigate('/me/events', { replace: true });
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>Modifier l’événement</h1>
        <p className="muted">
          {event.title} · {event.participantsCount} inscrit{event.participantsCount > 1 ? 's' : ''}
          {event.status === 'cancelled' && <> · <span className="badge badge-cancelled">Annulé</span></>}
        </p>
      </div>
      <EventForm
        initialEvent={event}
        onSubmit={handleSubmit}
        submitLabel="Enregistrer les modifications"
        cancelTo={`/events/${id}`}
        minCapacity={Math.max(1, event.participantsCount)}
      />
      <section className="card danger-zone" aria-labelledby="danger-title">
        <h2 id="danger-title">Annuler ou supprimer</h2>
        <p className="muted">Annuler retire l’événement de la liste mais garde les inscriptions. Supprimer l’efface définitivement.</p>
        {actionError && <div className="alert alert-error" role="alert">{actionError}</div>}
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={toggleStatus} disabled={busy}>
            {event.status === 'published' ? 'Annuler l’événement' : 'Republier l’événement'}
          </button>
          <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>Supprimer</button>
        </div>
      </section>
    </>
  );
}
