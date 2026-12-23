import { useEffect, useState } from 'react';

/** Para lo que no se puede deshacer: el primer toque pregunta y el segundo lo hace. */
export default function ConfirmButton({
  label,
  confirm,
  onConfirm,
  className = 'button',
  disabled,
}: {
  label: string;
  confirm: string;
  onConfirm: () => void;
  className?: string;
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setAsking(false), 5000);
    return () => clearTimeout(timer);
  }, [asking]);

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      onBlur={() => setAsking(false)}
      onClick={() => {
        setAsking(!asking);
        if (asking) onConfirm();
      }}
    >
      {asking ? confirm : label}
    </button>
  );
}
