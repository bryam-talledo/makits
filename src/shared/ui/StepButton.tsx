import { Minus, Plus } from 'lucide-preact';

/** Botón redondo que resta o suma uno. */
export default function StepButton({ step, label, disabled, onClick }: { step: -1 | 1; label: string; disabled?: boolean; onClick: () => void }) {
  const Icon = step < 0 ? Minus : Plus;
  return (
    <button type="button" className="step-button" aria-label={label} disabled={disabled} onClick={onClick}>
      <Icon aria-hidden="true" strokeWidth={3} />
    </button>
  );
}
