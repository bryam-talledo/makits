import { useState, type DragEvent } from 'react';
import { dragHasFiles } from './files';

/** Deja soltar archivos sobre un elemento: `dropProps` va en él y `dropping` dice si hay archivos encima. */
export function useFileDrop(onFiles: (files: File[]) => void) {
  const [dropping, setDropping] = useState(false);

  const dropProps = {
    onDragOver(event: DragEvent) {
      if (!dragHasFiles(event)) return;
      event.preventDefault();
      setDropping(true);
    },
    onDragLeave(event: DragEvent) {
      // Pasar por encima de un hijo también avisa, pero no es salir.
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropping(false);
    },
    onDrop(event: DragEvent) {
      if (!dragHasFiles(event)) return;
      event.preventDefault();
      setDropping(false);
      onFiles(Array.from(event.dataTransfer.files));
    },
  };

  return { dropping, dropProps };
}
