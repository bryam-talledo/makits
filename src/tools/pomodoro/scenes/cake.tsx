import { during, along, part } from './motion';
import { INK, Steam } from './parts';
import type { ArtProps, Scene } from './types';

/** En qué momento de la fase acaba de mezclar y de hornear. */
const BAKE = 0.34;
const DECORATE = 0.72;

/** Quien cocina, con el brazo estirado hasta donde trabaja. */
const Cook = ({ x, hand }: { x: number; hand: [number, number] }) => (
  <g transform={`translate(${x} 0)`} {...INK}>
    <path d="M-42 330v-75q0-42 42-42t42 42v75z" fill="#fff" />
    <path d="M-24 262h48v68h-48z" fill="#c9b3f7" />
    <circle cy="182" r="34" fill="#f2c29b" />
    <circle cx="-12" cy="180" r="3" fill="#000" />
    <circle cx="12" cy="180" r="3" fill="#000" />
    <path d="M-12 195q12 10 24 0" fill="none" />
    <path d="M-30 158q-24-6-14-28 6-14 22-10 6-18 24-16t22 18q20-4 22 14t-18 24v-6h-58z" fill="#fff" />
    <path d={`M30 250L${hand[0] - x} ${hand[1]}`} stroke-width="18" />
    <path d={`M30 250L${hand[0] - x} ${hand[1]}`} stroke="#f2c29b" stroke-width="12" />
  </g>
);

const Art = ({ t }: ArtProps) => (
  <>
    <rect width="360" height="360" fill="#fdf3e3" />
    <path d="M0 40h360M0 110h360M90 0v110M180 0v110M270 0v110" stroke="#efe0c6" stroke-width="3" />
    <g transform="translate(0 -70)">
      <g data-anim="mix">
        <Cook x={95} hand={[186, 254]} />
        <g {...INK}>
          <path className="pomo-stir" d="M186 252l6 46" stroke-width="7" />
          <path d="M140 300h100q-4 44-50 44t-50-44z" fill="#9edcf2" />
          <ellipse cx="190" cy="300" rx="50" ry="9" fill="#ffdc8c" />
          <path d="M270 312v-42l8-10h12l8 10v42z" fill="#fff" />
          <ellipse cx="322" cy="318" rx="13" ry="17" fill="#fff" />
        </g>
      </g>
      <g data-anim="bake" opacity="0">
        <Cook x={72} hand={[140, 285]} />
        <g {...INK}>
          <rect x="160" y="170" width="170" height="175" rx="14" fill="#c9b3f7" />
          <circle cx="190" cy="192" r="8" fill="#fff" />
          <circle cx="216" cy="192" r="8" fill="#fff" />
          <rect x="178" y="214" width="134" height="110" rx="10" fill="#ffbe5c" />
          <path className="pomo-grow" data-anim="rise" d="M205 312v-48q40-24 80 0v48z" fill="#d99a52" />
          <path d="M194 316h102" />
        </g>
        <Steam x={215} y={160} />
      </g>
      <g data-anim="decorate" opacity="0">
        <Cook x={84} hand={[162, 244]} />
        <g {...INK}>
          <ellipse cx="230" cy="330" rx="100" ry="13" fill="#fff" />
          <path d="M160 322v-70h140v70q-70 18-140 0z" fill="#d99a52" />
          <path d="M160 252q0-18 70-18t70 18v20q-12 14-23 0t-23 0-24 0-23 0-23 0-24 0z" fill="#ffd3e0" />
          {[0, 1, 2, 3, 4].map((index) => (
            <circle key={index} data-anim={`cherry-${index}`} opacity="0" cx={178 + index * 26} cy={index === 2 ? 230 : 236} r="10" fill="#ff7a6b" />
          ))}
        </g>
        <text data-anim="ready" opacity="0" x="230" y="180" text-anchor="middle" font-size="34">{t.ready}</text>
      </g>
      <path d="M-5 345h370v90h-370z" fill="#e7b987" {...INK} />
      <path d="M-5 362h370" {...INK} />
      {t.cakeSteps.map((step, index) => (
        <g key={step} transform={`translate(${66 + index * 114} 398)`}>
          <rect x="-52" y="-15" width="104" height="30" rx="15" fill="#fff" {...INK} />
          <rect data-anim={`step-${index}`} opacity="0" x="-52" y="-15" width="104" height="30" rx="15" fill="#c9b3f7" {...INK} />
          <text y="5" text-anchor="middle" font-size="14">{step}</text>
        </g>
      ))}
    </g>
  </>
);

export const cake: Scene = {
  Art,
  animate: (scene, duration) => {
    const stages: [string, number, number][] = [['mix', 0, BAKE], ['bake', BAKE, DECORATE], ['decorate', DECORATE, 1]];
    return [
      ...stages.flatMap(([name, from, to], index) => [during(part(scene, name), duration, from, to), during(part(scene, `step-${index}`), duration, from, to)]),
      along(part(scene, 'rise'), duration, [{ scale: '1 0.3' }, { offset: BAKE, scale: '1 0.3' }, { offset: DECORATE, scale: '1 1' }, { scale: '1 1' }]),
      ...[0, 1, 2, 3, 4].map((index) => during(part(scene, `cherry-${index}`), duration, DECORATE + 0.05 * (index + 1))),
      during(part(scene, 'ready'), duration, 0.999),
    ];
  },
  caption: (t, progress) => (progress >= 1 ? t.cakeDone : progress >= DECORATE ? t.cakeDecorating : progress >= BAKE ? t.cakeBaking : t.cakeMixing),
};
