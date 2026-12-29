import { useEffect, useState } from 'preact/compat';
import type { OpenedPdf } from './OnePdf';

/** Lado mayor con el que se dibuja la página, en píxeles. */
const DETAIL = 1400;

/** Una página en grande. Se sabe su forma antes que su imagen: la hoja no cambia de tamaño al llegar. */
export function usePageImage({ preview, noPreview, shapes }: OpenedPdf, page: number) {
  const [image, setImage] = useState<{ page: number; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  /** Lo que mide de verdad la imagen, por si el PDF dice otra cosa. */
  const [seen, setSeen] = useState<{ page: number; shape: number } | null>(null);

  useEffect(() => {
    if (!preview) return;
    let active = true;
    setFailed(false);
    preview.draw(page, DETAIL).then((url) => active && setImage({ page, url }), () => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [preview, page]);

  return {
    /** Null mientras se dibuja. */
    url: image?.page === page ? image.url : null,
    failed: failed || noPreview,
    /** Ancho entre alto. */
    shape: (seen?.page === page ? seen.shape : shapes[page]) ?? Math.SQRT1_2,
    onSeen: (shape: number) => setSeen({ page, shape }),
  };
}

/** Va dentro de la hoja: la página, unos renglones mientras se dibuja o por qué no se ve. */
export default function PageImage({ image, noPreview }: { image: ReturnType<typeof usePageImage>; noPreview: string }) {
  if (image.failed) return <p>{noPreview}</p>;
  if (!image.url) return <span className="pdf-waiting" aria-hidden="true" />;
  return (
    <img
      className="pdf-new"
      onAnimationEnd={({ currentTarget }) => currentTarget.classList.remove('pdf-new')}
      src={image.url}
      alt=""
      draggable={false}
      onLoad={({ currentTarget }) => image.onSeen(currentTarget.naturalWidth / currentTarget.naturalHeight)}
    />
  );
}
