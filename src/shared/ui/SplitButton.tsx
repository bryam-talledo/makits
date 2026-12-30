import { ChevronDown } from 'lucide-preact';
import type { ReactNode } from 'preact/compat';
import Button from './Button';
import { usePicker } from './Picker';
import './split-button.css';

/** El botón principal con una flecha al lado, que abre las maneras de hacer lo mismo. Elegir una no lo pulsa. */
export default function SplitButton<T extends string>({ children, disabled, onClick, label, options, value, text, help, detail, onChange, onToggle }: {
  children: ReactNode;
  /** Solo apaga la acción: se puede seguir eligiendo. */
  disabled?: boolean;
  onClick: () => void;
  /** Qué se elige en la lista. */
  label: string;
  options: readonly T[];
  value: T;
  text: (option: T) => string;
  /** Una frase que ayuda a elegir. */
  help: (option: T) => string;
  /** Lo que se sabe de cada una, a la derecha. */
  detail: (option: T) => ReactNode;
  onChange: (option: T) => void;
  onToggle: (open: boolean) => void;
}) {
  const { picker, choose } = usePicker(onChange);

  return (
    <div className="split-button">
      <Button primary disabled={disabled} onClick={onClick}>{children}</Button>
      <details className="picker" ref={picker} onToggle={(event) => onToggle(event.currentTarget.open)}>
        <summary aria-label={`${label}: ${text(value)}`}><ChevronDown aria-hidden="true" strokeWidth={3} /></summary>
        <ul>
          {options.map((option) => (
            <li key={option}>
              <button type="button" aria-current={option === value || undefined} onClick={() => choose(option)}>
                <span>{text(option)}<small>{help(option)}</small></span>
                <span>{detail(option)}</span>
              </button>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
