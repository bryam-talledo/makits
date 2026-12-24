import { useState, type DragEvent } from 'preact/compat';
import { dragHasFiles } from './files';

/** Deja soltar archivos sobre un elemento: `dropProps` va en él y `dropping` dice si hay archivos encima. */
export function useFileDrop(onFiles: (files: File[]) => void) {
  const [dropping, setDropping] = useState(false);

  const dropProps = {
    onDragOver(event: DragEvent<HTMLElement>) {
      if (!dragHasFiles(event)) return;
      event.preventDefault();
      setDropping(true);
    },
    onDragLeave(event: DragEvent<HTMLElement>) {
      // Pasar por encima de un hijo también avisa, pero no es salir.
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropping(false);
    },
    onDrop(event: DragEvent<HTMLElement>) {
      if (!dragHasFiles(event)) return;
      event.preventDefault();
      setDropping(false);
      onFiles(Array.from(event.dataTransfer!.files));
    },
  };

  return { dropping, dropProps };
}
