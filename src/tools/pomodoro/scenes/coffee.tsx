import { along, part } from './motion';
import { INK, Steam } from './parts';
import type { Scene } from './types';

const CUP = 'M90 150h160v90q0 70-80 70t-80-70z';

const Art = () => (
  <>
    <rect width="360" height="360" fill="#fdf3e3" />
    <path d="M0 40h360M0 110h360M90 0v110M180 0v110M270 0v110" stroke="#efe0c6" stroke-width="3" />
    <path d="M-5 318h370v50h-370z" fill="#e7b987" {...INK} />
    <ellipse cx="170" cy="316" rx="124" ry="16" fill="#fff" {...INK} />
    <path d="M248 172q58-4 52 44t-62 46" fill="none" stroke="#000" stroke-width="24" />
    <path d="M248 172q58-4 52 44t-62 46" fill="none" stroke="#c9b3f7" stroke-width="18" />
    <path d={CUP} fill="#fff" />
    {/* El café es un rectángulo que baja, recortado con la forma de la taza: así no se sale por las curvas */}
    <clipPath id="pomo-cup">
      <path d={CUP} />
    </clipPath>
    <g clip-path="url(#pomo-cup)">
      <rect data-anim="level" x="90" y="150" width="160" height="160" fill="#a9713f" />
    </g>
    <path d={CUP} fill="none" {...INK} />
    <g {...INK}>
      <circle cx="146" cy="232" r="4" fill="#000" />
      <circle cx="194" cy="232" r="4" fill="#000" />
      <path d="M155 250q15 13 30 0" fill="none" />
    </g>
    <Steam x={140} y={130} />
  </>
);

export const coffee: Scene = {
  Art,
  // La taza se va vaciando y queda un fondito hasta el final.
  animate: (scene, duration) => [along(part(scene, 'level'), duration, [{ translate: '0 22px' }, { offset: 0.97, translate: '0 148px' }, { translate: '0 160px' }])],
  caption: (t, progress) => (progress >= 1 ? t.coffeeDone : t.coffee),
};
