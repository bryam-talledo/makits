import type { ReactNode } from 'preact/compat';
import IconButton from './IconButton';
import { Cross, Down, Up } from './icons';

type Step = -1 | 1;

/** Los botones de una fila que se puede mover o quitar. `id` permite devolverles el foco tras moverla. */
export default function RowButtons({
  id,
  labels,
  busy,
  extra,
  canMove,
  onMove,
  onRemove,
}: {
  id: number;
  labels: { up: string; down: string; remove: string };
  busy?: boolean;
  /** Otros botones, antes de los de mover. */
  extra?: ReactNode;
  canMove?: (step: Step) => boolean;
  /** Sin él, la lista no tiene orden y solo se puede quitar. */
  onMove?: (step: Step) => void;
  onRemove: () => void;
}) {
  return (
    <div className="icon-buttons">
      {extra}
      {onMove && ([-1, 1] as const).map((step) => (
        <IconButton
          key={step}
          icon={step < 0 ? Up : Down}
          label={step < 0 ? labels.up : labels.down}
          data-move={`${id}:${step}`}
          aria-disabled={busy || !canMove?.(step)}
          onClick={() => onMove(step)}
        />
      ))}
      <IconButton icon={Cross} label={labels.remove} disabled={busy} onClick={onRemove} />
    </div>
  );
}

/** Reordenar el DOM puede quitar el foco: se devuelve al mismo botón. */
export const refocusMove = (id: number, step: Step) =>
  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-move="${id}:${step}"]`)?.focus());
