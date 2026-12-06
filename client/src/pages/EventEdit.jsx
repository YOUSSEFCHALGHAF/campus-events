import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { eventsApi } from '../api/endpoints.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import EventForm from '../components/EventForm.jsx';
import Icon from '../components/Icon.jsx';
import { Alert, ErrorState, Loader } from '../components/ui.jsx';
import NotFound from './NotFound.jsx';

const RULES = [
  'Titre de 3 à 100 caractères',
  'Date dans le futur',
  "Capacité d'au moins 1 place",
  'Catégorie : sport, culture, sciences ou autre',
  "En modification : capacité ≥ nombre d'inscrits",
];

// Écran 05 — Publier (/events/new, F6) ou modifier (/events/:id/edit, F7) un événement.
export default function EventEdit() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const { data: event, error: loadError, loading, reload } = useAsync(
    () => (isEdit ? eventsApi.get(id) : Promise.resolve(null)),
    [id]
  );
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (isEdit && loading && !event) return <Loader />;
  if (isEdit && (loadError?.status === 404 || loadError?.status === 400)) return <NotFound message="Cet événement n'existe pas." />;
  if (isEdit && loadError) return <div className="container page"><ErrorState error={loadError} onRetry={reload} /></div>;

  // Le bouton n'est pas proposé, mais l'URL peut être tapée : message clair.
  // (La vraie protection est le 403 renvoyé par l'API.)
  if (isEdit && event && !event.isOrganizer && !isAdmin) {
    return (
      <div className="container page">
        <Alert>Action non autorisée (403) : vous n'êtes pas l'organisateur de cet événement.</Alert>
        <Link to={`/events/${id}`} className="btn btn-secondary" style={{ alignSelf: 'flex-start' }}>Voir l'événement</Link>
      </div>
    );
  }

  async function handleSubmit(values) {
    setSubmitting(true); setErrors({}); setAlert(null);
    try {
      const saved = isEdit ? await eventsApi.update(id, values) : await eventsApi.create(values);
      navigate(`/events/${saved._id}`);
    } catch (err) {
      if (err.status === 422) {
        setErrors(err.fieldErrors());
        setAlert('Certains champs sont invalides : corrigez-les puis réessayez.');
      } else if (err.status === 409) {
        setErrors({ capacity: err.message });
      } else {
        setAlert(err.message);
      }
      setSubmitting(false);
    }
  }

  async function toggleCancel() {
    const cancelling = event.status !== 'cancelled';
    if (cancelling && !window.confirm('Annuler cet événement ? Les inscrits ne pourront plus s’y inscrire.')) return;
    try {
      await eventsApi.update(id, { status: cancelling ? 'cancelled' : 'published' });
      navigate(`/events/${id}`);
    } catch (err) { setAlert(err.message); }
  }

  async function remove() {
    if (!window.confirm(`Supprimer définitivement « ${event.title} » ?`)) return;
    try {
      await eventsApi.remove(id);
      navigate('/me/events', { replace: true });
    } catch (err) { setAlert(err.message); }
  }

  return (
    <div className="container page">
      <div className="stack" style={{ '--gap': '8px' }}>
        <h1 className="h1">{isEdit ? "Modifier l'événement" : 'Publier un événement'}</h1>
        <p className="lead">
          {isEdit ? `${event.participantsCount} inscrit${event.participantsCount > 1 ? 's' : ''} actuellement.` : "Les champs marqués * sont obligatoires. Vous deviendrez l'organisateur de cet événement."}
        </p>
      </div>
      {alert && <Alert>{alert}</Alert>}
      <div className="edit-layout">
        <EventForm
          key={event?._id || 'new'}
          initialValues={event || undefined}
          errors={errors}
          submitting={submitting}
          submitLabel={isEdit ? 'Enregistrer' : 'Publier l’événement'}
          onCancel={() => navigate(isEdit ? `/events/${id}` : '/')}
          onSubmit={handleSubmit}
        />
        <aside className="stack" style={{ '--gap': '20px' }}>
          <div className="box stack" style={{ '--gap': '12px' }}>
            <h2 className="h3">Règles de validation</h2>
            <ul className="check-list">
              {RULES.map((r) => <li key={r}><Icon name="check" size={18} />{r}</li>)}
            </ul>
          </div>
          {isEdit && (
            <div className="box stack" style={{ '--gap': '12px', background: 'var(--primary-50)', border: 0 }}>
              <span className="strong" style={{ color: 'var(--primary-600)' }}>Gestion de l'événement</span>
              <span className="muted">
                {event.status === 'cancelled'
                  ? 'Cet événement est annulé : vous pouvez le republier.'
                  : 'Annuler garde l’événement visible pour les inscrits ; supprimer l’efface définitivement.'}
              </span>
              <div className="row" style={{ '--gap': '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={toggleCancel}>
                  {event.status === 'cancelled' ? 'Republier' : 'Annuler l’événement'}
                </button>
                <button type="button" className="btn btn-danger" onClick={remove}>Supprimer</button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
