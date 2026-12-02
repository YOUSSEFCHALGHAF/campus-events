// État d'erreur, avec un bouton « Réessayer » optionnel
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-small" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}
