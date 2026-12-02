import { useEffect, useState } from 'react';

// État de chargement. Après 5 secondes, on prévient que le serveur gratuit se réveille
// (l'hébergement gratuit met l'API en veille après 15 minutes sans visite).
export default function Loader({ label = 'Chargement…' }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{slow ? 'Le serveur se réveille, cela peut prendre jusqu’à une minute…' : label}</span>
    </div>
  );
}
