import { Link } from 'react-router-dom';
import CategoryBadge from './CategoryBadge';
import { formatDate, seatsInfo } from '../utils/format';

// Carte d'un événement dans la liste (F3)
export default function EventCard({ event }) {
  const seats = seatsInfo(event);
  const percent = Math.min(100, Math.round(((event.capacity - seats.left) / event.capacity) * 100));

  return (
    <article className="card event-card">
      <div className="event-card-top">
        <CategoryBadge category={event.category} />
        <span className="small muted">{event.club}</span>
      </div>
      <h2 className="event-card-title">
        <Link to={`/events/${event.id}`}>{event.title}</Link>
      </h2>
      <ul className="meta">
        <li>{formatDate(event.date)}</li>
        <li>{event.location}</li>
      </ul>
      <div className="seats">
        <div className="seats-row">
          <span className={`seats-label seats-${seats.level}`}>{seats.label}</span>
          <span className="small muted">{event.capacity - seats.left} / {event.capacity} inscrits</span>
        </div>
        <div className="progress" aria-hidden="true">
          <div className={`progress-bar progress-${seats.level}`} style={{ width: `${percent}%` }} />
        </div>
      </div>
      <Link to={`/events/${event.id}`} className="btn btn-secondary btn-block">Voir le détail</Link>
    </article>
  );
}
