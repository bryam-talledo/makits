import { memo, useMemo, useState } from 'preact/compat';
import type { Locale } from '../../shared/i18n';
import Button from '../../shared/ui/Button';
import { wordsOf, type Comparison, type Row, type SideName } from './processor';
import { texts } from './texts';
import Words from './Words';

/** Un archivo largo puede dar miles de filas: se dibujan por partes para que la página responda. */
const STEP = 1000;

/** Solo lo que cambió, sin las líneas iguales: cada diferencia, con lo de antes sobre lo de ahora. */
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
  const changed = useMemo(() => result.rows.filter((row) => row.difference !== undefined), [result]);
  const [limit, setLimit] = useState(STEP);

  // Lo dibujado llega siempre hasta la diferencia a la que se saltó.
  let end = Math.min(limit, changed.length);
  if (current !== null) end = Math.max(end, 1 + changed.findLastIndex((row) => row.difference === current));
  const groups: Row[][] = [];
  for (const row of changed.slice(0, end)) {
    if (groups.at(-1)?.[0]!.difference === row.difference) groups.at(-1)!.push(row);
    else groups.push([row]);
  }
  const hidden = changed.length - end;

  return (
    <>
      <div className="compare-list" role="group" aria-label={t.result}>
        {groups.map((rows) => (
          <div className="compare-group" key={rows[0]!.difference}>
            {rows.map((row, index) => (
              <Lines key={index} row={row} locale={locale} current={row.difference === current} />
            ))}
          </div>
        ))}
      </div>
      {hidden > 0 && (
        <Button className="compare-more" onClick={() => setLimit(end + STEP)}>
          {t.more(hidden)}
        </Button>
      )}
    </>
  );
}

const Lines = memo(function Lines({ row, locale, current }: { row: Row; locale: Locale; current: boolean }) {
  const t = texts[locale];
  const line = (side: SideName) => {
    return (
      row[side] && (
        <div className={`compare-line is-${side}`}>
          <span className="compare-number">{row[side].number}</span>
          <span className="compare-sign">
            <span aria-hidden="true">{side === 'before' ? '−' : '+'}</span>
            <span className="visually-hidden">{side === 'before' ? t.removedLine : t.addedLine}</span>
          </span>
          <span className="compare-text">
            <Words side={side} text={row[side].text} parts={wordsOf(row)?.[side]} />
          </span>
        </div>
      )
    );
  };

  return (
    <div data-difference={row.difference} className={current ? 'is-current' : undefined}>
      {line('before')}
      {line('after')}
    </div>
  );
});
