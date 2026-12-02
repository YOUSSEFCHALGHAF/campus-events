export const CATEGORIES = [
  { value: 'sport', label: 'Sport' },
  { value: 'culture', label: 'Culture' },
  { value: 'sciences', label: 'Sciences' },
  { value: 'autre', label: 'Autre' },
];

export const FIELDS_OF_STUDY = ['Génie logiciel', 'Génie informatique', 'Génie électrique', 'Génie mécanique', 'Autre'];

export const categoryLabel = (value) => CATEGORIES.find((c) => c.value === value)?.label || value;

// « sam. 5 déc. 2026 · 14:00 »
export function formatDate(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

// « samedi 5 décembre 2026 à 14:00 »
export function formatLongDate(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} à ${time}`;
}

// Texte et niveau (pour la couleur) des places restantes.
export function seatsInfo(event) {
  const left = event.remainingSeats ?? event.capacity - (event.participants?.length || 0);
  if (left <= 0) return { left: 0, label: 'Complet', level: 'full' };
  const label = `${left} ${left > 1 ? 'places restantes' : 'place restante'}`;
  return { left, label, level: left <= 5 ? 'low' : 'ok' };
}

// Transforme [{ field, message }] (réponse 422) en { field: message }.
export function fieldErrors(errors = []) {
  return Object.fromEntries(errors.map((e) => [e.field, e.message]));
}

// Date ISO -> valeur d'un <input type="datetime-local"> (« 2026-12-05T14:00 », heure locale).
export function toInputDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Un événement est-il encore ouvert (publié et à venir) ?
export const isUpcoming = (event) => event.status === 'published' && new Date(event.date) > new Date();
