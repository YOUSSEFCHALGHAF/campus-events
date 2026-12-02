import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from './FormField';
import { CATEGORIES, fieldErrors, toInputDate } from '../utils/format';

const EMPTY = { title: '', description: '', club: '', category: 'sciences', date: '', location: '', capacity: '' };

// Formulaire RÉUTILISABLE : publication (F6) et modification (F7).
// onSubmit reçoit les données prêtes pour l'API ; s'il lève une ApiError 422,
// les messages s'affichent sous les champs concernés.
export default function EventForm({ initialEvent, onSubmit, submitLabel, cancelTo = '/', minCapacity = 1 }) {
  const [values, setValues] = useState(() =>
    initialEvent
      ? {
          title: initialEvent.title,
          description: initialEvent.description,
          club: initialEvent.club,
          category: initialEvent.category,
          date: toInputDate(initialEvent.date),
          location: initialEvent.location,
          capacity: String(initialEvent.capacity),
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage('');
    // La date saisie est en heure locale : on l'envoie en ISO (UTC) à l'API.
    const payload = {
      ...values,
      date: values.date ? new Date(values.date).toISOString() : '',
      capacity: values.capacity === '' ? '' : Number(values.capacity),
    };
    try {
      await onSubmit(payload);
    } catch (err) {
      setErrors(fieldErrors(err.errors));
      setMessage(err.status === 422 ? 'Corrigez les champs en rouge.' : err.message); // 409, 403…
      setSubmitting(false);
    }
  };

  return (
    <form className="card form form-grid" onSubmit={handleSubmit} noValidate>
      {message && <div className="alert alert-error span-2" role="alert">{message}</div>}
      <div className="span-2">
        <FormField id="title" label="Titre de l’événement" value={values.title} onChange={handleChange}
          error={errors.title} hint="3 à 100 caractères" placeholder="Ex. Atelier robotique : bras articulé" />
      </div>
      <div className="span-2">
        <FormField id="description" label="Description" as="textarea" rows={5} value={values.description}
          onChange={handleChange} error={errors.description} placeholder="Programme, public visé, ce qu’il faut apporter…" />
      </div>
      <FormField id="club" label="Club organisateur" value={values.club} onChange={handleChange}
        error={errors.club} placeholder="Ex. Club Robotique" />
      <FormField id="category" label="Catégorie" as="select" value={values.category} onChange={handleChange} error={errors.category}>
        {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      </FormField>
      <FormField id="date" label="Date et heure" type="datetime-local" value={values.date} onChange={handleChange}
        error={errors.date} min={toInputDate(new Date().toISOString())} />
      <FormField id="location" label="Lieu" value={values.location} onChange={handleChange}
        error={errors.location} placeholder="Ex. Salle B12" />
      <FormField id="capacity" label="Capacité (nombre de places)" type="number" min={minCapacity} value={values.capacity}
        onChange={handleChange} error={errors.capacity}
        hint={minCapacity > 1 ? `Minimum ${minCapacity} (inscrits actuels)` : 'Au moins 1 place'} />
      <div className="form-actions span-2">
        <Link to={cancelTo} className="btn btn-secondary">Retour</Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
