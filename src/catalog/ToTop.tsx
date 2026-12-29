import { ArrowUp } from 'lucide-preact';
import { useEffect, useState } from 'preact/compat';

/** Vuelve al principio. Sale solo cuando ya se bajó casi una pantalla. */
export default function ToTop({ label }: { label: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const look = () => setShown(scrollY > innerHeight * 0.8);
    look();
    addEventListener('scroll', look, { passive: true });
    return () => removeEventListener('scroll', look);
  }, []);

  return (
    <button
      type="button"
      className="to-top"
      data-shown={shown}
      aria-label={label}
      title={label}
      onClick={() => {
        // El botón se esconde arriba: el foco pasa antes al contenido.
        document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
        scrollTo({ top: 0 });
      }}
    >
      <ArrowUp aria-hidden="true" strokeWidth={2.75} />
    </button>
  );
}
