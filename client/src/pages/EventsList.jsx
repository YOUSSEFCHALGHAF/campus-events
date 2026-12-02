import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getEvents } from '../api/events';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { CATEGORIES } from '../utils/format';

const LIMIT = 6;

// F3 (liste), F4 (recherche + filtre côté API), F10 (pagination)
export default function EventsList() {
  // Les filtres sont gardés dans l'URL (?q=&category=&page=) : le bouton Retour et le partage du lien marchent.
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const page = Number(searchParams.get('page')) || 1;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false; // évite d'afficher une réponse arrivée trop tard
    setLoading(true);
    setError('');
    getEvents({ q, category, page, limit: LIMIT })
      .then((res) => { if (!ignore) setData(res); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [q, category, page, reload]);

  const updateParams = (changes) => {
    const next = { q, category, page: 1, ...changes };
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== 1));
    setSearchParams(clean);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ q: e.target.elements.q.value.trim() });
  };

  return (
    <>
      <div className="page-head">
        <h1>Les événements du campus</h1>
        <p className="muted">Ateliers, tournois, soirées : inscrivez-vous aux activités des clubs étudiants, dans la limite des places disponibles.</p>
      </div>

      <section className="card toolbar" aria-label="Recherche et filtres">
        <form className="search" role="search" onSubmit={handleSearch}>
          <label htmlFor="q" className="sr-only">Rechercher un événement</label>
          {/* key={q} : le champ se réinitialise si l'URL change (bouton Retour) */}
          <input id="q" key={q} name="q" type="search" className="input" placeholder="Rechercher par titre (ex. robot)" defaultValue={q} />
          <button type="submit" className="btn btn-primary">Rechercher</button>
        </form>
        <div className="pills" role="group" aria-label="Filtrer par catégorie">
          {[{ value: '', label: 'Toutes' }, ...CATEGORIES].map((c) => (
            <button key={c.value} type="button" aria-pressed={category === c.value}
              className={category === c.value ? 'pill pill-active' : 'pill'}
              onClick={() => updateParams({ category: c.value })}>
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {loading && <Loader />}
      {!loading && error && <ErrorMessage message={error} onRetry={() => setReload((n) => n + 1)} />}
      {!loading && !error && data && (
        data.items.length === 0 ? (
          <EmptyState title="Aucun événement ne correspond" text="Essayez un autre mot-clé ou la catégorie « Toutes »." />
        ) : (
          <>
            <p className="muted small">{data.total} {data.total > 1 ? 'événements à venir' : 'événement à venir'}, triés par date</p>
            <div className="grid">
              {data.items.map((event) => <EventCard key={event.id} event={event} />)}
            </div>
            {data.totalPages > 1 && (
              <nav className="pagination" aria-label="Pagination">
                <button type="button" className="btn btn-secondary" disabled={page <= 1}
                  onClick={() => updateParams({ page: page - 1 })}>Précédent</button>
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" aria-current={n === page ? 'page' : undefined}
                    className={n === page ? 'btn btn-primary' : 'btn btn-secondary'}
                    onClick={() => updateParams({ page: n })}>{n}</button>
                ))}
                <button type="button" className="btn btn-secondary" disabled={page >= data.totalPages}
                  onClick={() => updateParams({ page: page + 1 })}>Suivant</button>
              </nav>
            )}
          </>
        )
      )}
    </>
  );
}
