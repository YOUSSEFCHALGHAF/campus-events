import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { eventsApi } from '../api/endpoints.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import EventCard from '../components/EventCard.jsx';
import Pagination from '../components/Pagination.jsx';
import Icon from '../components/Icon.jsx';
import { CardSkeletons, EmptyState, ErrorState } from '../components/ui.jsx';
import { CATEGORIES } from '../utils/format.js';

const PAGE_SIZE = 9;

// Écran 01 — Liste des événements (F3), recherche et filtre côté API (F4), pagination (F10).
// Les filtres sont gardés dans l'URL (?q=&category=&page=) : le bouton Retour fonctionne.
export default function EventsList() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const page = Number(params.get('page')) || 1;
  const [search, setSearch] = useState(q);

  // Recherche « en direct » avec un petit délai pour ne pas appeler l'API à chaque touche
  useEffect(() => {
    if (search === q) return undefined;
    const t = setTimeout(() => update({ q: search, page: '' }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function update(changes) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  }

  const { data, error, loading, reload } = useAsync(
    () => eventsApi.list({ q, category, page, limit: PAGE_SIZE }),
    [q, category, page]
  );

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1 className="h1">Les événements des clubs du campus</h1>
          <p className="lead">
            Robotique, théâtre, sport, entrepreneuriat… Trouvez un événement et réservez votre place en un clic.
          </p>
          <Link to="/events/new" className="btn btn-primary">Publier un événement</Link>
        </div>
      </section>

      <div className="container page" style={{ gap: 32 }}>
        <div className="spread">
          <div className="row" style={{ '--gap': '24px' }}>
            <label className="search">
              <Icon name="search" size={18} className="muted" />
              <span className="sr-only">Rechercher un événement</span>
              <input
                type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un événement (ex. robot)…"
              />
            </label>
            <div className="row" style={{ '--gap': '8px' }} role="group" aria-label="Filtrer par catégorie">
              <button type="button" className={`chip${!category ? ' is-active' : ''}`} aria-pressed={!category}
                onClick={() => update({ category: '', page: '' })}>Toutes</button>
              {CATEGORIES.map((c) => (
                <button key={c.value} type="button" className={`chip${category === c.value ? ' is-active' : ''}`}
                  aria-pressed={category === c.value} onClick={() => update({ category: c.value, page: '' })}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          {data && <span className="muted">{data.total} événement{data.total > 1 ? 's' : ''} à venir</span>}
        </div>

        {error && <ErrorState error={error} onRetry={reload} />}
        {!error && loading && !data && <CardSkeletons />}
        {!error && data && data.items.length === 0 && (
          <EmptyState message={q || category ? 'Aucun événement ne correspond à votre recherche.' : 'Aucun événement à venir pour le moment.'}>
            {q || category ? (
              <button type="button" className="btn btn-secondary" onClick={() => { setSearch(''); setParams({}); }}>
                Effacer les filtres
              </button>
            ) : user ? (
              <Link to="/events/new" className="btn btn-primary">Publier le premier événement</Link>
            ) : null}
          </EmptyState>
        )}
        {!error && data && data.items.length > 0 && (
          <div className="event-grid" style={{ opacity: loading ? 0.6 : 1 }}>
            {data.items.map((e) => <EventCard key={e._id} event={e} />)}
          </div>
        )}
        {data && (
          <Pagination page={data.page} totalPages={data.totalPages} onChange={(p) => update({ page: p > 1 ? String(p) : '' })} />
        )}
      </div>
    </>
  );
}
