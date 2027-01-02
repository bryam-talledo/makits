import { useLayoutEffect, useRef, useState, type DragEvent } from 'preact/compat';
import { lessMotion } from './motion';

/** Saca un elemento de su sitio y lo pone en otro, sin tocar la lista original. */
export function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

const DURATION = 250;
/** La misma curva que --curva (tokens.css): las animaciones desde código no leen variables. */
const CURVE = 'cubic-bezier(0.22, 1, 0.36, 1)';
/** A esta distancia del borde de la pantalla, arrastrar con el dedo también desplaza la página. */
const EDGE = 72;

interface Finger {
  row: HTMLElement;
  /** Dónde se tocó, en la página, y dónde estaba la fila. */
  x: number;
  y: number;
  left: number;
  top: number;
  /** Dónde está el dedo ahora. */
  toX: number;
  toY: number;
}

const rowsOf = (list: HTMLElement) => [...list.children] as HTMLElement[];

/** La fila sigue al dedo, aunque mientras tanto haya cambiado de sitio en la lista. */
function follow({ row, x, y, left, top, toX, toY }: Finger) {
  row.style.translate = `${toX - x - (row.offsetLeft - left)}px ${toY - y - (row.offsetTop - top)}px`;
}

/**
 * Una lista que se ordena arrastrando y en la que las filas se deslizan a su sitio. La lista lleva
 * `ref={list}` y cada <li>, `rowProps(su posición)`. Con ratón se arrastra desde toda la fila; con
 * el dedo, desde su <DragGrip />, para que deslizar el resto siga moviendo la página.
 */
export function useDragToReorder<T extends HTMLElement = HTMLOListElement>(
  disabled: boolean,
  onMove: (from: number, to: number) => void,
) {
  const [dragged, setDragged] = useState<number | null>(null);
  const list = useRef<T>(null);
  const before = useRef<{ places: Map<HTMLElement, [number, number]>; delay: number } | null>(null);
  const finger = useRef<Finger | null>(null);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;
  const allowDrop = (event: DragEvent<HTMLElement>) => dragged !== null && event.preventDefault();

  /** Se llama justo antes de cambiar la lista: tras dibujarla, cada fila va desde donde estaba. */
  function animate(delay = 0) {
    if (!list.current || lessMotion()) return;
    before.current = { places: new Map(rowsOf(list.current).map((row) => [row, [row.offsetLeft, row.offsetTop]])), delay };
  }

  useLayoutEffect(() => {
    const previous = before.current;
    before.current = null;
    for (const [row, [left, top]] of previous?.places ?? []) {
      const x = left - row.offsetLeft;
      const y = top - row.offsetTop;
      if ((x || y) && row.isConnected && row !== finger.current?.row) {
        row.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: DURATION, delay: previous!.delay, fill: 'backwards', easing: CURVE });
      }
    }
    if (finger.current) follow(finger.current);
  });

  /**
   * Quita una fila con `remove`, al momento: lo que se va borrando es una copia suya, encima de donde
   * estaba, mientras las demás cierran el hueco. Así «Unir» o «Guardar» nunca ven la que ya se quitó.
   */
  function leave(index: number, remove: () => void) {
    const from = list.current;
    const row = from && rowsOf(from)[index];
    if (!from || !row || lessMotion()) return remove();
    const { left, top, width } = row.getBoundingClientRect();
    // La copia va dentro de otra lista igual, para que se vea con los mismos estilos.
    const ghost = from.cloneNode(false) as HTMLElement;
    ghost.append(row.cloneNode(true));
    ghost.inert = true;
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { position: 'fixed', left: `${left}px`, top: `${top}px`, width: `${width}px`, margin: '0', border: '0', display: 'block' });
    from.after(ghost);
    // En una columna se va hacia la izquierda, como al borrar en el celular; en una cuadrícula, se encoge.
    const gone = row.offsetWidth === from.clientWidth ? { translate: '-60% 0' } : { scale: 0.6 };
    void ghost.animate([{}, { opacity: 0, ...gone }], { duration: DURATION, easing: 'ease-in', fill: 'forwards' }).finished.then(() => ghost.remove());
    // Las demás esperan a que la copia casi no se vea, para no pasarle por encima.
    animate(DURATION / 2);
    remove();
  }

  /** El arrastre con el dedo: el del navegador no responde igual en todos los teléfonos. */
  function grab(event: PointerEvent) {
    const grip = (event.target as Element).closest('.drag-grip');
    if (!grip || disabled || event.pointerType === 'mouse' || !event.isPrimary) return;
    event.preventDefault();
    const row = grip.closest('li')!;
    const held: Finger = {
      row, x: event.pageX, y: event.pageY, toX: event.pageX, toY: event.pageY, left: row.offsetLeft, top: row.offsetTop,
    };
    finger.current = held;
    setDragged(rowsOf(list.current!).indexOf(row));

    const move = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      held.toX = next.pageX;
      held.toY = next.pageY;
      follow(held);
      const step = next.clientY < EDGE ? -12 : next.clientY > innerHeight - EDGE ? 12 : 0;
      if (step) scrollBy({ top: step, behavior: 'instant' });

      const rows = rowsOf(list.current!);
      const to = rows.findIndex((other) => {
        if (other === row || other.getAnimations().length) return false;
        const box = other.getBoundingClientRect();
        return next.clientX >= box.left && next.clientX <= box.right && next.clientY >= box.top && next.clientY <= box.bottom;
      });
      if (to < 0) return;
      animate();
      moveRef.current(rows.indexOf(row), to);
      setDragged(to);
    };
    const drop = (last: PointerEvent) => {
      if (last.pointerId !== event.pointerId) return;
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', drop);
      removeEventListener('pointercancel', drop);
      const from = row.style.translate;
      row.style.translate = '';
      finger.current = null;
      setDragged(null);
      if (from && !lessMotion()) row.animate([{ translate: from }, { translate: '0 0' }], { duration: DURATION, easing: CURVE });
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
  }

  const rowProps = (index: number) => ({
    className: dragged === index ? 'is-moving' : undefined,
    draggable: !disabled,
    onPointerDown: grab,
    onDragStart(event: DragEvent<HTMLElement>) {
      // Con el dedo ya se arrastra desde los puntitos.
      if (finger.current) return event.preventDefault();
      event.dataTransfer!.effectAllowed = 'move';
      event.dataTransfer!.setData('text/plain', '');
      setDragged(index);
    },
    onDragEnter(event: DragEvent<HTMLElement>) {
      // Una fila que aún se desliza pasa por debajo del puntero: no es que se haya llegado a ella.
      if (dragged === null || dragged === index || event.currentTarget.getAnimations().length) return;
      animate();
      onMove(dragged, index);
      setDragged(index);
    },
    onDragOver: allowDrop,
    onDrop: allowDrop,
    onDragEnd: () => setDragged(null),
  });

  return { list, rowProps, animate, leave };
}
