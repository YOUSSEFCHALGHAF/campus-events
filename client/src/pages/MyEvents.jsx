import { useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi, meApi } from '../api/endpoints.js';
import { useAsync } from '../hooks/useAsync.js';
import Icon from '../components/Icon.jsx';
import { Alert, CategoryBadge, DateBox, EmptyState, ErrorState, Loader, SeatStatus } from '../components/ui.jsx';
import { dateParts, formatDateTime } from '../utils/format.js';

// Écran 07 — Mes événements organisés et leurs inscrits (F9), export CSV (F16)
export default function MyEvents() {
  const { data, error, loading, reload, setData } = useAsync(() => meApi.events(), []);
  const [feedback, setFeedback] = useState(null);
  const total = (data || []).reduce((n, e) => n + e.participantsCount, 0);

  async function remove(event) {
    if (!window.confirm(`Supprimer définitivement « ${event.title} » ?`)) return;
    try {
      await eventsApi.remove(event._id);
      setData((list) => list.filter((e) => e._id !== event._id));
      setFeedback({ tone: 'success', text: `« ${event.title} » a été supprimé.` });
    } catch (err) { setFeedback({ tone: 'danger', text: err.message }); }
  }

  async function exportCsv(event) {
    try {
      const blob = await eventsApi.exportCsv(event._id);
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: `inscrits-${event.title}.csv` });
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { setFeedback({ tone: 'danger', text: err.message }); }
  }

  return (
    <div className="container page">
      <div className="spread">
        <div className="stack" style={{ '--gap': '8px' }}>
          <h1 className="h1">Mes événements organisés</h1>
          {data && <p className="lead">{data.length} événement{data.length > 1 ? 's' : ''} publié{data.length > 1 ? 's' : ''} · {total} inscrit{total > 1 ? 's' : ''} au total</p>}
        </div>
        <Link to="/events/new" className="btn btn-primary"><Icon name="plus" size={18} />Publier un événement</Link>
      </div>
      {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}
      {loading && !data && <Loader />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data?.length === 0 && (
        <EmptyState message="Vous n'avez publié aucun événement.">
          <Link to="/events/new" className="btn btn-primary">Publier mon premier événement</Link>
        </EmptyState>
      )}
      {data?.map((e) => <OrganizedEvent key={e._id} event={e} onRemove={remove} onExport={exportCsv} />)}
    </div>
  );
}

const PREVIEW = 5;

function OrganizedEvent({ event, onRemove, onExport }) {
  const [showAll, setShowAll] = useState(false);
  const { day, month } = dateParts(event.date);
  const people = showAll ? event.participants : event.participants.slice(0, PREVIEW);

  return (
    <section className="box stack" style={{ '--gap': '20px' }}>
      <div className="row" style={{ '--gap': '20px' }}>
        <DateBox day={day} month={month} large />
        <div className="list-row__info">
          <div className="row" style={{ '--gap': '8px' }}><CategoryBadge category={event.category} /><SeatStatus event={event} /></div>
          <Link to={`/events/${event._id}`} className="h3" style={{ color: 'var(--neutral-900)' }}>{event.title}</Link>
          <span className="muted">{formatDateTime(event.date)} · {event.location} · {event.participantsCount} inscrit{event.participantsCount > 1 ? 's' : ''} sur {event.capacity}</span>
        </div>
        <div className="row" style={{ '--gap': '8px' }}>
          <button type="button" className="btn btn-ghost" onClick={() => onExport(event)} disabled={!event.participantsCount}>
            <Icon name="download" size={18} />Exporter CSV
          </button>
          <Link to={`/events/${event._id}/edit`} className="btn btn-secondary">Modifier</Link>
          <button type="button" className="btn btn-danger" onClick={() => onRemove(event)}>Supprimer</button>
        </div>
      </div>

      {event.participantsCount === 0 ? (
        <span className="muted">Aucun inscrit pour le moment.</span>
      ) : (
        <>
          <div className="spread">
            <span className="strong">Liste des inscrits ({event.participantsCount})</span>
            <span className="caption" style={{ color: 'var(--neutral-400)' }}>Visible uniquement par l'organisateur</span>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Nom</th><th>Email</th><th>Filière</th></tr></thead>
              <tbody>
                {people.map((p) => (
                  <tr key={p._id}><td>{p.name}</td><td><a href={`mailto:${p.email}`}>{p.email}</a></td><td>{p.field || '—'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {event.participants.length > PREVIEW && (
            <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowAll((s) => !s)}>
              {showAll ? 'Réduire la liste' : `Voir les ${event.participants.length} inscrits`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
