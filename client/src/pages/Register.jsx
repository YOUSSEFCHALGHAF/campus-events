import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/FormField';
import { FIELDS_OF_STUDY, fieldErrors } from '../utils/format';

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', field: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage('');
    const data = { ...form };
    if (!data.field) delete data.field; // la filière est optionnelle
    try {
      await register(data);
      navigate('/', { replace: true });
    } catch (err) {
      if (err.status === 409) setErrors({ email: err.message }); // email déjà utilisé
      else if (err.status === 422) setErrors(fieldErrors(err.errors));
      else setMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <h1>Créer un compte</h1>
      <p className="muted">Inscrivez-vous en une minute pour rejoindre les événements.</p>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        {message && <div className="alert alert-error" role="alert">{message}</div>}
        <FormField id="name" label="Nom complet" value={form.name} onChange={handleChange}
          error={errors.name} autoComplete="name" placeholder="Ex. Sara Ben Ali" />
        <FormField id="email" label="Adresse email" type="email" value={form.email} onChange={handleChange}
          error={errors.email} autoComplete="email" placeholder="prenom.nom@campus.tn" />
        <FormField id="password" label="Mot de passe" type="password" value={form.password} onChange={handleChange}
          error={errors.password} hint="8 caractères minimum" autoComplete="new-password" />
        <FormField id="field" label="Filière (optionnel)" as="select" value={form.field} onChange={handleChange} error={errors.field}>
          <option value="">Choisir une filière</option>
          {FIELDS_OF_STUDY.map((f) => <option key={f} value={f}>{f}</option>)}
        </FormField>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Création…' : 'Créer mon compte'}
        </button>
      </form>
      <p className="muted">Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
    </div>
  );
}
