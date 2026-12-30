import { Plus } from 'lucide-preact';
import type { ComponentProps } from 'preact/compat';
import './drop.css';

/** El recuadro cuando ya hay archivos: más bajo, siempre a la vista, y todo él es el botón para añadir. */
export default function DropMore({ label, hint, ...props }: ComponentProps<'button'> & {
  label: string;
  /** Lo que además puede hacer quien usa ratón. */
  hint: string;
}) {
  return (
    <button type="button" className="drop-zone drop-more" {...props}>
      <span className="drop-more-label">
        <Plus aria-hidden="true" strokeWidth={3} />
        {label}
      </span>
      <span className="only-mouse">{hint}</span>
    </button>
  );
}
