import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import EventsList from './pages/EventsList.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import EventEdit from './pages/EventEdit.jsx';
import MyRegistrations from './pages/MyRegistrations.jsx';
import MyEvents from './pages/MyEvents.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

// Routes de l'interface (cahier des charges, section 9.1)
export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          {/* Public */}
          <Route path="/" element={<EventsList />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Connecté (F2) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/events/new" element={<EventEdit />} />
            <Route path="/events/:id/edit" element={<EventEdit />} />
            <Route path="/me/registrations" element={<MyRegistrations />} />
            <Route path="/me/events" element={<MyEvents />} />
            <Route path="/me/profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container spread">
          <span>CampusEvents · Mini-projet Technologies Web Avancées · MPGL2 2026/2027</span>
          <span>Polytech</span>
        </div>
      </footer>
    </div>
  );
}
