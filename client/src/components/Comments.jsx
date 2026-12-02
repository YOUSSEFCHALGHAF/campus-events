import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { addComment, deleteComment, getComments } from '../api/events';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/format';
import ErrorMessage from './ErrorMessage';

const MAX = 500;

// F11 (souhaitée) : commentaires d'un événement
export default function Comments({ eventId }) {
  const { user } = useAuth();
  const location = useLocation();
  const [comments, setComments] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    getComments(eventId)
      .then((list) => { setComments(list); setLoadError(''); })
      .catch((err) => setLoadError(err.message));
  }, [eventId]);

  useEffect(load, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const created = await addComment(eventId, text);
      setComments([...comments, created]);
      setText('');
    } catch (err) {
      setError(err.errors?.[0]?.message || err.message);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteComment(id);
      setComments(comments.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card comments" aria-labelledby="comments-title">
      <h2 id="comments-title">Commentaires <span className="muted">({comments.length})</span></h2>
      {loadError && <ErrorMessage message={loadError} onRetry={load} />}
      {!loadError && comments.length === 0 && <p className="muted">Aucun commentaire pour l’instant.</p>}
      <ul className="comment-list">
        {comments.map((c) => (
          <li key={c.id} className="comment">
            <div className="comment-head">
              <span><strong>{c.author?.name || 'Utilisateur supprimé'}</strong> <span className="small muted">· {formatDate(c.createdAt)}</span></span>
              {user && (c.author?._id === user._id || user.role === 'admin') && (
                <button type="button" className="btn-link danger" onClick={() => handleDelete(c.id)}>Supprimer</button>
              )}
            </div>
            <p className="comment-text">{c.text}</p>
          </li>
        ))}
      </ul>
      {user ? (
        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="comment">Ajouter un commentaire</label>
            <textarea id="comment" className="input textarea" rows={3} maxLength={MAX} value={text}
              onChange={(e) => setText(e.target.value)} placeholder="Votre question ou remarque" />
            <span className="field-hint">{text.length} / {MAX}</span>
          </div>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={sending || !text.trim()}>
              {sending ? 'Envoi…' : 'Publier'}
            </button>
          </div>
        </form>
      ) : (
        <p className="muted"><Link to="/login" state={{ from: location }}>Connectez-vous</Link> pour commenter.</p>
      )}
    </section>
  );
}
