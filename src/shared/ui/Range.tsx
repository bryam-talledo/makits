import type { InputHTMLAttributes } from 'preact/compat';
import StepButton from './StepButton';

/** Un número que se elige deslizando y, con `steps`, también de uno en uno. */
export default function Range({ id, label, value, min, max, showValue, steps, disabled, onChange, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type' | 'role'> & {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  /** Escribe el número junto al nombre. */
  showValue?: boolean;
  /** Los nombres de los botones de restar y sumar uno. */
  steps?: [less: string, more: string];
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const range = (
    <input
      id={id}
      className="range"
      type="range"
      autoComplete="off"
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      disabled={disabled}
      {...props}
    />
  );
  return (
    <>
      <label className="label" htmlFor={id}>
        {label}{showValue && <>: <output htmlFor={id}>{value}</output></>}
      </label>
      {steps ? (
        <div className="range-steps">
          <StepButton step={-1} label={steps[0]} disabled={disabled || value <= min} onClick={() => onChange(value - 1)} />
          {range}
          <StepButton step={1} label={steps[1]} disabled={disabled || value >= max} onClick={() => onChange(value + 1)} />
        </div>
      ) : range}
    </>
  );
}
