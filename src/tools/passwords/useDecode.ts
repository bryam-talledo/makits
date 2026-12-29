import { useEffect, useRef, useState } from 'preact/compat';
import { lessMotion } from '../../shared/motion';

const DURATION = 400;
const NOISE = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
/** Solo es dibujo: la contraseña no sale de aquí. */
const noise = (length: number) => Array.from({ length }, () => NOISE[Math.floor(Math.random() * NOISE.length)]).join('');

/**
 * Lo que se dibuja encima mientras una contraseña nueva «se descifra». `shown` es null cuando no
 * hay efecto. La de verdad no deja de estar en la página: copiar o seleccionar la usan a ella.
 */
export function useDecode() {
  const [shown, setShown] = useState<string | null>(null);
  const frame = useRef(0);
  const stop = () => {
    cancelAnimationFrame(frame.current);
    setShown(null);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function decode(value: string) {
    stop();
    if (!value || lessMotion()) return;
    const begin = performance.now();
    const step = (now: number) => {
      const done = Math.max(0, Math.floor(((now - begin) / DURATION) * value.length));
      if (done >= value.length) return setShown(null);
      setShown(value.slice(0, done) + noise(value.length - done));
      frame.current = requestAnimationFrame(step);
    };
    step(begin);
  }

  return { shown, decode, stop };
}
