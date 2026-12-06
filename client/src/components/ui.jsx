// Petits composants d'interface réutilisés partout (badges, alertes, états).
import Icon from './Icon.jsx';
import { categoryLabel, seatStatus } from '../utils/format.js';

export function CategoryBadge({ category }) {
  return <span className={`badge badge-${category}`}>{categoryLabel(category)}</span>;
}

export function SeatStatus({ event }) {
  const { tone, label } = seatStatus(event);
  return <span className={`seat seat-${tone}`}>{label}</span>;
}

export function Alert({ tone = 'danger', children }) {
  const icon = tone === 'success' ? 'check' : 'alert';
  return (
    <div className={`alert alert-${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon name={icon} size={18} />
      <div>{children}</div>
    </div>
  );
}

export function Loader({ label = 'Chargement…' }) {
  return (
    <div className="center" role="status">
      <div className="spinner" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

// État d'erreur avec bouton « Réessayer » (maquette, écran 09)
export function ErrorState({ error, onRetry }) {
  return (
    <div className="alert alert-danger" role="alert" style={{ alignItems: 'center', padding: '16px 20px' }}>
      <Icon name="alert" size={24} />
      <div style={{ flex: 1 }}>
        <div className="strong">Impossible de charger les données</div>
        <div className="muted">{error?.message || 'Une erreur est survenue.'}</div>
      </div>
      {onRetry && <button type="button" className="btn btn-secondary" onClick={onRetry}>Réessayer</button>}
    </div>
  );
}

export function EmptyState({ icon = 'calendar', message, children }) {
  return (
    <div className="empty">
      <Icon name={icon} size={40} />
      <p>{message}</p>
      {children}
    </div>
  );
}

export function DateBox({ day, month, large = false }) {
  return (
    <div className={`date-box${large ? ' date-box--large' : ''}`}>
      <span className="date-box__day">{day}</span>
      <span className="date-box__month">{month}</span>
    </div>
  );
}

// Squelettes de cartes affichés pendant le chargement de la liste
export function CardSkeletons({ count = 6 }) {
  return (
    <div className="event-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="event-card">
          <div className="skeleton" style={{ height: 112, borderRadius: 0 }} />
          <div className="event-card__body">
            <div className="skeleton" style={{ height: 14, width: 140 }} />
            <div className="skeleton" style={{ height: 20, width: '80%' }} />
            <div className="skeleton" style={{ height: 14, width: '60%' }} />
            <div className="skeleton" style={{ height: 14, width: '70%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
