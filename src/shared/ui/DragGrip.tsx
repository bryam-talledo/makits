import { GripVertical } from 'lucide-preact';

/** Los puntitos para arrastrar una fila con el dedo. Con teclado y lector de pantalla están los botones de mover. */
export default function DragGrip() {
  return (
    <i className="drag-grip" aria-hidden="true">
      <GripVertical />
    </i>
  );
}
