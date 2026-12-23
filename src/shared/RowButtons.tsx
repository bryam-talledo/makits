type Step = -1 | 1;

/** Los botones de una fila que se puede mover o quitar. `id` permite devolverles el foco tras moverla. */
export default function RowButtons({
  id,
  labels,
  busy,
  canMove,
  onMove,
  onRemove,
}: {
  id: number;
  labels: { up: string; down: string; remove: string };
  busy?: boolean;
  canMove?: (step: Step) => boolean;
  /** Sin él, la lista no tiene orden y solo se puede quitar. */
  onMove?: (step: Step) => void;
  onRemove: () => void;
}) {
  return (
    <div className="icon-buttons">
      {onMove && ([-1, 1] as const).map((step) => (
        <button
          key={step}
          type="button"
          data-move={`${id}:${step}`}
          aria-label={step < 0 ? labels.up : labels.down}
          aria-disabled={busy || !canMove?.(step)}
          onClick={() => onMove(step)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={step < 0 ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} />
          </svg>
        </button>
      ))}
      <button type="button" aria-label={labels.remove} disabled={busy} onClick={onRemove}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  );
}

/** Reordenar el DOM puede quitar el foco: se devuelve al mismo botón. */
export const refocusMove = (id: number, step: Step) =>
  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-move="${id}:${step}"]`)?.focus());
