// Champ de formulaire réutilisable : libellé + saisie + message d'aide ou d'erreur de l'API.
export default function FormField({ id, label, error, hint, as = 'input', children, ...inputProps }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const Input = as; // 'input', 'select' ou 'textarea'
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Input
        id={id}
        name={id}
        className={error ? 'input input-invalid' : 'input'}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        {...inputProps}
      >
        {children}
      </Input>
      {error ? (
        <span id={`${id}-error`} className="field-error">{error}</span>
      ) : (
        hint && <span id={`${id}-hint`} className="field-hint">{hint}</span>
      )}
    </div>
  );
}
