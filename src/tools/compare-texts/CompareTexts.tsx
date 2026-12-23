import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '../../shared/i18n';
import { compareTexts, foldEqual, type Block, type Line } from './processor';
import { texts } from './texts';
import './compare-texts.css';

const SIGNS: Record<Line['type'], string> = { same: '', removed: '-', added: '+' };

export default function CompareTexts({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const beforeField = useRef<HTMLTextAreaElement>(null);
  const afterField = useRef<HTMLTextAreaElement>(null);

  // Lo escrito antes de que React se active ya está en los campos: se recupera aquí.
  useEffect(() => {
    if (beforeField.current?.value) setBefore(beforeField.current.value);
    if (afterField.current?.value) setAfter(afterField.current.value);
  }, []);

  // Escribir va primero: la comparación se rehace cuando el navegador tiene un respiro.
  const [oldText, newText] = [useDeferredValue(before), useDeferredValue(after)];
  const ready = oldText !== '' && newText !== '';
  const result = useMemo(() => (ready ? compareTexts(oldText, newText) : null), [oldText, newText, ready]);
  const blocks = useMemo(() => (result ? foldEqual(result.lines) : []), [result]);
  const changed = result && result.removed + result.added > 0;

  const message = !ready ? t.empty : !result ? t.tooDifferent : !changed ? t.equal : '';

  return (
    <div className="compare">
      <div className="compare-inputs">
        <div>
          <label className="label" htmlFor="compare-before">{t.before}</label>
          <textarea
            id="compare-before"
            ref={beforeField}
            value={before}
            placeholder={t.placeholder}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => setBefore(event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="compare-after">{t.after}</label>
          <textarea
            id="compare-after"
            ref={afterField}
            value={after}
            placeholder={t.placeholder}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => setAfter(event.target.value)}
          />
        </div>
      </div>

      <div className="compare-head">
        <h2>{t.result}</h2>
        <button
          type="button"
          className="link"
          disabled={!before && !after}
          onClick={() => {
            setBefore('');
            setAfter('');
            beforeField.current?.focus();
          }}
        >
          {t.clear}
        </button>
      </div>

      <p className="compare-summary" role="status">
        {message || (
          <>
            <span className="is-removed">{t.removed(result!.removed)}</span>{' '}
            <span className="is-added">{t.added(result!.added)}</span>
          </>
        )}
      </p>

      {changed && (
        <div className="compare-result">
          <table aria-label={t.result}>
            {blocks.map((block, index) => (
              // Un bloque desplegado sigue abierto al escribir, salvo que cambie de tamaño.
              <Lines key={`${index}-${block.type}-${block.lines.length}`} block={block} locale={locale} />
            ))}
          </table>
        </div>
      )}
    </div>
  );
}

function Lines({ block, locale }: { block: Block; locale: Locale }) {
  const t = texts[locale];
  const [open, setOpen] = useState(block.type === 'lines');

  if (!open) {
    return (
      <tbody>
        <tr className="compare-folded">
          <td colSpan={4}>
            <button type="button" onClick={() => setOpen(true)}>{t.unfold(block.lines.length)}</button>
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {block.lines.map((line) => {
        const Changed = line.type === 'removed' ? 'del' : 'ins';
        return (
          <tr key={`${line.before}-${line.after}`} className={`is-${line.type}`}>
            <td>{line.before}</td>
            <td>{line.after}</td>
            <td>
              <span aria-hidden="true">{SIGNS[line.type]}</span>
              {line.type !== 'same' && (
                <span className="visually-hidden">{line.type === 'removed' ? t.removedLine : t.addedLine}</span>
              )}
            </td>
            <td>
              {line.parts.map((part, index) => (part.changed ? <Changed key={index}>{part.text}</Changed> : part.text))}
            </td>
          </tr>
        );
      })}
    </tbody>
  );
}
