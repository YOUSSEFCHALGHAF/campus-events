import { useId } from 'react';

// Champ de formulaire de la maquette : libellé, saisie, aide ou erreur API.
// as="input" | "textarea" | "select"
export default function FormField({ label, error, help, as = 'input', children, className = '', ...props }) {
  const id = useId();
  const describedBy = error || help ? `${id}-msg` : undefined;
  const Tag = as;
  return (
    <div className={`field ${className}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      <Tag
        id={id}
        className={`input${error ? ' has-error' : ''}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </Tag>
      {error ? (
        <span id={describedBy} className="field__error">{error}</span>
      ) : help ? (
        <span id={describedBy} className="field__help">{help}</span>
      ) : null}
    </div>
  );
}
