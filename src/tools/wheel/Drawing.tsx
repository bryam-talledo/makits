import { memo, type RefObject } from 'preact/compat';
import { colorOf, labelFor, pegs, slice } from './processor';

/** La ruleta. Las opciones ya están escritas en el campo: aquí solo se ven. */
type Group = RefObject<SVGGElement | null>;

export default memo(function Drawing({ items, angle, winner, label, disc, pegRing, pointer }: { items: string[]; angle: number; winner: number | null; label: string; disc: Group; pegRing: Group; pointer: Group }) {
  // La ganadora se dibuja al final: así su contorno queda entero sobre las vecinas, que se apagan.
  const order = items.map((_, index) => index).sort((a, b) => Number(a === winner) - Number(b === winner));
  return (
    <svg className="wheel-drawing" viewBox="0 -2 220 228" role="img" aria-label={label}>
      <g transform="translate(110 116)">
        <circle className="wheel-shadow" cx="3.5" cy="3.5" r="101" />
        <circle className="wheel-back" r="100" />
        <g ref={disc} transform={`rotate(${angle})`}>
          {order.map((index) => {
            const written = labelFor(items[index]!, items.length);
            return (
              <g key={index} className={winner === null || index === winner ? undefined : 'is-out'}>
                <path className="wheel-slice" data-color={colorOf(index, items.length)} d={slice(index, items.length)} />
                {written && (
                  <text
                    transform={`rotate(${(index * 360) / items.length - 90}) translate(86 0)`}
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
          {pegs(items.length).map(([x, y], index) => <circle key={index} className="wheel-peg" cx={x} cy={y} r={items.length > 24 ? 2.5 : 4} />)}
        </g>
        <circle className="wheel-center" r="11" />
        <g className="wheel-flap" ref={pointer}>
          <path className="wheel-pointer" d="M-10 -115H10L0 -92Z" />
        </g>
      </g>
    </svg>
  );
});
