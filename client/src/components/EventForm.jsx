import { useState } from 'react';
import FormField from './FormField.jsx';
import { CATEGORIES, toDateTimeLocal } from '../utils/format.js';

const EMPTY = { title: '', description: '', club: '', category: 'sciences', date: '', location: '', capacity: 20 };

// EventForm : formulaire de publication ET de modification (F6, F7).
// La validation de référence est faite par l'API : ses erreurs 422
// (prop `errors`) s'affichent sous les champs concernés.
export default function EventForm({ initialValues, onSubmit, onCancel, submitLabel, submitting, errors = {} }) {
  const [values, setValues] = useState(() =>
    initialValues ? { ...EMPTY, ...initialValues, date: toDateTimeLocal(initialValues.date) } : EMPTY
  );
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      club: values.club.trim(),
      category: values.category,
      // L'heure saisie est locale ; on l'envoie en ISO (UTC) à l'API
      date: values.date ? new Date(values.date).toISOString() : '',
      location: values.location.trim(),
      capacity: Number(values.capacity),
    });
  }

  return (
    <form className="box stack" style={{ '--gap': '20px', padding: 32 }} onSubmit={handleSubmit} noValidate>
      <FormField label="Titre *" value={values.title} onChange={set('title')} error={errors.title}
        help="3 à 100 caractères." maxLength={100} required placeholder="Atelier robotique : construire un robot suiveur" />
      <FormField as="textarea" label="Description *" value={values.description} onChange={set('description')}
        error={errors.description} required placeholder="Programme, public visé, matériel à apporter…" />
      <div className="form-row">
        <FormField label="Club *" value={values.club} onChange={set('club')} error={errors.club} required placeholder="Club Robotique" />
        <FormField as="select" label="Catégorie *" value={values.category} onChange={set('category')} error={errors.category}>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </FormField>
      </div>
      <div className="form-row">
        <FormField type="datetime-local" label="Date et heure *" value={values.date} onChange={set('date')}
          error={errors.date} required min={toDateTimeLocal(new Date())} />
        <FormField label="Lieu *" value={values.location} onChange={set('location')} error={errors.location}
          required placeholder="Salle B12, bâtiment Polytech" />
      </div>
      <div className="form-row">
        <FormField type="number" label="Capacité (places) *" value={values.capacity} onChange={set('capacity')}
          error={errors.capacity} help="Au moins 1 place." min={1} step={1} required />
      </div>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        {onCancel && <button type="button" className="btn btn-secondary" onClick={onCancel}>Annuler</button>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
