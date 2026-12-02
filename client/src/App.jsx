import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import EventsList from './pages/EventsList';
import EventDetail from './pages/EventDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import EventCreate from './pages/EventCreate';
import EventEdit from './pages/EventEdit';
import MyRegistrations from './pages/MyRegistrations';
import MyEvents from './pages/MyEvents';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container page">
        <Routes>
          {/* Pages publiques */}
          <Route path="/" element={<EventsList />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Pages réservées (F2) */}
          <Route path="/events/new" element={<ProtectedRoute><EventCreate /></ProtectedRoute>} />
          <Route path="/events/:id/edit" element={<ProtectedRoute><EventEdit /></ProtectedRoute>} />
          <Route path="/me/registrations" element={<ProtectedRoute><MyRegistrations /></ProtectedRoute>} />
          <Route path="/me/events" element={<ProtectedRoute><MyEvents /></ProtectedRoute>} />
          <Route path="/me/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>CampusEvents · les événements des clubs étudiants</span>
          <span>Projet MPGL2 · Technologies Web Avancées · 2026/2027</span>
        </div>
      </footer>
    </>
  );
}
