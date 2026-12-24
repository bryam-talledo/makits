import { memo, type RefObject } from 'preact/compat';
import { colorOf, labelFor, slice } from './processor';

/** La ruleta. Las opciones ya están escritas en el campo: aquí solo se ven. */
export default memo(function Drawing({ items, angle, label, disc }: { items: string[]; angle: number; label: string; disc: RefObject<SVGGElement | null> }) {
  return (
    <svg className="wheel-drawing" viewBox="0 0 220 226" role="img" aria-label={label}>
      <g transform="translate(110 116)">
        <circle className="wheel-shadow" cx="3.5" cy="3.5" r="101" />
        <g ref={disc} transform={`rotate(${angle})`}>
          {items.map((option, index) => {
            const written = labelFor(option, items.length);
            return (
              <g key={index}>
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
        <circle className="wheel-center" r="11" />
        <path className="wheel-pointer" d="M-10 -113H10L0 -94Z" />
      </g>
    </svg>
  );
});
