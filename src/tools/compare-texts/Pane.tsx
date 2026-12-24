import { memo, useEffect, useRef, useState, type RefObject } from 'preact/compat';
import MirrorField from '../../shared/ui/MirrorField';
import { wordsOf, type Segment, type SideName } from './processor';
import Words from './Words';

/** Con más diferencias que estas, las palabras solo se buscan en lo que está a la vista. */
const LAZY_FROM = 500;

/** Un lado de la comparación, con sus diferencias resaltadas mientras se escribe. */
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
  return (
    <MirrorField className="compare-pane" id={id} text={text} placeholder={placeholder} box={box} field={field} onChange={onChange} onScroll={onScroll}>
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
    </MirrorField>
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
            <Words side={side} text={row[side]!.text} parts={words?.[side]} />
            {'\n'}
          </div>
        );
      })}
    </div>
  );
});
