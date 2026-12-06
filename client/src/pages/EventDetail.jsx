import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { eventsApi } from '../api/endpoints.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import FormField from '../components/FormField.jsx';
import { Alert, CategoryBadge, ErrorState, Loader, SeatStatus } from '../components/ui.jsx';
import { formatLongDate, formatTime, initials } from '../utils/format.js';
import NotFound from './NotFound.jsx';

// Écran 02 — Détail d'un événement (F5), inscription (F8), commentaires (F11).
export default function EventDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: event, error, loading, reload, setData } = useAsync(() => eventsApi.get(id), [id, user?._id]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null); // { tone, text }

  if (loading && !event) return <Loader />;
  if (error?.status === 404 || error?.status === 400) return <NotFound message="Cet événement n'existe pas ou a été supprimé." />;
  if (error) return <div className="container page"><ErrorState error={error} onRetry={reload} /></div>;

  const canManage = event.isOrganizer || isAdmin;
  const full = event.remainingSeats <= 0;
  const percent = Math.min(100, Math.round((event.participantsCount / event.capacity) * 100));

  async function register() {
    setBusy(true); setFeedback(null);
    try {
      setData(await eventsApi.register(id));
      setFeedback({ tone: 'success', text: 'Inscription confirmée. Retrouvez-la dans « Mes inscriptions ».' });
    } catch (err) {
      setFeedback({ tone: 'danger', text: err.message });
      reload(); // l'état a peut-être changé (ex. complet entre-temps)
    } finally { setBusy(false); }
  }

  async function unregister() {
    setBusy(true); setFeedback(null);
    try {
      await eventsApi.unregister(id);
      await reload();
      setFeedback({ tone: 'success', text: 'Vous êtes désinscrit : votre place est libérée.' });
    } catch (err) {
      setFeedback({ tone: 'danger', text: err.message });
    } finally { setBusy(false); }
  }

  async function remove() {
    if (!window.confirm(`Supprimer définitivement « ${event.title} » ?`)) return;
    try {
      await eventsApi.remove(id);
      navigate('/me/events', { replace: true });
    } catch (err) { setFeedback({ tone: 'danger', text: err.message }); }
  }

  // Bouton principal : un seul état à la fois (maquette, encadré d'inscription)
  let action;
  if (event.status === 'cancelled') action = <button type="button" className="btn btn-block btn-disabled" disabled>Événement annulé</button>;
  else if (event.isPast) action = <button type="button" className="btn btn-block btn-disabled" disabled>Événement terminé</button>;
  else if (!user) action = <Link to="/login" state={{ from: location }} className="btn btn-primary btn-block">Connectez-vous pour vous inscrire</Link>;
  else if (event.isRegistered) action = <button type="button" className="btn btn-secondary btn-block" onClick={unregister} disabled={busy}>Se désinscrire</button>;
  else if (full) action = <button type="button" className="btn btn-block btn-disabled" disabled>Complet</button>;
  else action = <button type="button" className="btn btn-primary btn-block" onClick={register} disabled={busy}>{busy ? 'Inscription…' : 'S’inscrire à l’événement'}</button>;

  return (
    <div className="container page">
      <Link to="/" className="row strong" style={{ '--gap': '8px' }}><Icon name="back" size={18} />Retour aux événements</Link>

      <div className="detail">
        <article className="stack" style={{ '--gap': '20px' }}>
          <div className="detail__banner"><Icon name="calendar" size={56} /></div>
          <div className="row" style={{ '--gap': '8px' }}>
            <CategoryBadge category={event.category} />
            <SeatStatus event={event} />
          </div>
          <h1 className="h1">{event.title}</h1>
          <p className="lead">Proposé par le {event.club}</p>
          <h2 className="h3">Description</h2>
          <p className="muted" style={{ margin: 0, whiteSpace: 'pre-line' }}>{event.description}</p>

          <div className="box row" style={{ padding: 20 }}>
            <span className="avatar" style={{ width: 44, height: 44 }}>{initials(event.organizer?.name)}</span>
            <div className="stack" style={{ '--gap': '2px' }}>
              <span className="strong">{event.organizer?.name}</span>
              <span className="caption">Organisateur · {event.club}</span>
            </div>
          </div>

          <Comments eventId={id} />
        </article>

        <aside className="box box-raised sidebar" aria-label="Inscription">
          <div className="info-row"><Icon name="calendar" />
            <div><div className="strong">{formatLongDate(event.date)}</div><div className="caption">{formatTime(event.date)}</div></div>
          </div>
          <div className="info-row"><Icon name="pin" />
            <div><div className="strong">{event.location}</div><div className="caption">Lieu de l'événement</div></div>
          </div>
          <div className="info-row"><Icon name="users" />
            <div><div className="strong">{event.participantsCount} inscrit{event.participantsCount > 1 ? 's' : ''} sur {event.capacity} places</div>
              <div className="caption">Capacité fixée par l'organisateur</div></div>
          </div>
          <div className="stack" style={{ '--gap': '8px' }}>
            <div className="progress" role="progressbar" aria-valuenow={event.participantsCount} aria-valuemin={0} aria-valuemax={event.capacity}
              aria-label="Places occupées">
              <div className={`progress__bar${full ? ' is-full' : ''}`} style={{ width: `${percent}%` }} />
            </div>
            <div className="spread"><span className="label">{event.participantsCount} / {event.capacity}</span><SeatStatus event={event} /></div>
          </div>

          {feedback && <Alert tone={feedback.tone}>{feedback.text}</Alert>}
          {action}
          {event.isRegistered && !event.isPast && (
            <span className="caption">Vous pourrez vous désinscrire à tout moment depuis « Mes inscriptions ».</span>
          )}

          {canManage && (
            <div className="stack" style={{ '--gap': '8px', borderTop: '1px solid var(--neutral-200)', paddingTop: 16 }}>
              <span className="label muted">{event.isOrganizer ? 'Vous organisez cet événement' : 'Administration'}</span>
              <div className="row" style={{ '--gap': '8px' }}>
                <Link to={`/events/${id}/edit`} className="btn btn-secondary btn-sm"><Icon name="edit" size={16} />Modifier</Link>
                <button type="button" className="btn btn-danger btn-sm" onClick={remove}><Icon name="trash" size={16} />Supprimer</button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

// Commentaires (F11) : liste, ajout si connecté, suppression par l'auteur
function Comments({ eventId }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const { data: comments, error, loading, reload, setData } = useAsync(() => eventsApi.comments(eventId), [eventId]);
  const [text, setText] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [sending, setSending] = useState(false);

  async function send(e) {
    e.preventDefault();
    setSending(true); setFieldError('');
    try {
      const created = await eventsApi.addComment(eventId, text);
      setData((list) => [...(list || []), created]);
      setText('');
    } catch (err) {
      setFieldError(err.fieldErrors?.().text || err.message);
    } finally { setSending(false); }
  }

  async function remove(id) {
    try {
      await eventsApi.removeComment(id);
      setData((list) => list.filter((c) => c._id !== id));
    } catch (err) { setFieldError(err.message); }
  }

  return (
    <section className="stack" aria-labelledby="comments-title">
      <h2 id="comments-title" className="h3">Commentaires{comments ? ` (${comments.length})` : ''}</h2>
      {loading && !comments && <span className="caption">Chargement des commentaires…</span>}
      {error && <ErrorState error={error} onRetry={reload} />}
      {comments?.length === 0 && <span className="muted">Aucun commentaire pour le moment.</span>}
      {comments?.map((c) => (
        <div key={c._id} className="comment">
          <span className="avatar avatar-neutral">{initials(c.author?.name)}</span>
          <div className="comment__bubble">
            <div className="spread">
              <div className="row" style={{ '--gap': '8px' }}>
                <span className="strong">{c.author?.name}</span>
                <span className="caption" style={{ color: 'var(--neutral-400)' }}>{new Date(c.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </div>
              {user && (String(c.author?._id) === String(user._id) || isAdmin) && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(c._id)} aria-label="Supprimer le commentaire">
                  <Icon name="trash" size={16} />
                </button>
              )}
            </div>
            <span className="muted">{c.text}</span>
          </div>
        </div>
      ))}
      {user ? (
        <form className="row" style={{ alignItems: 'flex-end' }} onSubmit={send}>
          <FormField label="Ajouter un commentaire" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Votre message (500 caractères max.)" maxLength={500} error={fieldError} className="grow" />
          <button type="submit" className="btn btn-primary" disabled={sending || !text.trim()}>Publier</button>
        </form>
      ) : (
        <span className="muted"><Link to="/login" state={{ from: location }}>Connectez-vous</Link> pour commenter.</span>
      )}
    </section>
  );
}
