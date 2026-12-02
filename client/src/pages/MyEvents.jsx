import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyEvents } from '../api/me';
import { exportParticipants } from '../api/events';
import CategoryBadge from '../components/CategoryBadge';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/format';

// F9 (souhaitée) : mes événements publiés avec la liste des inscrits
export default function MyEvents() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);     // événement dont la liste est dépliée
  const [csvError, setCsvError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getMyEvents().then((list) => { setEvents(list); setError(''); }).catch((err) => setError(err.message));
  }, [reload]);

  const handleExport = async (id) => {
    setCsvError('');
    try {
      await exportParticipants(id);
    } catch (err) {
      setCsvError(err.message);
    }
  };

  if (error) return <ErrorMessage message={error} onRetry={() => setReload((n) => n + 1)} />;
  if (!events) return <Loader />;

  return (
    <>
      <div className="page-head page-head-row">
        <div>
          <h1>Mes événements organisés</h1>
          <p className="muted">Les événements que vous avez publiés et leurs inscrits.</p>
        </div>
        <Link to="/events/new" className="btn btn-primary">+ Publier un événement</Link>
      </div>
      {csvError && <div className="alert alert-error" role="alert">{csvError}</div>}
      {events.length === 0 ? (
        <EmptyState title="Vous n’avez publié aucun événement" text="Publiez votre premier événement : il apparaîtra ici avec ses inscrits." />
      ) : (
        <div className="row-list">
          {events.map((e) => {
            const open = openId === e.id;
            const count = e.participants.length;
            return (
              <article key={e.id} className="card organized">
                <div className="organized-head">
                  <div className="row-main">
                    <div className="event-card-top start">
                      <CategoryBadge category={e.category} />
                      {e.status === 'cancelled'
                        ? <span className="badge badge-cancelled">Annulé</span>
                        : <span className="badge badge-ok">Publié</span>}
                    </div>
                    <Link to={`/events/${e.id}`} className="row-title">{e.title}</Link>
                    <span className="small muted">{formatDate(e.date)} · {e.location}</span>
                  </div>
                  <div className="organized-count">
                    <strong>{count} / {e.capacity}</strong> inscrits
                    <div className="progress" aria-hidden="true">
                      <div className="progress-bar progress-ok" style={{ width: `${Math.round((count / e.capacity) * 100)}%` }} />
                    </div>
                  </div>
                  <div className="row-actions">
                    <Link to={`/events/${e.id}/edit`} className="btn btn-secondary">Modifier</Link>
                    <button type="button" className="btn btn-secondary" onClick={() => handleExport(e.id)} disabled={count === 0}>Exporter CSV</button>
                    <button type="button" className="btn btn-secondary" aria-expanded={open}
                      onClick={() => setOpenId(open ? null : e.id)}>
                      {open ? 'Masquer' : 'Voir'} les inscrits ({count})
                    </button>
                  </div>
                </div>
                {open && (
                  count === 0 ? <p className="muted participants-empty">Personne n’est encore inscrit.</p> : (
                    <div className="table-wrap">
                      <table>
                        <caption className="sr-only">Inscrits à {e.title}</caption>
                        <thead><tr><th scope="col">Nom</th><th scope="col">Email</th><th scope="col">Filière</th></tr></thead>
                        <tbody>
                          {e.participants.map((p) => (
                            <tr key={p._id}><td>{p.name}</td><td>{p.email}</td><td>{p.field || '—'}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
