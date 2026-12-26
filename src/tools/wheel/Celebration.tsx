import { X } from 'lucide-preact';
import { useLayoutEffect, useRef } from 'preact/compat';
import IconButton from '../../shared/ui/IconButton';
import { noTranslate } from '../../shared/ui/no-translate';
import { flight } from './processor';

const PIECES = 70;
/** Lo que tarda en leerse un nombre con calma. Después se desvanece y vuelve la ruleta. */
const SHOWN = 3000;
const FADE = 250;

/** El ganador a pantalla completa, con papelitos. Se cierra solo, al tocarlo o con Escape. */
export default function Celebration({ title, name, close, onEnd }: { title: string; name: string; close: string; onEnd: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const confetti = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current!;
    // Como ventana modal, encierra el foco y lo devuelve al botón de girar al cerrarse.
    element.showModal();
    for (const piece of confetti.current!.children) {
      piece.animate(
        flight(Math.random, innerWidth, innerHeight).map(({ x, y, turn }) => ({ transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${turn}deg)` })),
        { duration: SHOWN * (0.65 + Math.random() * 0.3), fill: 'both' },
      );
    }
    const fade = element.animate([{ opacity: 1 }, { opacity: 0 }], { delay: SHOWN, duration: FADE, fill: 'forwards' });
    fade.onfinish = () => element.close();
    return () => {
      fade.cancel();
      element.close();
    };
  }, []);

  return (
    <dialog className="wheel-win" ref={dialog} aria-labelledby="wheel-win" onClose={onEnd} onClick={() => dialog.current!.close()}>
      <div className="icon-buttons">
        <IconButton icon={X} label={close} title={close} />
      </div>
      <h2 id="wheel-win">
        {title} <strong {...noTranslate}>{name}</strong>
      </h2>
      <div className="wheel-confetti" ref={confetti} aria-hidden="true">
        {Array.from({ length: PIECES }, (_, index) => <span key={index} data-color={index % 6} />)}
      </div>
    </dialog>
  );
}
