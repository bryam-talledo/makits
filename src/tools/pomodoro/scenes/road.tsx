import { travel } from './motion';
import { INK, Pin, Sign, Start } from './parts';
import type { ArtProps, Scene } from './types';

const ROAD = 'M55 318C55 276 150 286 190 266S262 222 204 206 72 186 90 142 190 122 232 112 316 96 296 62';
/** Lo que avanza el carro cada minuto, solo para contarlo. */
const KM = 1.3;

const Art = ({ from, to }: ArtProps) => (
  <>
    <rect width="360" height="360" fill="#f4f1e4" />
    <path d="M-10 80C70 55 120 115 190 85S300 140 370 115v50C300 190 250 135 190 143S70 110-10 135z" fill="#bfe4f5" />
    <path d="M228 222h140v110h-140zM-10 176h80v90h-80z" fill="#dcefc4" />
    <path d="M0 260L360 185M128 0l18 360M262 0l48 360M0 36l360-24" stroke="#fff" stroke-width="9" fill="none" />
    {[[258, 250], [295, 268], [268, 305], [325, 310], [30, 205], [40, 244]].map(([x, y]) => (
      <g key={`${x}-${y}`} {...INK}>
        <path d={`M${x} ${y! + 8}v10`} />
        <circle cx={x} cy={y} r="11" fill="#a9d86e" />
      </g>
    ))}
    <g fill="none" stroke-linecap="round">
      <path d={ROAD} stroke="#000" stroke-width="24" />
      <path d={ROAD} stroke="#fff" stroke-width="18" />
      <path data-anim="trail" d={ROAD} stroke="#a98be8" stroke-width="12" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" />
      <path data-anim="road" d={ROAD} stroke="#000" stroke-width="2" stroke-dasharray="7 9" opacity="0.35" />
    </g>
    <Start x={55} y={318} />
    <Pin x={296} y={62} />
    <Sign x={136} y={336} name={from} />
    <Sign x={214} y={56} name={to} />
    <g data-anim="vehicle" transform="translate(55 318) rotate(-90)">
      <g className="pomo-bob" {...INK}>
        <path d="M-12-15h8v5h-8zM8-15h8v5H8zM-12 10h8v5h-8zM8 10h8v5H8z" fill="#000" />
        <rect x="-19" y="-12" width="38" height="24" rx="9" fill="#ffd34d" />
        <rect x="-9" y="-9" width="18" height="18" rx="5" fill="#fff" />
        <path d="M4-8v16" />
      </g>
    </g>
  </>
);

export const road: Scene = {
  Art,
  animate: travel,
  caption: (t, progress, minutes) => (progress >= 1 ? t.roadDone : t.roadLeft(Math.ceil(minutes * KM * (1 - progress)))),
};
