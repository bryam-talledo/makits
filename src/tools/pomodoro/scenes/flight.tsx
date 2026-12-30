import { travel } from './motion';
import { INK, Pin, Shade, Sign, Start } from './parts';
import type { ArtProps, Scene } from './types';

const ROUTE = 'M55 290Q90 50 300 120';
/** Lo que avanza el avión cada minuto, solo para contarlo. */
const KM = 12.5;

const Cloud = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <g className="pomo-drift">
      <path d="M0 20q-18 0-14-14t20-8q6-18 26-14t18 20q20-2 18 10t-18 6z" fill="#000" opacity="0.1" transform="translate(10 22)" />
      <path d="M0 20q-18 0-14-14t20-8q6-18 26-14t18 20q20-2 18 10t-18 6z" fill="#fff" stroke="#9fcbe0" stroke-width="2" />
    </g>
  </g>
);

/** Una isla con su playa y el agua clara alrededor. */
const Island = ({ d }: { d: string }) => (
  <g stroke-linejoin="round">
    <path d={d} fill="none" stroke="#a5e3f0" stroke-width="22" />
    <path d={d} fill="none" stroke="#000" stroke-width="13" />
    <path d={d} fill="#cbe89a" stroke="#ffe7a8" stroke-width="9" />
  </g>
);

const Palm = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} {...INK} stroke-width="2.5">
    <path d="M0 18q-6-18 2-30" stroke="#8a5a36" stroke-width="5" fill="none" />
    <path className="pomo-sway" d="M2-12q-20-10-24 6 14-8 24-6-4-20-20-18 16 2 20 18 4-20 22-16-18 2-22 16 14-8 24 6-8-18-24-6z" fill="#5fa84a" />
  </g>
);

const Art = ({ from, to }: ArtProps) => (
  <>
    <defs>
      <Shade id="pomo-sea" from="#8fd0ee" to="#4ea6d8" />
      <Shade id="pomo-wing" from="#d9cbfb" to="#8f6fd6" />
    </defs>
    <rect width="360" height="360" fill="url(#pomo-sea)" />
    <path className="pomo-wave" d="M28 88q9-7 18 0t18 0M110 168q9-7 18 0t18 0M268 228q9-7 18 0t18 0M92 228q9-7 18 0t18 0M214 62q9-7 18 0t18 0M300 330q9-7 18 0t18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7" />
    <Island d="M-14 252q50-34 104-4t40 64-56 62H-14z" />
    <Island d="M374 62q-60-22-100 18t-6 82 72 40l34-10z" />
    <Island d="M186 286q36-24 68 2t-6 46-62-6z" />
    <g {...INK} stroke-width="2.5">
      <path d="M16 300l22-34 22 34z" fill="#b59b86" />
      <path d="M31 277l7-11 7 11-7 5z" fill="#fff" />
      <path d="M308 176h16v-28h-16zM328 176h14v-40h-14z" fill="#fff" />
      <path d="M312 156h8M312 164h8M332 144h6M332 154h6M332 164h6" stroke="#6fc0e8" />
    </g>
    {/* Bosque, faro, una ballena, un globo y la rosa de los vientos */}
    <g fill="#8cc65a" stroke="#000" stroke-width="2">
      <path d="M338 100a10 10 0 1 1 1 0zM352 118a9 9 0 1 1 1 0zM268 130a9 9 0 1 1 1 0z" />
    </g>
    <g {...INK} stroke-width="2.5">
      <path transform="translate(-36 -4)" d="M62 262l4-34h12l4 34z" fill="#fff" />
      <path transform="translate(-36 -4)" d="M64 250h16l1 8H63zM66 236h12l1 7H65z" fill="#ff7a6b" />
      <path transform="translate(-36 -4)" d="M65 228v-9l7-7 7 7v9z" fill="#ffd34d" />
      <g transform="translate(52 -16)">
        <path d="M140 262q4-24 34-20t30 14l14-10q0 16-6 22t-30 8q-36 2-42-14z" fill="#5b7fbf" />
        <circle cx="156" cy="258" r="3" fill="#000" />
        <path d="M146 268q10 6 22 2" fill="none" />
        <g className="pomo-twinkle">
          <path d="M168 238q-2-16-12-16M168 238q0-18 12-16" fill="none" stroke="#fff" stroke-width="4" />
        </g>
      </g>
      <g className="pomo-float">
        <path d="M312 262l8 22M340 262l-8 22" fill="none" />
        <path d="M304 248q0-28 22-28t22 28q-4 14-18 20h-8q-14-6-18-20z" fill="#ff7a6b" />
        <path d="M317 224q-12 22 5 44h8q17-22 5-44-9-6-18 0z" fill="#ffd34d" />
        <path d="M319 284h14v11h-14z" fill="#c4803b" />
      </g>
      <g transform="translate(196 36)">
        <circle r="19" fill="#fff" />
        <path d="M0-14l5 14H-5z" fill="#ff7a6b" />
        <path d="M0 14L-5 0H5z" fill="#c9b3f7" />
      </g>
    </g>
    <Palm x={98} y={292} />
    <Palm x={222} y={304} />
    <g {...INK} stroke-width="2.5">
      <g className="pomo-wave">
        <path d="M140 122h34l-7 12h-21z" fill="#fff" />
        <path d="M156 118V98l15 18z" fill="#ff7a6b" />
      </g>
    </g>
    <path data-anim="road" d={ROUTE} fill="none" stroke="#000" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" />
    <path data-anim="trail" d={ROUTE} fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" />
    <Start x={55} y={290} />
    <Pin x={300} y={120} />
    <Sign x={120} y={326} name={from} />
    <Sign x={286} y={200} name={to} />
    <Cloud x={46} y={50} size={1.2} />
    <Cloud x={142} y={190} size={0.9} />
    <Cloud x={250} y={24} size={0.7} />
    <g data-anim="vehicle" transform="translate(55 290) rotate(-81)">
      <g className="pomo-bob" {...INK} stroke-width="2.5">
        {/* La sombra va debajo, sobre el mar, y por eso el avión se ve en el aire */}
        <path d="M-30 0q0-8 14-8h8l-14-30h11l26 30h15q16 2 16 8t-16 8H15l-26 30h-11l14-30h-8q-14 0-14-8z" fill="#000" stroke="none" opacity="0.18" transform="translate(-6 30) scale(0.85)" />
        <path d="M-2-6l-18-32h11l29 32M-2 6l-18 32h11L20 6" fill="url(#pomo-wing)" />
        <path d="M-7-24h12v7H-3zM-7 17h12v7H-3z" fill="#fff" />
        <path d="M-24-5l-9-17h9l13 17M-24 5l-9 17h9l13-17" fill="url(#pomo-wing)" />
        <path d="M-30 0q0-8 14-8h32q18 2 18 8t-18 8h-32q-14 0-14-8z" fill="#fff" />
        <path d="M22-5q8 2 9 5-1 3-9 5z" fill="#6fc0e8" />
        <path d="M-12 0h.1M-4 0h.1M4 0h.1M12 0h.1" stroke="#6fc0e8" stroke-width="4" />
      </g>
    </g>
  </>
);

export const flight: Scene = {
  Art,
  animate: travel,
  caption: (t, progress, minutes) => (progress >= 1 ? t.flightDone : t.flightLeft(Math.ceil(minutes * KM * (1 - progress)))),
};
