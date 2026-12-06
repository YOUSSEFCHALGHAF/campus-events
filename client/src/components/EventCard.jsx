import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { CategoryBadge, DateBox, SeatStatus } from './ui.jsx';
import { dateParts, formatDateTime } from '../utils/format.js';

// EventCard : résumé d'un événement dans la liste (F3). Clic → détail.
export default function EventCard({ event }) {
  const { day, month } = dateParts(event.date);
  return (
    <Link to={`/events/${event._id}`} className={`event-card${event.status === 'cancelled' ? ' is-cancelled' : ''}`}>
      <div className="event-card__cover">
        <DateBox day={day} month={month} />
      </div>
      <div className="event-card__body">
        <div className="row" style={{ '--gap': '8px' }}>
          <CategoryBadge category={event.category} />
          <SeatStatus event={event} />
        </div>
        <h3 className="event-card__title">{event.title}</h3>
        <span className="caption">{event.club}</span>
        <span className="meta"><Icon name="calendar" size={16} />{formatDateTime(event.date)}</span>
        <span className="meta"><Icon name="pin" size={16} />{event.location}</span>
      </div>
    </Link>
  );
}
