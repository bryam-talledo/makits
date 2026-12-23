import { memo, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { wordsOf, type Segment, type SideName } from './processor';

/** Con más diferencias que estas, las palabras solo se buscan en lo que está a la vista. */
const LAZY_FROM = 500;

/**
 * Un campo de texto que se resalta solo. Un <textarea> no admite colores, así que
 * detrás lleva un calco con el mismo texto, invisible, que pinta los fondos. El
 * calco da la altura y quien se desplaza es la caja: así nunca se separan.
 */
export default function Pane({
  id,
  side,
  text,
  segments,
  current,
  placeholder,
  box,
  field,
  onChange,
  onScroll,
}: {
  id: string;
  side: SideName;
  text: string;
  /** Null si todavía no hay con qué comparar. */
  segments: Segment[] | null;
  current: number | null;
  placeholder: string;
  box: RefObject<HTMLDivElement | null>;
  field: RefObject<HTMLTextAreaElement | null>;
  onChange: (text: string) => void;
  onScroll: () => void;
}) {
  // Al escribir al final, el navegador puede desplazar el campo antes de que el calco crezca.
  useLayoutEffect(() => {
    const textarea = field.current!;
    if (!textarea.scrollTop) return;
    box.current!.scrollTop += textarea.scrollTop;
    textarea.scrollTop = 0;
  });

  // Con -1, Firefox no detiene el tabulador en la caja antes de llegar al campo.
  return (
    <div className="compare-pane" ref={box} tabIndex={-1} onScroll={onScroll}>
      <div className="compare-sheet">
        <div className="compare-mirror" aria-hidden="true">
          {segments ? (
            segments.map((segment, index) => (
              <Highlight
                key={index}
                segment={segment}
                side={side}
                lazy={segments.length > LAZY_FROM * 2}
                current={segment.difference !== undefined && segment.difference === current}
              />
            ))
          ) : (
            <div>{`${text}\n`}</div>
          )}
        </div>
        <textarea
          id={id}
          ref={field}
          value={text}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  );
}

/** Cada línea acaba en salto para que una línea vacía también ocupe su sitio. */
const Highlight = memo(function Highlight({
  segment,
  side,
  lazy,
  current,
}: {
  segment: Segment;
  side: SideName;
  lazy: boolean;
  current: boolean;
}) {
  const changed = segment.difference !== undefined;
  const element = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const waiting = changed && lazy && !seen;

  useEffect(() => {
    if (!waiting) return;
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true));
    observer.observe(element.current!);
    return () => observer.disconnect();
  }, [waiting]);

  if (!changed) return <div>{segment.rows.map((row) => `${row[side]!.text}\n`).join('')}</div>;

  const Mark = side === 'before' ? 'del' : 'ins';
  const rows = segment.rows.filter((row) => row[side]);
  return (
    <div
      ref={element}
      data-difference={segment.difference}
      className={`${rows.length ? `is-${side}` : 'is-gap'} ${current ? 'is-current' : ''}`}
    >
      {rows.map((row, index) => {
        const words = waiting ? null : wordsOf(row);
        return (
          <div key={index}>
            {words ? words[side].map((part, index) => (part.changed ? <Mark key={index}>{part.text}</Mark> : part.text)) : row[side]!.text}
            {'\n'}
          </div>
        );
      })}
    </div>
  );
});
