/** Opciones de las que se elige una, dibujadas como botones. */
export default function RadioChoices<T extends string>({
  name,
  options,
  value,
  label,
  onChange,
}: {
  /** Distinto en cada grupo de la página: es lo que los separa. */
  name: string;
  options: readonly T[];
  value: T;
  label: (option: T) => string;
  onChange: (option: T) => void;
}) {
  return (
    <div className="choices">
      {options.map((option) => (
        <label key={option}>
          <input type="radio" name={name} autoComplete="off" checked={option === value} onChange={() => onChange(option)} />
          {label(option)}
        </label>
      ))}
    </div>
  );
}
