import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'preact/compat';
import type { Place } from './processor';
import type { Signature } from './signature';

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const STEP = 0.01;

/** Una firma o un texto puesto en la página: se arrastra o se mueve con las flechas. */
export default function Mark({ image, place, label, selected, empty = false, disabled, sheet, onSelect, onMove }: {
  image: Signature;
  place: Place;
  label: string;
  selected: boolean;
  /** Un texto todavía sin escribir: se ve, pero no saldrá en el PDF. */
  empty?: boolean;
  disabled: boolean;
  sheet: RefObject<HTMLDivElement | null>;
  onSelect: () => void;
  onMove: (left: number, top: number) => void;
}) {
  const grabbed = useRef<{ x: number; y: number; place: Place } | null>(null);

  function drag(event: PointerEvent) {
    if (!grabbed.current) return;
    const { width, height } = sheet.current!.getBoundingClientRect();
    const { x, y, place: from } = grabbed.current;
    onMove(from.left + (event.clientX - x) / width, from.top + (event.clientY - y) / height);
  }

  function nudge(event: KeyboardEvent) {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    onMove(place.left + arrow[0] * STEP, place.top + arrow[1] * STEP);
  }

  return (
    <button
      type="button"
      className={`sign-mark ${selected ? 'is-selected' : ''} ${empty ? 'is-empty' : ''}`}
      aria-label={label}
      aria-pressed={selected}
      disabled={disabled}
      style={{ left: `${place.left * 100}%`, top: `${place.top * 100}%`, width: `${place.width * 100}%`, aspectRatio: 1 / image.ratio }}
      onFocus={onSelect}
      onPointerDown={(event) => {
        onSelect();
        event.currentTarget.setPointerCapture(event.pointerId);
        grabbed.current = { x: event.clientX, y: event.clientY, place };
      }}
      onPointerMove={drag}
      onPointerUp={() => (grabbed.current = null)}
      onPointerCancel={() => (grabbed.current = null)}
      onKeyDown={nudge}
    >
      <img src={image.url} alt="" draggable={false} />
    </button>
  );
}
