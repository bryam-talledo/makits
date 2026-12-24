import { Info } from 'lucide-preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/compat';
import { createPortal } from 'preact/compat';
import type { Locale } from './i18n';
import { texts } from './texts';

/**
 * Avisa de que los archivos abiertos no se guardan. Se dibuja junto al título de la
 * herramienta, donde sobra sitio, para que la página no crezca. El detalle sale al tocarlo.
 */
export default function NotSaved({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const here = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState<Element | null>(null);
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => setTitle(here.current!.closest('.tool')!.querySelector('.tool-title')), []);

  // Antes de pintar: con useEffect, Escape no hacía nada si se pulsaba en cuanto salía el texto.
  useLayoutEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <>
      <span ref={here} hidden />
      {title && createPortal(
        <div className="not-saved" ref={box}>
          {/* El nombre va aparte: junto a un título largo solo cabe el icono */}
          <button type="button" aria-label={t.notSaved.replace('\n', ' ')} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            <Info aria-hidden="true" strokeWidth={2.5} />
            <span>{t.notSaved}</span>
          </button>
          <p id={id} role="status">{open && <span>{t.notSavedHelp}</span>}</p>
        </div>,
        title,
      )}
    </>
  );
}
