import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/FormField';
import { fieldErrors } from '../utils/format';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage('');
    try {
      await login(form.email, form.password);
      navigate(redirectTo, { replace: true }); // retour à la page demandée (ex. le détail d'un événement)
    } catch (err) {
      setErrors(fieldErrors(err.errors)); // 422 : erreurs sous les champs
      setMessage(err.message);            // 401 : « Email ou mot de passe incorrect »
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <h1>Connexion</h1>
      <p className="muted">Accédez à vos inscriptions et à vos événements.</p>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        {message && <div className="alert alert-error" role="alert">{message}</div>}
        <FormField id="email" label="Adresse email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange} error={errors.email} placeholder="prenom.nom@campus.tn" />
        <FormField id="password" label="Mot de passe" type="password" autoComplete="current-password"
          value={form.password} onChange={handleChange} error={errors.password} />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
      <p className="muted">Pas encore de compte ? <Link to="/register">Créer un compte</Link></p>
    </div>
  );
}
