import { X } from 'lucide-preact';
import { useLayoutEffect, useRef } from 'preact/compat';
import IconButton from '../../shared/ui/IconButton';
import { noTranslate } from '../../shared/ui/no-translate';
import maki from './maki.webp';
import { flight } from './processor';

const PIECES = 100;
/** Lo que tarda en leerse un nombre con calma. Después se desvanece y vuelve la ruleta. */
const SHOWN = 3000;
const FADE = 250;

/** Se pide al empezar a girar, para que esté al celebrar. */
export const preloadMascot = () => {
  new Image().src = maki.src;
};

/** El ganador a pantalla completa, con papelitos. Se cierra solo, al tocarlo o con Escape. */
export default function Celebration({ title, name, color, close, onEnd }: { title: string; name: string; color: number; close: string; onEnd: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const confetti = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current!;
    // Como ventana modal, encierra el foco y lo devuelve al botón de girar al cerrarse.
    element.showModal();
    Array.from(confetti.current!.children as HTMLCollectionOf<HTMLElement>).forEach((piece, index) => {
      const toward = index % 2 ? -1 : 1;
      piece.style.left = toward > 0 ? '0' : '100%';
      piece.animate(
        flight(Math.random, innerWidth, innerHeight, toward).map(({ x, y, turn, face }) => ({
          transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${turn}deg) scaleX(${face})`,
        })),
        // Los de la segunda tanda salen un poco después.
        { duration: SHOWN * (0.75 + Math.random() * 0.25), delay: index < PIECES * 0.65 ? 0 : 300, fill: 'both' },
      );
    });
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
      <div className="wheel-prize">
        <img src={maki.src} alt="" width="176" height="176" />
        <h2 id="wheel-win" data-color={color}>
          <span>{title}</span> <strong {...noTranslate}>{name}</strong>
        </h2>
      </div>
      <div className="wheel-confetti" ref={confetti} aria-hidden="true">
        {Array.from({ length: PIECES }, (_, index) => <span key={index} data-color={index % 6} />)}
      </div>
    </dialog>
  );
}
