import { useLayoutEffect, useRef } from 'preact/compat';
import { flight } from './processor';

const PIECES = 42;
const DURATION = 1900;

/** Papelitos que estallan en el centro de la ruleta. Solo adorna: no se anuncia, no se toca y se quita al terminar. */
export default function Confetti({ onEnd }: { onEnd: () => void }) {
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const { width, left, top } = box.current!.getBoundingClientRect();
    const wheel = box.current!.parentElement!.querySelector('.wheel-center')!.getBoundingClientRect();
    const x = wheel.x + wheel.width / 2 - left;
    const y = wheel.y + wheel.height / 2 - top;
    const animations = [...box.current!.children].map((piece) =>
      piece.animate(
        flight(Math.random, Math.min(width, 640)).map((point, step, all) => ({
          transform: `translate(${x + point.x}px, ${y + point.y}px) rotate(${point.turn}deg)`,
          opacity: step === all.length - 1 ? 0 : 1,
        })),
        { duration: DURATION * (0.8 + Math.random() * 0.2), fill: 'both' },
      ),
    );
    let ended = false;
    void Promise.all(animations.map(({ finished }) => finished)).then(() => ended || onEnd(), () => {});
    return () => {
      ended = true;
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return (
    <div className="wheel-confetti" ref={box} aria-hidden="true">
      {Array.from({ length: PIECES }, (_, index) => <span key={index} data-color={index % 6} />)}
    </div>
  );
}
