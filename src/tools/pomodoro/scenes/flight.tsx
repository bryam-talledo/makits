import { travel } from './motion';
import { INK, Pin, Sign, Start } from './parts';
import type { ArtProps, Scene } from './types';

const ROUTE = 'M55 290Q90 50 300 120';
/** Lo que avanza el avión cada minuto, solo para contarlo. */
const KM = 12.5;

const Cloud = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path className="pomo-drift" d="M0 20q-18 0-14-14t20-8q6-18 26-14t18 20q20-2 18 10t-18 6z" fill="#fff" opacity="0.9" />
  </g>
);

const Art = ({ from, to }: ArtProps) => (
  <>
    <rect width="360" height="360" fill="#bfe4f5" />
    <g fill="#dcefc4" {...INK}>
      <path d="M-10 240q60-30 110 5t30 75-60 50h-80z" />
      <path d="M370 55q-70-10-100 30t10 90 90 40z" />
      <path d="M180 290q40-20 70 8t-10 46-66-8z" />
    </g>
    <path data-anim="road" d={ROUTE} fill="none" stroke="#000" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" />
    <path data-anim="trail" d={ROUTE} fill="none" stroke="#a98be8" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" />
    <Start x={55} y={290} />
    <Pin x={300} y={120} />
    <Sign x={120} y={320} name={from} />
    <Sign x={286} y={146} name={to} />
    <Cloud x={40} y={60} size={1.2} />
    <Cloud x={200} y={225} size={1} />
    <Cloud x={280} y={22} size={0.7} />
    <g data-anim="vehicle" transform="translate(55 290) rotate(-81)">
      <g className="pomo-bob" {...INK}>
        <path d="M2-6L-10-34h9L18-6M2 6l-12 28h9L18 6M-20-5l-7-13h7l9 13" fill="#c9b3f7" />
        <path d="M-24 0q0-7 12-7h32q14 2 14 7t-14 7h-32q-12 0-12-7z" fill="#fff" />
      </g>
    </g>
  </>
);

export const flight: Scene = {
  Art,
  animate: travel,
  caption: (t, progress, minutes) => (progress >= 1 ? t.flightDone : t.flightLeft(Math.ceil(minutes * KM * (1 - progress)))),
};
