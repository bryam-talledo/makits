/** Opciones de las que se eligen varias, dibujadas igual que RadioChoices. */
export default function CheckChoices<T extends string>({
  options,
  checked,
  label,
  describedBy,
  onChange,
}: {
  options: readonly T[];
  checked: (option: T) => boolean;
  label: (option: T) => string;
  /** El `id` de la ayuda de una opción, si la tiene. */
  describedBy?: (option: T) => string | undefined;
  onChange: (option: T, checked: boolean) => void;
}) {
  return (
    <div className="choices">
      {options.map((option) => (
        <label key={option}>
          <input
            className="cover-input"
            type="checkbox"
            autoComplete="off"
            checked={checked(option)}
            aria-describedby={describedBy?.(option)}
            onChange={(event) => onChange(option, event.currentTarget.checked)}
          />
          {label(option)}
        </label>
      ))}
    </div>
  );
}
