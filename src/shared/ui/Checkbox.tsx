import type { InputHTMLAttributes, ReactNode } from 'preact/compat';

/** Una casilla para un sí o no. */
export default function Checkbox({ onChange, children, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type' | 'role'> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="check">
      <input type="checkbox" autoComplete="off" onChange={(event) => onChange(event.currentTarget.checked)} {...props} />
      {children}
    </label>
  );
}
