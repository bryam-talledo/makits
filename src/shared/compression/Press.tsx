import { useLayoutEffect, useRef } from 'preact/compat';
import { lessMotion } from '../motion';

/** Cuánto mide la hoja respecto a la de siempre, según lo que quede del peso. */
const sizeFor = (ratio: number) => 0.45 + 0.55 * Math.max(0, Math.min(1, ratio));

/**
 * Una hoja en una prensa: cada vez que cambia lo que pesaría, la prensa baja y la hoja sale más
 * pequeña, con su forma de siempre. Sin peso conocido (`ratio` sin valor), está entera.
 */
export default function Press({ ratio }: { ratio?: number }) {
  const sheet = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const size = ratio === undefined ? 1 : sizeFor(ratio);
  const before = useRef(1);

  useLayoutEffect(() => {
    const from = before.current;
    before.current = size;
    if (ratio === undefined || from === size || lessMotion()) return;
    const flat = (height: number) => `scale(${1 + (1 - height) * 0.35}, ${height})`;
    const running = [
      sheet.current!.animate(
        [
          { transform: `scale(${from})` },
          { transform: `scale(${from})`, offset: 0.15 },
          { transform: flat(size * 0.6), offset: 0.45 },
          { transform: flat(size * 0.5), offset: 0.55 },
          { transform: flat(size * 0.6), offset: 0.65 },
          { transform: `scale(${size * 0.94}, ${size * 1.08})`, offset: 0.82 },
          { transform: `scale(${size})` },
        ],
        { duration: 900, easing: 'ease-in-out' },
      ),
      // La plancha baja hasta donde llega la hoja aplastada, que mide 4rem entera.
      plate.current!.animate(
        [
          { transform: 'translateY(-100%)' },
          { transform: `translateY(${4.5 - size * 2.4}rem)`, offset: 0.45 },
          { transform: `translateY(${4.5 - size * 2}rem)`, offset: 0.55 },
          { transform: `translateY(${4.5 - size * 2.4}rem)`, offset: 0.65 },
          { transform: 'translateY(-100%)' },
        ],
        { duration: 900, easing: 'ease-in-out' },
      ),
    ];
    return () => running.forEach((animation) => animation.cancel());
  }, [ratio]);

  return (
    <div className="press" aria-hidden="true">
      <div className="press-plate" ref={plate} />
      <div className="press-sheet" ref={sheet} style={{ transform: `scale(${size})` }}>
        <svg viewBox="0 0 60 34">
          <circle cx="17" cy="10" r="4" />
          <circle cx="43" cy="10" r="4" />
          <path d="M22 21q8 7 16 0" />
        </svg>
      </div>
    </div>
  );
}
