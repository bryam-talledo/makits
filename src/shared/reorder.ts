import { useState, type DragEvent } from 'preact/compat';

/** Saca un elemento de su sitio y lo pone en otro, sin tocar la lista original. */
export function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Ordenar una lista arrastrando: cada <li> lleva `rowProps(su posición)`. */
export function useDragToReorder(disabled: boolean, onMove: (from: number, to: number) => void) {
  const [dragged, setDragged] = useState<number | null>(null);
  const allowDrop = (event: DragEvent<HTMLElement>) => dragged !== null && event.preventDefault();

  return (index: number) => ({
    className: dragged === index ? 'is-moving' : undefined,
    draggable: !disabled,
    onDragStart(event: DragEvent<HTMLElement>) {
      event.dataTransfer!.effectAllowed = 'move';
      event.dataTransfer!.setData('text/plain', '');
      setDragged(index);
    },
    onDragEnter() {
      if (dragged === null || dragged === index) return;
      onMove(dragged, index);
      setDragged(index);
    },
    onDragOver: allowDrop,
    onDrop: allowDrop,
    onDragEnd: () => setDragged(null),
  });
}
