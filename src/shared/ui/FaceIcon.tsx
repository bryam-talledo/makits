import type { ComponentChildren } from 'preact';

/**
 * Los iconos de las herramientas, dibujados como Maki: contorno negro, color con su franja de sombra,
 * un brillo y, casi siempre, una cara cuyos ojos miran (look.ts).
 */
export function FaceIcon({ children }: { children: ComponentChildren }) {
  return (
    <svg className="face-icon" viewBox="0 0 64 64" aria-hidden="true" fill="#fff" stroke="#000" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
      {children}
    </svg>
  );
}

interface Spot {
  x: number;
  y: number;
  /** Distancia entre los ojos. */
  gap?: number;
  r?: number;
}

export function Eyes({ x, y, gap = 11, r = 3.6 }: Spot) {
  return (
    <g className="eyes">
      {[x - gap / 2, x + gap / 2].map((cx) => (
        <g key={cx}>
          <ellipse className="pupil" cx={cx} cy={y} rx={r} ry={r * 1.2} fill="#000" stroke="none" />
          <circle className="pupil" cx={cx + r * 0.35} cy={y - r * 0.45} r={r * 0.36} fill="#fff" stroke="none" />
        </g>
      ))}
    </g>
  );
}

export function Smile({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 3.5} ${y}q3.5 3.5 7 0`} fill="none" stroke-width="2.8" />;
}

/** Ojos, mejillas y boca. */
export function Face({ x, y, gap = 11, r, mouth = true, blush = true }: Spot & { mouth?: boolean; blush?: boolean }) {
  return (
    <>
      <Eyes x={x} y={y} gap={gap} r={r} />
      {blush && [x - (gap + 9) / 2, x + (gap + 9) / 2].map((cx) => <ellipse key={cx} cx={cx} cy={y + 6} rx="3" ry="2" fill="#ff9d87" stroke="none" />)}
      {mouth && <Smile x={x} y={y + 8} />}
    </>
  );
}

/** El trazo blanco del brillo. */
export function Shine({ d, w = 3 }: { d: string; w?: number }) {
  return <path d={d} fill="none" stroke="#fff" stroke-width={w} />;
}

interface Paint {
  fill: string;
  shade: string;
}

/** Un rectángulo redondeado con su franja de sombra abajo. */
export function Box({ x, y, w, h, r, fill, shade, band = 5, transform }: Paint & { x: number; y: number; w: number; h: number; r: number; band?: number; transform?: string }) {
  const path = (height: number) =>
    `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${height - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(height - 2 * r)}q0 ${-r} ${r} ${-r}z`;
  return (
    <g transform={transform}>
      <path d={path(h)} fill={shade} stroke="none" />
      <path d={path(h - band)} fill={fill} stroke="none" />
      <path d={path(h)} fill="none" />
    </g>
  );
}

/** Un círculo con la sombra abajo. */
export function Ball({ x, y, r, fill, shade }: Paint & { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={shade} stroke="none" />
      <circle cx={x - 1.5} cy={y - 2.5} r={r - 3.5} fill={fill} stroke="none" />
      <circle cx={x} cy={y} r={r} fill="none" />
    </>
  );
}

/** Una hoja con la esquina doblada. */
export function Sheet({ x, y, w = 34, h = 46, fold = '#c9b3f7', fill = '#fffdf7', shade = '#e9e2d0' }: Partial<Paint> & { x: number; y: number; w?: number; h?: number; fold?: string }) {
  const edge = `M${x + 4} ${y}h${w - 14}l10 10v${h - 14}q0 4 -4 4h${-(w - 8)}q-4 0 -4 -4v${-(h - 8)}q0 -4 4 -4z`;
  return (
    <>
      <path d={edge} fill={shade} stroke="none" />
      <path d={`M${x + 4} ${y}h${w - 14}l5 9v${h - 17}q0 3 -3 3h${-(w - 10)}q-3 0 -3 -3v${-(h - 12)}q0 -4 4 -4z`} fill={fill} stroke="none" />
      <path d={edge} fill="none" />
      <path d={`M${x + w - 10} ${y}v7q0 3 3 3h7z`} fill={fold} />
    </>
  );
}
