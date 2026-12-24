import { useEffect, useMemo, useRef, useState } from 'preact/compat';
import type { Matrix } from './encoder';
import { buildCity } from './city';
import { between, MAX_TILT, openScene, SIDE, TOP, type Scene, type View } from './scene';

const DURATION = 1100;
const MIN_TILT = 12;

/** La ciudad en 3D. Se gira arrastrando y `fromTop` lleva la mirada justo arriba, donde se lee el código. */
export default function CityView({
  matrix,
  fromTop,
  label,
  onView,
  onFail,
}: {
  matrix: Matrix;
  fromTop: boolean;
  label: string;
  /** Cada vez que cambia desde dónde se mira, para poder descargarlo igual. */
  onView: (view: View) => void;
  /** El navegador no puede dibujar en 3D. */
  onFail: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<Scene | null>(null);
  const city = useMemo(() => buildCity(matrix), [matrix]);
  const view = useRef<View>(fromTop ? TOP : SIDE);
  const grabbed = useRef<{ x: number; y: number; view: View } | null>(null);
  /** Dónde terminó de llegar la cámara: null mientras se mueve. */
  const [arrived, setArrived] = useState<boolean | null>(fromTop);
  const settled = arrived === fromTop;

  const look = (next: View) => {
    view.current = next;
    onView(next);
    scene?.draw(next);
  };

  useEffect(() => {
    const element = canvas.current!;
    const opened = openScene(element);
    if (!opened) return onFail();
    setScene(opened);
    // El sistema puede quitarle la tarjeta gráfica a la página.
    element.addEventListener('webglcontextlost', onFail);
    return () => {
      element.removeEventListener('webglcontextlost', onFail);
      opened.close();
    };
  }, []);

  useEffect(() => {
    if (!scene) return;
    const element = canvas.current!;
    scene.show(city);
    const fit = () => {
      const side = Math.round(element.clientWidth * Math.max(1, devicePixelRatio));
      if (element.width !== side) element.width = element.height = side;
      scene.draw(view.current);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [scene, city]);

  useEffect(() => {
    if (!scene) return;
    const target = fromTop ? TOP : SIDE;
    const from = { ...view.current, turn: ((((view.current.turn + 180) % 360) + 360) % 360) - 180 };
    if (from.turn === target.turn && from.tilt === target.tilt) return setArrived(fromTop);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      look(target);
      return setArrived(fromTop);
    }
    setArrived(null);
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const progress = Math.min(1, (now - start) / DURATION);
      look(between(from, target, progress));
      if (progress < 1) frame = requestAnimationFrame(step);
      else setArrived(fromTop);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [scene, fromTop]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={fromTop ? undefined : 'qr-movable'}
      data-settled={settled}
      onPointerDown={(event) => {
        if (fromTop || !settled) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        grabbed.current = { x: event.clientX, y: event.clientY, view: view.current };
      }}
      onPointerMove={(event) => {
        if (!grabbed.current) return;
        const { x, y, view: from } = grabbed.current;
        look({
          turn: from.turn + (event.clientX - x) * 0.5,
          tilt: Math.max(MIN_TILT, Math.min(MAX_TILT, from.tilt + (event.clientY - y) * 0.3)),
        });
      }}
      onPointerUp={() => (grabbed.current = null)}
      onPointerCancel={() => (grabbed.current = null)}
    />
  );
}
