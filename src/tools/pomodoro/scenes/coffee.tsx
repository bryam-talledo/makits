import { along, part } from './motion';
import { INK, Kitchen, Shade, Shadow, Sparkle, Steam } from './parts';
import type { Scene } from './types';

const CUP = 'M104 172h152v84q0 66-76 66t-76-66z';

const Art = () => (
  <>
    <defs>
      <Shade id="pomo-cup-side" from="#ffffff" to="#ddd3f3" across />
      <Shade id="pomo-coffee" from="#b9804e" to="#6f4326" />
    </defs>
    <Kitchen />
    <g {...INK}>
      <path d="M34 300l8-62h52l8 62z" fill="#ffbe5c" />
      <path d="M30 232h76v14H30z" fill="#ff9d5c" />
      <g className="pomo-sway">
        <path d="M68 232q-40-12-34-58 36 8 34 58z" fill="#7fbf4d" />
        <path d="M68 232q-2-52 34-70 12 46-34 70z" fill="#a9d86e" />
        <path d="M68 232q-14-48 4-88 26 36-4 88z" fill="#5fa84a" />
      </g>
      <path d="M-5 300h370v70H-5z" fill="url(#pomo-wood)" />
      <path d="M-5 300h370v12H-5z" fill="#f8d8ae" />
      <path d="M30 344q60-10 110 0M220 350q50-12 110-2" fill="none" stroke="#b07c48" stroke-width="2.5" />
    </g>
    <g {...INK} stroke-width="2.5">
      <path d="M62 306h236l24 44H38z" fill="#c9b3f7" />
      <path d="M74 312h212l18 32H56z" fill="none" stroke="#fff" stroke-dasharray="6 6" />
    </g>
    <Shadow x={180} y={330} width={250} height={28} />
    <g {...INK}>
      <ellipse cx="180" cy="322" rx="122" ry="17" fill="url(#pomo-cup-side)" />
      <ellipse cx="180" cy="319" rx="82" ry="9" fill="#efeaf7" />
    </g>
    <path d="M254 194q56-6 50 40t-60 46" fill="none" stroke="#000" stroke-width="26" stroke-linecap="round" />
    <path d="M254 194q56-6 50 40t-60 46" fill="none" stroke="#c9b3f7" stroke-width="20" stroke-linecap="round" />
    <path d={CUP} fill="url(#pomo-cup-side)" />
    {/* El café es un rectángulo que baja, recortado con la forma de la taza: así no se sale por las curvas */}
    <clipPath id="pomo-cup">
      <path d={CUP} />
    </clipPath>
    <g clip-path="url(#pomo-cup)">
      <g data-anim="level">
        <rect x="104" y="172" width="152" height="160" fill="url(#pomo-coffee)" />
        <ellipse cx="180" cy="173" rx="78" ry="9" fill="#e8c39a" stroke="#6f4326" stroke-width="2" />
        <path d="M160 173q10-6 20 0q10-6 20 0q-8 6-20 7q-12-1-20-7z" fill="#fff4e0" />
      </g>
      <path d="M118 182v72q2 40 30 54" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.55" />
    </g>
    <path d={CUP} fill="none" {...INK} />
    <ellipse cx="180" cy="172" rx="76" ry="9" fill="none" {...INK} />
    <g {...INK}>
      <circle cx="156" cy="248" r="4" fill="#000" />
      <circle cx="204" cy="248" r="4" fill="#000" />
      <path d="M165 266q15 13 30 0" fill="none" />
      <circle cx="330" cy="328" r="20" fill="#d99a52" />
    </g>
    <g fill="#6f4326">
      <circle cx="322" cy="320" r="4" />
      <circle cx="338" cy="326" r="3.5" />
      <circle cx="326" cy="337" r="3.5" />
    </g>
    <Steam x={160} y={150} />
    {/* Un mantelito y la cuchara */}
    <g transform="translate(20 -9)" {...INK} stroke-width="2.5">
      <path d="M78 346l62-6" stroke-width="7" />
      <path d="M78 346l62-6" stroke="#d9d3ea" stroke-width="3" />
      <ellipse cx="150" cy="339" rx="14" ry="8" fill="#efeaf7" />
    </g>
    <Sparkle x={88} y={150} size={0.7} delay={1} />
  </>
);

export const coffee: Scene = {
  Art,
  // La taza se va vaciando y queda un fondito hasta el final.
  animate: (scene, duration) => [along(part(scene, 'level'), duration, [{ translate: '0 14px' }, { offset: 0.97, translate: '0 134px' }, { translate: '0 160px' }])],
  caption: (t, progress) => (progress >= 1 ? t.coffeeDone : t.coffee),
};
