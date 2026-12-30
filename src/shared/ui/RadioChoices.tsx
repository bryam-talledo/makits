import type { LucideIcon } from 'lucide-preact';

/** Opciones de las que se elige una, dibujadas como botones. */
export default function RadioChoices<T extends string>({
  name,
  options,
  value,
  label,
  icon,
  disabled,
  onChange,
}: {
  /** Distinto en cada grupo de la página: es lo que los separa. */
  name: string;
  options: readonly T[];
  value: T;
  label: (option: T) => string;
  /** Con icono salen más grandes: para la elección que decide qué otras opciones se ven. */
  icon?: (option: T) => LucideIcon;
  /** Se ve cuál está elegida, pero no se puede cambiar. */
  disabled?: boolean;
  onChange: (option: T) => void;
}) {
  return (
    <div className={icon ? 'choices choices-main' : 'choices'}>
      {options.map((option) => {
        const Icon = icon?.(option);
        return (
          <label key={option}>
            <input className="cover-input" type="radio" name={name} autoComplete="off" checked={option === value} disabled={disabled} onChange={() => onChange(option)} />
            {Icon && <Icon aria-hidden="true" strokeWidth={2.5} />}
            {label(option)}
          </label>
        );
      })}
    </div>
  );
}
