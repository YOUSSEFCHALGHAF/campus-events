import { useNavigate } from 'react-router-dom';
import { createEvent } from '../api/events';
import EventForm from '../components/EventForm';

// F6 : publication d'un événement. L'API fait de l'utilisateur connecté l'organisateur.
export default function EventCreate() {
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    const event = await createEvent(data);
    navigate(`/events/${event.id}`, { replace: true });
  };

  return (
    <>
      <div className="page-head">
        <h1>Publier un événement</h1>
        <p className="muted">Vous en serez l’organisateur : vous pourrez le modifier et voir la liste des inscrits.</p>
      </div>
      <EventForm onSubmit={handleSubmit} submitLabel="Publier l’événement" />
    </>
  );
}
