import { travel } from './motion';
import { INK, Pin, Shade, Shadow, Sign, Start } from './parts';
import type { ArtProps, Scene } from './types';

const ROAD = 'M55 318C55 276 150 286 190 266S262 222 204 206 72 186 90 142 190 122 232 112 316 96 296 62';
const RIVER = 'M-10 76C70 51 120 111 190 81S300 136 370 111v50C300 186 250 131 190 139S70 106-10 131z';
/** Lo que avanza el carro cada minuto, solo para contarlo. */
const KM = 1.3;

/** Una casa vista un poco de lado: fachada, costado en sombra y techo. */
const House = ({ x, y, wall, roof }: { x: number; y: number; wall: string; roof: string }) => (
  <g transform={`translate(${x} ${y})`} {...INK} stroke-width="2.5">
    <Shadow x={8} y={23} width={52} />
    <path d="M-18 0h28v22h-28z" fill={wall} />
    <path d="M10 0l14-8v22l-14 8z" fill={wall} />
    <path d="M10 0l14-8v22l-14 8z" fill="#000" stroke="none" opacity="0.2" />
    <path d="M-21 2l17-19 17 19z" fill={roof} />
    <path d="M-4-17l14-7 17 17-14 9z" fill={roof} />
    <path d="M-12 22V9h9v13z" fill="#6b4230" />
    <path d="M0 6h7v7H0z" fill="#bfe4f5" />
  </g>
);

const Tree = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} {...INK} stroke-width="2.5">
    <Shadow x={4} y={18} width={30} />
    <path d="M0 4v13" stroke-width="5" />
    <circle cy="-4" r="13" fill="#7fbf4d" />
    <circle cx="-3" cy="-8" r="6" fill="#b9e27e" stroke="none" />
  </g>
);

const Art = ({ from, to }: ArtProps) => (
  <>
    <defs>
      <Shade id="pomo-land" from="#e9f4cf" to="#cfe7a2" />
      <Shade id="pomo-river" from="#a9ddf5" to="#6fc0e8" />
    </defs>
    <rect width="360" height="360" fill="url(#pomo-land)" />
    <g transform="rotate(-12 320 190)" stroke="#000" stroke-width="2">
      <rect x="292" y="168" width="80" height="62" rx="8" fill="#ffe08a" />
      <path d="M292 184h80M292 199h80M292 214h80" stroke="#e5b84d" stroke-width="4" />
    </g>
    <path d="M10 186h62q10 0 10 10v40q0 10-10 10H10q-10 0-10-10v-40q0-10 10-10z" fill="#b9dc85" />
    <path d={RIVER} fill="url(#pomo-river)" stroke="#e7d9a8" stroke-width="7" />
    <path className="pomo-wave" d="M20 108q10-7 20 0t20 0M120 112q10-7 20 0t20 0M286 140q10-7 20 0t20 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" />
    <g fill="none" stroke="#f6efd8" stroke-width="9">
      <path d="M0 262L360 187M262 190l30 170M0 34l360-24" />
    </g>
    <House x={30} y={28} wall="#fff" roof="#ff7a6b" />
    <House x={82} y={52} wall="#ffe0a3" roof="#a98be8" />
    <House x={150} y={30} wall="#fff" roof="#ffbe5c" />
    <House x={28} y={286} wall="#d9f1ff" roof="#a98be8" />
    <House x={118} y={240} wall="#fff" roof="#ff7a6b" />
    <House x={318} y={46} wall="#ffd3e0" roof="#6fc0e8" />
    <Tree x={258} y={244} />
    <Tree x={290} y={268} size={1.2} />
    <Tree x={262} y={304} size={0.9} />
    <Tree x={322} y={308} />
    <Tree x={30} y={204} />
    <Tree x={52} y={228} size={0.8} />
    <Tree x={246} y={44} size={0.9} />
    <Tree x={340} y={250} size={0.8} />
    <g {...INK} stroke-width="2.5">
      <path d="M150 334q24-14 48 0t-4 20-44-20z" fill="#8fd0ee" />
      <path d="M170 336h12l-6-10z" fill="#fff" />
    </g>
    <g fill="none" stroke-linecap="round">
      <path d={ROAD} stroke="#000" stroke-width="28" />
      <path d={ROAD} stroke="#d8d3e3" stroke-width="22" />
      <path d={ROAD} stroke="#fff" stroke-width="16" />
      <path data-anim="trail" d={ROAD} stroke="#a98be8" stroke-width="12" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" />
      <path data-anim="road" d={ROAD} stroke="#000" stroke-width="2" stroke-dasharray="7 9" opacity="0.4" />
    </g>
    <Start x={55} y={318} />
    <Pin x={296} y={62} />
    <Sign x={124} y={340} name={from} />
    <Sign x={214} y={56} name={to} />
    <g data-anim="vehicle" transform="translate(55 318) rotate(-90)">
      <g className="pomo-bob" {...INK} stroke-width="2.5">
        <ellipse cx="-2" cy="5" rx="25" ry="15" fill="#000" stroke="none" opacity="0.2" />
        <path d="M-16-16h10v6h-10zM8-16h10v6H8zM-16 10h10v6h-10zM8 10h10v6H8z" fill="#2f2a45" />
        <path d="M-23-7q0-6 8-6h30q10 0 10 13T15 13h-30q-8 0-8-6z" fill="#ffd34d" />
        <path d="M-12-10h20q8 4 8 10t-8 10h-20z" fill="#fff" />
        <path d="M5-9q7 3 7 9t-7 9z" fill="#8fd0ee" />
        <path d="M-12-10v20" />
        <path d="M22-8v4M22 4v4" stroke="#fff" stroke-width="4" />
      </g>
    </g>
  </>
);

export const road: Scene = {
  Art,
  animate: travel,
  caption: (t, progress, minutes) => (progress >= 1 ? t.roadDone : t.roadLeft(Math.ceil(minutes * KM * (1 - progress)))),
};
