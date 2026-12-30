/** Trazos y piezas que comparten las escenas. */
export const INK = { stroke: '#000000', 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;

export const Pin = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} {...INK}>
    <path d="M0 0C-8-14-17-20-17-31a17 17 0 1 1 34 0C17-20 8-14 0 0z" fill="#ff7a6b" />
    <circle cy="-31" r="6" fill="#fff" />
  </g>
);

/** El cartel con el nombre de un lugar. */
export const Sign = ({ x, y, name }: { x: number; y: number; name: string }) => {
  const width = name.length * 8 + 24;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={3 - width / 2} y="-11" width={width} height="28" rx="14" fill="#000" />
      <rect x={-width / 2} y="-14" width={width} height="28" rx="14" fill="#fff" stroke="#000" stroke-width="2.5" />
      <text y="5" text-anchor="middle" font-size="13" fill="#000">{name}</text>
    </g>
  );
};

export const Start = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="9" fill="#fff" {...INK} />;

/** Tres volutas que suben. */
export const Steam = ({ x, y }: { x: number; y: number }) => (
  <g fill="none" stroke="#a7ab9e" stroke-width="5" stroke-linecap="round">
    {[0, 1, 2].map((index) => <path key={index} className="pomo-steam" data-delay={index} d={`M${x + index * 30} ${y}q9-12 0-24t0-24`} />)}
  </g>
);

/** Un degradado de arriba abajo, o de lado con `across`: da volumen sin imágenes. */
export const Shade = ({ id, from, to, across }: { id: string; from: string; to: string; across?: boolean }) => (
  <linearGradient id={id} x1="0" y1="0" x2={across ? 1 : 0} y2={across ? 0 : 1}>
    <stop offset="0" stop-color={from} />
    <stop offset="1" stop-color={to} />
  </linearGradient>
);

/** La sombra que algo deja en el suelo. */
export const Shadow = ({ x, y, width, height = width / 6 }: { x: number; y: number; width: number; height?: number }) => (
  <ellipse cx={x} cy={y} rx={width / 2} ry={height / 2} fill="#000" opacity="0.14" />
);

export const Sparkle = ({ x, y, size = 1, delay = 0 }: { x: number; y: number; size?: number; delay?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path className="pomo-twinkle" data-delay={delay} d="M0-12Q2-2 12 0Q2 2 0 12Q-2 2-12 0Q-2-2 0-12z" fill="#ffd34d" stroke="#000" stroke-width="2" stroke-linejoin="round" />
  </g>
);

/** Los ojos de cualquier personaje: parpadean de vez en cuando. */
export const Eyes = ({ x, y, gap }: { x: number; y: number; gap: number }) => (
  <g className="pomo-blink">
    {[x - gap / 2, x + gap / 2].map((center) => (
      <g key={center}>
        <ellipse cx={center} cy={y} rx="4" ry="5" fill="#000" />
        <circle cx={center + 1.5} cy={y - 2} r="1.5" fill="#fff" />
      </g>
    ))}
  </g>
);

/** La pared de la cocina, con sus azulejos y una ventana. */
export const Kitchen = () => (
  <>
    <defs>
      <Shade id="pomo-wall" from="#fff6e6" to="#f7e3c4" />
      <Shade id="pomo-sky" from="#9fd8f5" to="#e3f6ff" />
      <Shade id="pomo-wood" from="#f0c391" to="#cf965f" />
    </defs>
    <rect width="360" height="360" fill="url(#pomo-wall)" />
    <path d="M0 176h360M0 212h360M0 248h360M30 176v36M90 176v36M150 176v36M210 176v36M270 176v36M330 176v36M60 212v36M120 212v36M180 212v36M240 212v36M300 212v36" stroke="#eed9b4" stroke-width="2.5" />
    <g {...INK}>
      <rect x="208" y="28" width="124" height="104" rx="12" fill="url(#pomo-sky)" />
      <path d="M209 112q30-30 58-8t64-14v30q0 11-11 11h-100q-11 0-11-11z" fill="#a9d86e" />
      <circle cx="240" cy="54" r="13" fill="#ffd34d" />
      <path d="M270 28v104M208 80h124" />
      <path d="M198 24q34 8 26 56-4 22-26 30z" fill="#c9b3f7" />
      <path d="M342 24q-34 8-26 56 4 22 26 30z" fill="#c9b3f7" />
      <path d="M190 24h160" stroke-width="5" />
      <path d="M200 132h140v10H200z" fill="url(#pomo-wood)" />
      {/* El gato de la ventana: mueve la cola y parpadea */}
      <g transform="translate(-22 0)">
      <path className="pomo-sway" d="M322 130q24-4 16-34" fill="none" stroke-width="11" />
      <path className="pomo-sway" d="M322 130q24-4 16-34" fill="none" stroke="#f5a65b" stroke-width="6" />
      <path d="M286 132q-4-40 20-40t20 40z" fill="#f5a65b" />
      <path d="M288 80l-2-24 16 12h8l16-12-2 24q0 18-18 18t-18-18z" fill="#f5a65b" />
      <path d="M298 98q8 6 16 0l-2 18q-6 6-12 0z" fill="#fff" stroke="none" />
      <Eyes x={306} y={78} gap={16} />
      <path d="M302 87q4 4 4 0q0 4 4 0M290 86l-14-2M290 91l-13 4M322 86l14-2M322 91l13 4" fill="none" stroke-width="2" />
      </g>
    </g>
    {/* El reloj de pared */}
    <g {...INK}>
      <circle cx="166" cy="44" r="15" fill="#fff" />
      <path d="M166 44v-9M166 44l7 4" fill="none" />
    </g>
  </>
);
