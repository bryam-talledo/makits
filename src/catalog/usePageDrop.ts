import { useEffect, useState } from 'preact/compat';
import { dragHasFiles } from '../shared/files';

/** Deja soltar archivos en cualquier punto de la página, no solo en un recuadro. */
export function usePageDrop(isActive: () => boolean, onFiles: (files: File[]) => void) {
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const over = (event: DragEvent) => {
      if (!dragHasFiles(event) || !isActive()) return;
      event.preventDefault();
      setDragging(true);
    };
    const leave = (event: DragEvent) => {
      if (!event.relatedTarget) setDragging(false);
    };
    const drop = (event: DragEvent) => {
      if (!dragHasFiles(event) || !isActive()) return;
      event.preventDefault();
      setDragging(false);
      onFiles(Array.from(event.dataTransfer!.files));
    };
    document.addEventListener('dragover', over);
    document.addEventListener('dragleave', leave);
    document.addEventListener('drop', drop);
    return () => {
      document.removeEventListener('dragover', over);
      document.removeEventListener('dragleave', leave);
      document.removeEventListener('drop', drop);
    };
  }, []);

  return dragging;
}
