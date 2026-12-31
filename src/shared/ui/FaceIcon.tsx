import type { ComponentChildren } from 'preact';

/** Los iconos de las herramientas: un dibujo con contorno negro y, casi siempre, ojos que miran (look.ts). */
export function FaceIcon({ children }: { children: ComponentChildren }) {
  return (
    <svg className="face-icon" viewBox="0 0 64 64" aria-hidden="true" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      {children}
    </svg>
  );
}

export function Eyes({ x, y, gap = 11, r = 4.6 }: { x: number; y: number; gap?: number; r?: number }) {
  return (
    <g className="eyes">
      {[x - gap / 2, x + gap / 2].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={y} r={r} stroke-width="2" />
          <circle className="pupil" cx={cx} cy={y} r={r * 0.45} fill="#000" stroke="none" />
        </g>
      ))}
    </g>
  );
}

export function Smile({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 4} ${y}q4 4 8 0`} fill="none" stroke-width="2.4" />;
}

/** Una hoja con la esquina doblada. */
export function Sheet({ x, y, w = 30, h = 38 }: { x: number; y: number; w?: number; h?: number }) {
  return <path d={`M${x} ${y}h${w - 9}l9 9v${h - 9}h-${w}z`} />;
}
