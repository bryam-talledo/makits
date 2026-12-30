import { memo, type RefObject } from 'preact/compat';
import { hasPegs, labelFor, pegs, pleats, removalAt, sector, slice } from './processor';

/** La ruleta. Las opciones ya están escritas en el campo: aquí solo se ven. */
type Group = RefObject<SVGGElement | null>;

/** La opción que se está quitando y cuánto va de su animación, de 0 a 1. */
export interface Removal {
  gone: number;
  time: number;
}

export default memo(function Drawing({ items, colors, angle, winner, removal, label, disc, pegRing, pointer }: { items: string[]; colors: number[]; angle: number; winner: number | null; removal: Removal | null; label: string; disc: Group; pegRing: Group; pointer: Group }) {
  // La ganadora se dibuja al final: así su contorno queda entero sobre las vecinas, que se apagan.
  const order = items.map((_, index) => index).sort((a, b) => Number(a === winner) - Number(b === winner));
  const closing = removal && removalAt(removal.time, removal.gone, items.length);
  const dots = closing
    ? closing.sectors.filter(({ sweep }) => sweep > 1).map(({ from }) => [100 * Math.sin((from * Math.PI) / 180), -100 * Math.cos((from * Math.PI) / 180)] as const)
    : pegs(items.length);
  return (
    <svg className="wheel-drawing" viewBox="0 -2 220 228" role="img" aria-label={label}>
      <g transform="translate(110 116)">
        <circle className="wheel-shadow" cx="3.5" cy="3.5" r="101" />
        <circle className="wheel-back" r="100" />
        <g ref={disc} transform={`rotate(${angle})`}>
          {order.map((index) => {
            const written = labelFor(items[index]!, items.length);
            const shape = closing?.sectors[index];
            if (closing && index === removal!.gone) {
              const { from, sweep } = shape!;
              const { fold } = closing;
              return (
                <g key={index} className="wheel-removed">
                  {hasPegs(items.length) && sweep > 0.3 && pleats(from, sweep, fold).map((d, pleat) => (
                    <g key={pleat}>
                      {/* Las rayas entran poco a poco: al empezar, todavía se ve una porción entera */}
                      <path className="wheel-pleat" data-color={colors[index]} d={d} strokeOpacity={Math.min(1, fold * 5)} style={{ strokeWidth: Math.min(1.6, sweep / 20) }} />
                      {pleat % 2 === 1 && <path className="wheel-shade" d={d} fillOpacity={0.1 * Math.min(1, fold * 5) + 0.3 * fold} />}
                    </g>
                  ))}
                  {/* El nombre se apaga mientras se arruga */}
                  {written && fold < 0.25 && (
                    <text transform={`rotate(${from + sweep / 2 - 90}) translate(86 0)`} textAnchor="end" dominantBaseline="central" fontSize={written.size} opacity={1 - fold * 4}>
                      {written.text}
                    </text>
                  )}
                </g>
              );
            }
            return (
              <g key={index} className={winner === null || index === winner ? undefined : 'is-out'}>
                <path className="wheel-slice" data-color={colors[index]} d={shape ? sector(shape.from, shape.sweep) : slice(index, items.length)} />
                {written && (
                  <text
                    transform={`rotate(${(shape ? shape.from + shape.sweep / 2 : (index * 360) / items.length) - 90}) translate(86 0)`}
                    textAnchor="end"
                    dominantBaseline="central"
                    fontSize={written.size}
                  >
                    {written.text}
                  </text>
                )}
              </g>
            );
          })}
        </g>
        <circle className="wheel-rim" r="101" />
        {/* Encima del borde y girando con la ruleta */}
        <g ref={pegRing} transform={`rotate(${angle})`}>
          {dots.map(([x, y], index) => <circle key={index} className="wheel-peg" cx={x} cy={y} r={items.length > 24 ? 2.5 : 4} />)}
        </g>
        <circle className="wheel-center" r="11" />
        <g className="wheel-flap" ref={pointer}>
          <path className="wheel-pointer" d="M-10 -115H10L0 -92Z" />
        </g>
      </g>
    </svg>
  );
});
