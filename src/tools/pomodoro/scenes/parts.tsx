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
