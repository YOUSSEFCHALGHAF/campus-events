// Formats de dates en français (NF-E4) et état des places.

const pad = (n) => String(n).padStart(2, '0');

// « sam. 12 déc. 2026 · 14 h 00 »
export function formatDateTime(value) {
  const d = new Date(value);
  const day = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return `${capitalize(day)} · ${pad(d.getHours())} h ${pad(d.getMinutes())}`;
}

// « Samedi 12 décembre 2026 »
export function formatLongDate(value) {
  return capitalize(new Date(value).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
}

export function formatTime(value) {
  const d = new Date(value);
  return `${pad(d.getHours())} h ${pad(d.getMinutes())}`;
}

export function formatShortDate(value) {
  return new Date(value).toLocaleDateString('fr-FR');
}

// { day: '12', month: 'DÉC.' } pour le petit encart de date des cartes
export function dateParts(value) {
  const d = new Date(value);
  return { day: String(d.getDate()), month: d.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase() };
}

// Valeur pour <input type="datetime-local"> (heure locale, sans secondes)
export function toDateTimeLocal(value) {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

export const CATEGORIES = [
  { value: 'sport', label: 'Sport' },
  { value: 'culture', label: 'Culture' },
  { value: 'sciences', label: 'Sciences' },
  { value: 'autre', label: 'Autre' },
];
export const categoryLabel = (v) => CATEGORIES.find((c) => c.value === v)?.label ?? v;

// Statut des places, identique au composant « Statut places » de la maquette
export function seatStatus(event) {
  if (event.status === 'cancelled') return { tone: 'neutral', label: 'Annulé' };
  if (event.isPast) return { tone: 'neutral', label: 'Terminé' };
  const n = event.remainingSeats;
  if (n <= 0) return { tone: 'danger', label: 'Complet' };
  const label = `${n} place${n > 1 ? 's' : ''} restante${n > 1 ? 's' : ''}`;
  return { tone: n <= 5 ? 'warning' : 'success', label };
}
