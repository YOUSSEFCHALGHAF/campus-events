import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import { Alert } from '../components/ui.jsx';

// Écran 04 — Créer un compte (F1). L'API renvoie directement un jeton : l'utilisateur est connecté.
export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const [form, setForm] = useState({ name: '', email: '', password: '', field: '' });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user && !submitting) return <Navigate to={from} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true); setError(null); setFieldErrors({});
    const payload = { name: form.name, email: form.email, password: form.password };
    if (form.field.trim()) payload.field = form.field.trim();
    try {
      await register(payload);
      navigate(from, { replace: true });
    } catch (err) {
      if (err.status === 409) setFieldErrors({ email: err.message }); // email déjà utilisé
      else if (err.status === 422) setFieldErrors(err.fieldErrors());
      else setError(err.message);
      setSubmitting(false);
    }
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className="auth-wrap">
      <form className="box box-raised auth-card" onSubmit={handleSubmit} noValidate>
        <span className="logo__mark">CE</span>
        <h1 className="h2">Créer un compte</h1>
        <p className="muted" style={{ margin: 0 }}>Rejoignez la plateforme des événements du campus.</p>
        {error && <Alert>{error}</Alert>}
        <FormField label="Nom complet" autoComplete="name" value={form.name} onChange={set('name')} error={fieldErrors.name} required />
        <FormField label="Adresse email" type="email" autoComplete="email" value={form.email} onChange={set('email')}
          error={fieldErrors.email} placeholder="prenom@campus.tn" required />
        <FormField label="Mot de passe" type="password" autoComplete="new-password" value={form.password}
          onChange={set('password')} error={fieldErrors.password} help="8 caractères minimum." minLength={8} required />
        <FormField label="Filière (optionnel)" value={form.field} onChange={set('field')} error={fieldErrors.field}
          placeholder="Master Génie Logiciel" />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Création…' : 'Créer mon compte'}
        </button>
        <p className="muted" style={{ margin: 0, textAlign: 'center' }}>
          Déjà inscrit ? <Link to="/login" state={location.state} className="strong">Se connecter</Link>
        </p>
      </form>
    </div>
  );
}
