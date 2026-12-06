import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';
import { initials } from '../utils/format.js';

// Navbar : les liens dépendent de la session (maquette, composant « Barre de navigation »).
export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const close = () => setOpen(false);

  function handleLogout() {
    logout();
    close();
    navigate('/');
  }

  return (
    <header className={`navbar${open ? ' is-open' : ''}`}>
      <div className="container navbar__inner">
        <div className="navbar__left">
          <Link to="/" className="logo" onClick={close}>
            <span className="logo__mark">CE</span>CampusEvents
          </Link>
          <nav className="navbar__links" aria-label="Navigation principale">
            <NavLink to="/" end onClick={close}>Événements</NavLink>
            {user && (
              <>
                <NavLink to="/events/new" onClick={close}>Publier</NavLink>
                <NavLink to="/me/registrations" onClick={close}>Mes inscriptions</NavLink>
                <NavLink to="/me/events" onClick={close}>Mes événements</NavLink>
              </>
            )}
          </nav>
        </div>
        <div className="navbar__right">
          {user ? (
            <>
              <Link to="/me/profile" className="navbar__user" onClick={close} title="Mon profil">
                <span className="avatar">{initials(user.name)}</span>
                {user.name}
              </Link>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/login" state={{ from: location }} className="btn btn-ghost" onClick={close}>Se connecter</Link>
              <Link to="/register" className="btn btn-primary" onClick={close}>Créer un compte</Link>
            </>
          )}
        </div>
        <button
          type="button" className="btn btn-ghost navbar__toggle" aria-expanded={open}
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOpen((o) => !o)}
        >
          <Icon name="menu" size={22} />
        </button>
      </div>
    </header>
  );
}
