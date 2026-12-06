import { useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi, meApi } from '../api/endpoints.js';
import { useAsync } from '../hooks/useAsync.js';
import { Alert, CategoryBadge, DateBox, EmptyState, ErrorState, Loader, SeatStatus } from '../components/ui.jsx';
import { dateParts, formatDateTime } from '../utils/format.js';

// Écran 06 — Mes inscriptions (F8)
export default function MyRegistrations() {
  const { data, error, loading, reload, setData } = useAsync(() => meApi.registrations(), []);
  const [feedback, setFeedback] = useState(null);

  async function unregister(event) {
    if (!window.confirm(`Vous désinscrire de « ${event.title} » ?`)) return;
    try {
      await eventsApi.unregister(event._id);
      setData((list) => list.filter((e) => e._id !== event._id));
      setFeedback({ tone: 'success', text: `Désinscription confirmée : « ${event.title} ».` });
    } catch (err) {
      setFeedback({ tone: 'danger', text: err.message });
    }
  }

  const upcoming = (data || []).filter((e) => !e.isPast);
  const past = (data || []).filter((e) => e.isPast);

  return (
    <div className="container page">
      <div className="stack" style={{ '--gap': '8px' }}>
        <h1 className="h1">Mes inscriptions</h1>
        {data && <p className="lead">Vous êtes inscrit à {upcoming.length} événement{upcoming.length > 1 ? 's' : ''} à venir.</p>}
      </div>
      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}
      {loading && !data && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && upcoming.length === 0 && (
        <EmptyState message="Vous n'êtes inscrit à aucun événement pour le moment.">
          <Link to="/" className="btn btn-primary">Parcourir les événements</Link>
        </EmptyState>
      )}
      <div className="stack">
        {upcoming.map((e) => <RegistrationRow key={e._id} event={e} onUnregister={unregister} />)}
      </div>
      {past.length > 0 && (
        <>
          <h2 className="h3" style={{ marginTop: 16 }}>Événements passés</h2>
          <div className="stack">
            {past.map((e) => <RegistrationRow key={e._id} event={e} />)}
          </div>
        </>
      )}
    </div>
  );
}

function RegistrationRow({ event, onUnregister }) {
  const { day, month } = dateParts(event.date);
  return (
    <div className="box list-row">
      <DateBox day={day} month={month} large />
      <div className="list-row__info">
        <div className="row" style={{ '--gap': '8px' }}><CategoryBadge category={event.category} /><SeatStatus event={event} /></div>
        <h3 className="h3">{event.title}</h3>
        <span className="muted">{event.club} · {formatDateTime(event.date)} · {event.location}</span>
      </div>
      <div className="row" style={{ '--gap': '8px' }}>
        <Link to={`/events/${event._id}`} className="btn btn-ghost">Voir le détail</Link>
        {onUnregister && <button type="button" className="btn btn-secondary" onClick={() => onUnregister(event)}>Se désinscrire</button>}
      </div>
    </div>
  );
}
