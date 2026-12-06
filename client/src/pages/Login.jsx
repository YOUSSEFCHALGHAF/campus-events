import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import { Alert } from '../components/ui.jsx';

// Écran 03 — Connexion (F1). Après connexion : retour à la page demandée (F2).
export default function Login() {
  const { user, login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname ? `${location.state.from.pathname}${location.state.from.search || ''}` : '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user && !submitting) return <Navigate to={from} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true); setError(null); setFieldErrors({});
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.status === 422 ? null : err.message);
      setFieldErrors(err.fieldErrors?.() || {});
      setSubmitting(false);
    }
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className="auth-wrap">
      <form className="box box-raised auth-card" onSubmit={handleSubmit} noValidate>
        <span className="logo__mark">CE</span>
        <h1 className="h2">Connexion</h1>
        <p className="muted" style={{ margin: 0 }}>Connectez-vous pour vous inscrire aux événements et publier ceux de votre club.</p>
        {sessionExpired && !error && <Alert tone="warning">Votre session a expiré. Reconnectez-vous.</Alert>}
        {location.state?.from && !sessionExpired && !error && <Alert tone="info">Connectez-vous pour accéder à cette page.</Alert>}
        {error && <Alert>{error}</Alert>}
        <FormField label="Adresse email" type="email" autoComplete="email" value={form.email} onChange={set('email')}
          error={fieldErrors.email} placeholder="prenom@campus.tn" required />
        <FormField label="Mot de passe" type="password" autoComplete="current-password" value={form.password}
          onChange={set('password')} error={fieldErrors.password} required />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Connexion…' : 'Se connecter'}
        </button>
        <p className="muted" style={{ margin: 0, textAlign: 'center' }}>
          Pas encore de compte ? <Link to="/register" state={location.state} className="strong">Créer un compte</Link>
        </p>
      </form>
    </div>
  );
}
