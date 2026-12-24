import type { ComponentProps, ReactNode } from 'react';

/** Una casilla para un sí o no. */
export default function Checkbox({ onChange, children, ...props }: Omit<ComponentProps<'input'>, 'onChange'> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="check">
      <input type="checkbox" autoComplete="off" onChange={(event) => onChange(event.target.checked)} {...props} />
      {children}
    </label>
  );
}
