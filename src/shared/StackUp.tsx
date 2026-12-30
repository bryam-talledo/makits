import { useLayoutEffect, useRef, useState } from 'preact/compat';
import { lessMotion } from './motion';
import './stack-up.css';

/** Con más hojas, el montón se ve igual. */
const MOST = 3;
const CLIP = 'M8 17V40a9 9 0 0 0 18 0V10a7 7 0 0 0-14 0v28a3.5 3.5 0 0 0 7 0V17';

/**
 * Lo que se junta en un solo PDF: unas hojas saltan, se apilan, las sujeta un clip y se van. Va por
 * encima de la página, sin mover nada ni retrasar la descarga.
 */
export default function StackUp({ count }: { count: number }) {
  const stack = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(() => lessMotion());
  const sheets = Math.min(count, MOST);

  useLayoutEffect(() => {
    if (gone) return;
    const all = Array.from(stack.current!.querySelectorAll('span'));
    all.forEach((sheet, index) => {
      const side = index - (sheets - 1) / 2;
      const rest = `translate(${index * 0.3}rem, ${-index * 0.25}rem)`;
      sheet.animate(
        [
          { transform: `translate(${side * 7}rem, 0) rotate(0deg)`, opacity: 0 },
          { transform: `translate(${side * 4.5}rem, -1.5rem) rotate(${side * 14}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(0, -2rem) rotate(${side * -6}deg)`, opacity: 1, offset: 0.6 },
          { transform: `${rest} scale(1.06, 0.93)`, opacity: 1, offset: 0.82 },
          { transform: rest, opacity: 1 },
        ],
        { duration: 850, delay: (sheets - 1 - index) * 90, easing: 'ease-in-out', fill: 'both' },
      );
    });
    stack.current!.querySelector('svg')!.animate(
      [
        { transform: 'translateY(-2.5rem) scale(1.4)', opacity: 0 },
        { transform: 'translateY(0.25rem)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 350, delay: 1000, fill: 'both' },
    );
    const leave = stack.current!.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(1rem) scale(0.9)' }], { duration: 300, delay: 2200, fill: 'forwards' });
    leave.onfinish = () => setGone(true);
  }, []);

  if (gone) return null;
  return (
    <div className="stack-up" aria-hidden="true">
      <div ref={stack}>
        {Array.from({ length: sheets }, (_, index) => <span key={index} />)}
        <svg viewBox="0 0 34 54">
          <path d={CLIP} />
          <path d={CLIP} />
        </svg>
      </div>
    </div>
  );
}
