import { useEffect, useRef, useState } from 'preact/compat';
import type { Preview } from './preview';

/** Miniatura de una página. Se dibuja al acercarse a la pantalla; mientras tanto muestra su número. */
export default function PageThumb({ preview, index }: { preview: Preview | null; index: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const [image, setImage] = useState('');
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (!preview || !box.current) return;
    let active = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        observer.disconnect();
        setWaiting(true);
        preview.draw(index).then((url) => active && setImage(url), () => {}).finally(() => active && setWaiting(false));
      },
      { rootMargin: '400px' },
    );
    observer.observe(box.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [preview, index]);

  return (
    <span className={`pdf-thumb ${waiting ? 'is-waiting' : ''}`} ref={box} aria-hidden="true">
      {/* La clase se quita al terminar: si la fila cambia de sitio, el fundido no se repite */}
      {image ? <img className="pdf-new" src={image} alt="" draggable={false} onAnimationEnd={({ currentTarget }) => currentTarget.classList.remove('pdf-new')} /> : index + 1}
    </span>
  );
}
