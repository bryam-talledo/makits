import { Check } from 'lucide-preact';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from 'preact/compat';
import { lessMotion } from '../motion';

/** Cuánto se queda el botón convertido en un check. */
const SHOWN = 1400;

/** Si se acaba de descargar, y cómo avisarlo: pasado un momento vuelve a ser falso solo. */
export function useArrived() {
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (!arrived) return;
    const timer = setTimeout(() => setArrived(false), SHOWN);
    return () => clearTimeout(timer);
  }, [arrived]);
  return [arrived, () => setArrived(true)] as const;
}

/**
 * La acción principal cuando entrega un archivo: al descargarlo se encoge hasta ser un círculo
 * con un check. El nombre sigue ahí para los lectores de pantalla.
 */
export default function DownloadButton({ arrived, children, ...props }: ComponentProps<'button'> & { arrived: boolean }) {
  const button = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (!arrived || lessMotion()) return;
    const element = button.current!;
    const round = element.offsetWidth;
    element.classList.remove('is-arrived');
    const full = element.offsetWidth;
    element.classList.add('is-arrived');
    element.animate([{ width: `${full}px` }, { width: `${round}px` }], { duration: 250, easing: 'ease-in-out' });
  }, [arrived]);

  return (
    <button ref={button} type="button" className={`button button-primary${arrived ? ' is-arrived' : ''}`} {...props}>
      {arrived && <Check aria-hidden="true" />}
      <span className={arrived ? 'visually-hidden' : undefined}>{children}</span>
    </button>
  );
}
