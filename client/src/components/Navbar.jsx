import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <Link to="/" className="logo">
            <span className="logo-mark" aria-hidden="true">CE</span>
            CampusEvents
          </Link>
          <nav aria-label="Navigation principale" className="nav">
            <NavLink to="/" end className={linkClass}>Événements</NavLink>
            {user && <NavLink to="/me/registrations" className={linkClass}>Mes inscriptions</NavLink>}
            {user && <NavLink to="/me/events" className={linkClass}>Mes événements</NavLink>}
          </nav>
        </div>

        <div className="navbar-right">
          {user ? (
            <>
              <Link to="/events/new" className="btn btn-primary">+ Publier un événement</Link>
              <NavLink to="/me/profile" className={linkClass} title="Mon profil">{user.name}</NavLink>
              <button type="button" className="btn-link" onClick={handleLogout}>Déconnexion</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Connexion</NavLink>
              <Link to="/register" className="btn btn-primary">Créer un compte</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
