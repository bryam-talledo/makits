import { useEffect, useLayoutEffect, useRef } from 'preact/compat';
import { lessMotion } from '../motion';
import './drop.css';

/** Lo más que se mueven las pupilas, en unidades del dibujo. */
const LOOK = 5;

const clamp = (value: number) => Math.max(-LOOK, Math.min(LOOK, value));

/**
 * La cara del recuadro de archivos: sigue con los ojos lo que se arrastra, abre la boca (CSS, con
 * `.is-dragging`) y, cuando el recuadro se va porque ya tiene su archivo, se lo come.
 */
export default function DropFace() {
  const face = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const look = (event: DragEvent) => {
      if (lessMotion()) return;
      const box = face.current!.getBoundingClientRect();
      const x = clamp((event.clientX - box.x - box.width / 2) / 20);
      const y = clamp((event.clientY - box.y - box.height / 3) / 20);
      for (const pupil of face.current!.querySelectorAll<SVGElement>('.drop-pupil')) pupil.style.transform = `translate(${x}px, ${y}px)`;
    };
    document.addEventListener('dragover', look);
    return () => document.removeEventListener('dragover', look);
  }, []);

  useLayoutEffect(() => {
    // Solo come si le dieron algo aquí: un archivo que ya venía abierto desde la portada no cuenta.
    let fed = false;
    const feed = (event: Event) => {
      const files = event instanceof DragEvent ? event.dataTransfer?.files
        : event instanceof ClipboardEvent ? event.clipboardData?.files
        : (event.target as HTMLInputElement).files;
      if (files?.length) fed = true;
    };
    const events = ['change', 'drop', 'paste'];
    for (const name of events) document.addEventListener(name, feed, true);
    const element = face.current!;
    return () => {
      for (const name of events) document.removeEventListener(name, feed, true);
      // Preact avisa antes de quitar el dibujo: todavía se sabe dónde estaba.
      if (fed && !lessMotion()) gulp(element);
    };
  }, []);

  return (
    <svg className="drop-face" ref={face} viewBox="0 0 160 100" aria-hidden="true">
      {[52, 108].map((x) => (
        <g key={x}>
          <circle className="drop-eye" cx={x} cy="28" r="17" />
          <circle className="drop-pupil" cx={x} cy="30" r="7" />
        </g>
      ))}
      <path className="drop-smile" d="M58 68Q80 84 102 68" />
      <path className="drop-mouth" d="M32 66Q80 56 128 66Q80 122 32 66Z" />
    </svg>
  );
}

/**
 * Una copia del recuadro, suelta sobre la página donde estaba: la herramienta ya cambió debajo, pero el
 * recuadro no desaparece de golpe. Una hoja le entra en la boca, mastica y entonces se recoge.
 */
function gulp(face: SVGSVGElement) {
  const zone = face.closest('.drop-zone')!.getBoundingClientRect();
  const box = face.getBoundingClientRect();
  if (!box.width) return;
  const ghost = document.createElement('div');
  ghost.className = 'drop-gulp';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.cssText = `left: ${zone.x}px; top: ${zone.y}px; width: ${zone.width}px; height: ${zone.height}px`;
  const mouth = document.createElement('div');
  mouth.style.cssText = `left: ${box.x - zone.x}px; top: ${box.y - zone.y}px; width: ${box.width}px`;
  const copy = face.cloneNode(true) as SVGSVGElement;
  const sheet = document.createElement('span');
  copy.classList.add('is-open');
  mouth.append(copy, sheet);
  ghost.append(mouth);
  document.body.append(ghost);

  sheet.animate(
    [
      { transform: 'translate(-50%, -5rem) rotate(0deg) scale(1)', opacity: 1 },
      { transform: 'translate(-50%, 0) rotate(20deg) scale(0.5)', opacity: 1, offset: 0.8 },
      { transform: 'translate(-50%, 0.5rem) rotate(40deg) scale(0)', opacity: 0 },
    ],
    { duration: 450, easing: 'ease-in', fill: 'both' },
  );
  [450, 580, 710].forEach((delay, bite) => setTimeout(() => copy.classList.toggle('is-open', bite % 2 === 1), delay));
  mouth.animate(
    [{ scale: '1' }, { scale: '1.12 0.9', offset: 0.35 }, { scale: '0.95 1.05', offset: 0.65 }, { scale: '1' }],
    { delay: 450, duration: 450 },
  );
  // Ya tragado, el recuadro se recoge hacia arriba y deja ver lo que hay debajo.
  void ghost
    .animate(
      [{ clipPath: 'inset(0 0 0 0 round 1.5rem)', opacity: 1 }, { clipPath: 'inset(0 0 70% 0 round 1.5rem)', opacity: 0 }],
      { delay: 1100, duration: 350, easing: 'ease-in-out', fill: 'forwards' },
    )
    .finished.then(() => ghost.remove());
}
