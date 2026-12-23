import { memo, useMemo, useState } from 'react';
import type { Locale } from '../../shared/i18n';
import { foldEqual, wordsOf, type Block, type Comparison, type Row, type SideName } from './processor';
import { texts } from './texts';

/** Un archivo largo puede dar miles de filas: se dibujan por partes para que la página responda. */
const STEP = 1000;

/** Los dos textos en una sola lista: lo igual sale una vez y lo cambiado, una versión sobre otra. */
export default function Differences({
  locale,
  result,
  current,
}: {
  locale: Locale;
  result: Comparison;
  /** La diferencia a la que se saltó. */
  current: number | null;
}) {
  const t = texts[locale];
  const blocks = useMemo(() => foldEqual(result.rows), [result]);
  const [limit, setLimit] = useState(STEP);

  // Hasta dónde llega lo dibujado, contando siempre la diferencia a la que se saltó.
  let end = 0;
  let count = 0;
  while (end < blocks.length && count < limit) count += rowsIn(blocks[end++]!);
  if (current !== null) end = Math.max(end, 1 + blocks.findIndex((block) => block.rows.some((row) => row.difference === current)));
  const hidden = blocks.slice(end).reduce((sum, block) => sum + block.rows.length, 0);

  return (
    <>
      <div className="compare-list" role="group" aria-label={t.result}>
        {blocks.slice(0, end).map((block, index) => (
          // Un bloque desplegado sigue abierto al escribir, salvo que cambie de tamaño.
          <Rows key={`${index}-${block.type}-${block.rows.length}`} block={block} locale={locale} current={current} />
        ))}
      </div>
      {hidden > 0 && (
        <button
          type="button"
          className="button compare-more"
          onClick={() => setLimit(blocks.slice(0, end).reduce((sum, block) => sum + rowsIn(block), 0) + STEP)}
        >
          {t.more(hidden)}
        </button>
      )}
    </>
  );
}

const rowsIn = (block: Block) => (block.type === 'folded' ? 1 : block.rows.length);

function Rows({ block, locale, current }: { block: Block; locale: Locale; current: number | null }) {
  const t = texts[locale];
  const [shown, setShown] = useState(block.type === 'folded' ? 0 : block.rows.length);
  const left = block.rows.length - shown;

  return (
    <>
      {block.rows.slice(0, shown).map((row, index) => (
        <Lines key={index} row={row} locale={locale} current={row.difference !== undefined && row.difference === current} />
      ))}
      {left > 0 && (
        <button type="button" className="compare-folded" onClick={() => setShown(shown + Math.min(left, STEP))}>
          {left > STEP ? t.unfoldSome(STEP, left) : t.unfold(left)}
        </button>
      )}
    </>
  );
}

const Lines = memo(function Lines({ row, locale, current }: { row: Row; locale: Locale; current: boolean }) {
  const t = texts[locale];
  const line = (side: SideName) => {
    const words = wordsOf(row);
    const Mark = side === 'before' ? 'del' : 'ins';
    return (
      row[side] && (
        <div className={`compare-line is-${side}`}>
          <span className="compare-number">{row[side].number}</span>
          <span className="compare-sign">
            <span aria-hidden="true">{side === 'before' ? '−' : '+'}</span>
            <span className="visually-hidden">{side === 'before' ? t.removedLine : t.addedLine}</span>
          </span>
          <span className="compare-text">
            {words ? words[side].map((part, index) => (part.changed ? <Mark key={index}>{part.text}</Mark> : part.text)) : row[side].text}
          </span>
        </div>
      )
    );
  };

  if (row.difference === undefined) {
    return (
      <div className="compare-line">
        <span className="compare-number">{row.after!.number}</span>
        <span />
        <span className="compare-text">{row.after!.text}</span>
      </div>
    );
  }
  return (
    <div data-difference={row.difference} className={current ? 'is-current' : undefined}>
      {line('before')}
      {line('after')}
    </div>
  );
});
