import type { ComponentProps, ReactNode } from 'react';

/**
 * Un campo de una línea con su nombre y, debajo, su ayuda o su error. Los une para los
 * lectores de pantalla, así que basta con dar un `id` único en la página.
 */
export default function TextField({ id, label, help, error, onChange, children, ...props }: Omit<ComponentProps<'input'>, 'onChange'> & {
  id: string;
  label: string;
  help?: string;
  /** Qué corregir: sale en lugar de la ayuda. Falso si lo escrito vale; sin él, el campo no se revisa. */
  error?: string | false;
  onChange: (value: string) => void;
  /** Lo que va entre el campo y su ayuda. */
  children?: ReactNode;
}) {
  const note = error || help;
  return (
    <>
      <label className="label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="field"
        type="text"
        autoComplete="off"
        aria-invalid={error === undefined ? undefined : Boolean(error)}
        aria-describedby={note ? `${id}-help` : undefined}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      />
      {children}
      {note && <p id={`${id}-help`} className={error ? 'help notice-error' : 'help'}>{note}</p>}
    </>
  );
}
