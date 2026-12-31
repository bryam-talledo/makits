import type { ComponentChildren } from 'preact';
import { along, during, part } from './motion';
import { Eyes, INK, Kitchen, Shade, Shadow, Sparkle, Steam } from './parts';
import type { ArtProps, Scene } from './types';

/** En qué momento de la fase acaba de mezclar y de hornear. */
const BAKE = 0.34;
const DECORATE = 0.72;

type Point = [number, number];

/**
 * Un brazo doblado: manga blanca y la mano donde trabaja, con lo que sujete.
 * Con `motion`, el brazo gira y se estira desde el hombro lo mismo que se
 * desplaza la mano (pomodoro.css), así que no se separan.
 */
const Arm = ({ from, bend, hand, motion, holding }: { from: Point; bend: Point; hand: Point; motion?: 'stir' | 'pipe'; holding?: ComponentChildren }) => {
  const path = `M${from}Q${bend} ${hand}`;
  return (
    <g fill="none" stroke-linecap="round">
      <g className={motion && `pomo-arm-${motion}`}>
        <path d={path} stroke="#000" stroke-width="24" />
        <path d={path} stroke="#fff" stroke-width="18" />
      </g>
      <g className={motion && `pomo-hand-${motion}`}>
        {holding}
        <circle cx={hand[0]} cy={hand[1]} r="11" fill="#f6c7a0" {...INK} />
        <path d={`M${hand[0] - 5} ${hand[1]}h10M${hand[0] - 4} ${hand[1] + 5}h8`} stroke="#000" stroke-width="2" />
      </g>
    </g>
  );
};

/** Quien cocina. `children` es lo que hacen sus brazos en cada momento. */
const Cook = () => (
  <g {...INK}>
    <path d="M30 352v-78q0-48 56-48t56 48v78z" fill="url(#pomo-jacket)" />
    <path d="M58 272h56v80H58z" fill="#c9b3f7" />
    <path d="M58 272q-4-20 6-42M114 272q4-20-6-42" fill="none" />
    <path d="M72 302h28v18q0 6-6 6H78q-6 0-6-6z" fill="#b89ef0" />
    <path d="M66 224l20 20 20-20q-20-8-40 0z" fill="#ff7a6b" />
    <circle cx="86" cy="186" r="39" fill="#f6c7a0" />
    <circle cx="47" cy="190" r="7" fill="#f6c7a0" />
    <circle cx="125" cy="190" r="7" fill="#f6c7a0" />
    <path d="M49 180q0-24 14-28h46q14 4 14 28-12-4-14-16-20 8-46 0-2 12-14 16z" fill="#6b4230" />
    <path d="M58 154q-26-4-18-28 8-18 28-10 4-20 24-18t22 20q22-8 27 12t-21 26v6H58z" fill="#fff" />
    <path d="M58 150h62v14H58z" fill="#efeaf7" />
    <path d="M67 176q7-5 14 0M93 176q7-5 14 0" fill="none" stroke-width="2.5" />
    <Eyes x={87} y={188} gap={26} />
    <circle cx="62" cy="202" r="6" fill="#ff9d8a" stroke="none" opacity="0.7" />
    <circle cx="112" cy="202" r="6" fill="#ff9d8a" stroke="none" opacity="0.7" />
    <path d="M74 204q13 16 26 0q-13 4-26 0z" fill="#fff" />
  </g>
);

const Art = ({ t }: ArtProps) => (
  <>
    <defs>
      <Shade id="pomo-jacket" from="#ffffff" to="#e6def5" across />
      <Shade id="pomo-bowl" from="#bfeafa" to="#5fbbdd" across />
      <Shade id="pomo-metal" from="#d9cbfb" to="#a98be8" across />
      <Shade id="pomo-glow" from="#ffe28a" to="#ff8f3d" />
      <Shade id="pomo-sponge" from="#f2bd72" to="#c4803b" across />
    </defs>
    <Kitchen />
    <g {...INK}>
      {/* La repisa, corrida a la izquierda para dejar sitio al reloj */}
      <g transform="translate(-10 0)">
        <path d="M14 96h158" stroke-width="7" />
        <path d="M28 96v-34h30v34z" fill="#ffd3e0" />
        <path d="M26 56h34v8H26z" fill="#ff7a6b" />
        <path d="M72 96V54q0-8 14-8t14 8v42z" fill="#fff" />
        <path d="M72 70h28v14H72z" fill="#a9d86e" />
        <path d="M118 96l-6-30h36l-6 30z" fill="#ffbe5c" />
        <path d="M130 66q-22-6-16-28 20 2 16 28 0-30 22-30 4 22-22 30z" fill="#7fbf4d" />
      </g>
    </g>
    <Cook />

    <g data-anim="mix">
      <Shadow x={212} y={298} width={150} />
      <g {...INK}>
        <Arm
          from={[122, 246]}
          bend={[162, 242]}
          hand={[205, 214]}
          motion="stir"
          holding={
            <g {...INK}>
              <path d="M202 199l12 51" stroke-width="8" />
              <path d="M213 246q-24 16-4 46M213 246q24 16 12 46M213 246q-4 24 4 50" fill="none" />
            </g>
          }
        />
        <path d="M150 248h128q-4 52-64 52t-64-52z" fill="url(#pomo-bowl)" />
        <ellipse cx="214" cy="248" rx="64" ry="11" fill="#ffe7a8" />
        <path className="pomo-wave" d="M180 250q14-9 32-2t34-3" fill="none" stroke="#f0c25e" />
        <path d="M164 262q6 22 24 28" fill="none" stroke="#fff" stroke-width="5" />
        <path d="M292 298v-50l10-14h28l10 14v50z" fill="#fff" />
        <path d="M292 262h48v20h-48z" fill="#9edcf2" />
      </g>
      {/* La harina que salta al batir */}
      <g fill="#fff" stroke="#000" stroke-width="1.5">
        <circle className="pomo-puff" data-delay="0" cx="160" cy="232" r="5" />
        <circle className="pomo-puff" data-delay="1" cx="252" cy="226" r="7" />
        <circle className="pomo-puff" data-delay="2" cx="272" cy="240" r="4" />
      </g>
      <Sparkle x={300} y={204} size={0.7} />
    </g>

    <g data-anim="bake" opacity="0">
      <Shadow x={240} y={300} width={200} />
      <g {...INK}>
        <rect x="156" y="134" width="174" height="168" rx="18" fill="url(#pomo-metal)" />
        <path d="M156 176h174" />
        <circle cx="182" cy="155" r="9" fill="#fff" />
        <path d="M182 155v-7" />
        <circle cx="212" cy="155" r="9" fill="#fff" />
        <path d="M212 155l5-5" />
        <rect x="246" y="145" width="66" height="20" rx="6" fill="#2f2a45" />
        <circle cx="300" cy="155" r="4" fill="#7dff9a" stroke="none" className="pomo-twinkle" />
        <rect x="174" y="194" width="138" height="92" rx="12" fill="url(#pomo-glow)" />
        <path data-anim="rise" className="pomo-grow" d="M204 272v-42q10-24 40-24t40 24v42z" fill="url(#pomo-sponge)" />
        <path d="M194 272h100v8H194z" fill="#8f86ad" />
        <path d="M188 206l26-4M188 220l12-2" stroke="#fff" stroke-width="5" opacity="0.8" />
        <path d="M188 186h110" stroke-width="7" />
        <Arm from={[120, 250]} bend={[156, 300]} hand={[150, 262]} />
        <path d="M138 252q2-20 18-16t10 20q10-4 10 6t-20 16q-20 2-18-26z" fill="#ff7a6b" />
      </g>
      <Steam x={213} y={122} />
    </g>

    <g data-anim="decorate" opacity="0">
      <Shadow x={236} y={300} width={190} />
      <g {...INK}>
        <path d="M214 282h44l8 18h-60z" fill="#efeaf7" />
        <ellipse cx="236" cy="282" rx="96" ry="12" fill="#fff" />
        <path d="M164 276v-70h144v70q-72 18-144 0z" fill="url(#pomo-sponge)" />
        <path d="M164 240q72 16 144 0v10q-72 16-144 0z" fill="#fff4d6" />
        <path d="M164 206q0-20 72-20t72 20v14q-8 22-17 2t-18 4-19 12-18-10-19 2-17-8-16 6z" fill="#ffc4d8" />
        <path d="M180 200q20-10 50-10" fill="none" stroke="#fff" stroke-width="5" />
        {[0, 1, 2, 3, 4].map((index) => {
          const x = 184 + index * 26;
          const y = index % 2 ? 190 : 196;
          return (
            <g key={index} data-anim={`cherry-${index}`} opacity="0">
              <path d={`M${x} ${y - 6}q2-14 12-18`} fill="none" stroke-width="2.5" />
              <circle cx={x} cy={y} r="11" fill="#ff5f57" />
              <circle cx={x - 4} cy={y - 4} r="3" fill="#fff" stroke="none" />
            </g>
          );
        })}
        <Arm
          from={[120, 250]}
          bend={[142, 222]}
          hand={[156, 200]}
          motion="pipe"
          holding={
            <g transform="translate(6 14)" {...INK}>
              <path d="M134 150l34 24-14 16q-22-8-20-40z" fill="#fff" />
              <path d="M154 190l18 8-4-22z" fill="#c9b3f7" />
            </g>
          }
        />
      </g>
      <g data-anim="ready" opacity="0">
        <Sparkle x={158} y={158} />
        <Sparkle x={322} y={182} size={1.2} delay={1} />
        <Sparkle x={300} y={238} size={0.8} delay={2} />
        <text x="254" y="164" text-anchor="middle" font-size="36" fill="#000" stroke="#fff" stroke-width="7" paint-order="stroke">{t.ready}</text>
      </g>
    </g>

    <g {...INK}>
      <path d="M-5 300h370v70H-5z" fill="url(#pomo-wood)" />
      <path d="M-5 300h370v12H-5z" fill="#f8d8ae" />
      <path d="M40 366q50-8 90 0M250 366q40-10 90-2" fill="none" stroke="#b07c48" stroke-width="2.5" />
    </g>
    {t.cakeSteps.map((step, index) => (
      <g key={step} transform={`translate(${66 + index * 114} 336)`}>
        <rect x="-52" y="-15" width="104" height="30" rx="15" fill="#fff" {...INK} />
        <rect data-anim={`step-${index}`} opacity="0" x="-52" y="-15" width="104" height="30" rx="15" fill="#c9b3f7" {...INK} />
        <text y="5" text-anchor="middle" font-size="14">{step}</text>
      </g>
    ))}
  </>
);

export const cake: Scene = {
  Art,
  animate: (scene, duration) => {
    const stages: [string, number, number][] = [['mix', 0, BAKE], ['bake', BAKE, DECORATE], ['decorate', DECORATE, 1]];
    return [
      ...stages.flatMap(([name, from, to], index) => [during(part(scene, name), duration, from, to), during(part(scene, `step-${index}`), duration, from, to)]),
      along(part(scene, 'rise'), duration, [{ scale: '1 0.4' }, { offset: BAKE, scale: '1 0.4' }, { offset: DECORATE, scale: '1 1' }, { scale: '1 1' }]),
      ...[0, 1, 2, 3, 4].map((index) => during(part(scene, `cherry-${index}`), duration, DECORATE + 0.05 * (index + 1))),
      during(part(scene, 'ready'), duration, 0.999),
    ];
  },
  caption: (t, progress) => (progress >= 1 ? t.cakeDone : progress >= DECORATE ? t.cakeDecorating : progress >= BAKE ? t.cakeBaking : t.cakeMixing),
};
