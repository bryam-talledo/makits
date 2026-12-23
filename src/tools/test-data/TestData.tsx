import { useEffect, useMemo, useRef, useState } from 'react';
import { downloadBlob } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { fieldKeys, formatPeople, generatePeople, MAX_ROWS, type FieldKey, type Format } from './processor';
import { texts } from './texts';
import './test-data.css';

const PREVIEW_ROWS = 10;
const DEFAULT_FIELDS: FieldKey[] = ['nombres', 'apellidos', 'correo', 'celular', 'dni'];

const FORMATS: Record<Format, { label: string; type: string }> = {
  csv: { label: 'CSV', type: 'text/csv;charset=utf-8' },
  json: { label: 'JSON', type: 'application/json' },
  sql: { label: 'SQL', type: 'application/sql' },
};

const newSeed = () => Math.floor(Math.random() * 2 ** 32);

export default function TestData({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [seed, setSeed] = useState(1);
  const [amount, setAmount] = useState('10');
  const [selected, setSelected] = useState<FieldKey[]>(DEFAULT_FIELDS);
  const [format, setFormat] = useState<Format>('csv');
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const [hidden, setHidden] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // El HTML ya viene con unos datos fijos; al abrir la página se cambian por otros al azar.
  useEffect(() => setSeed(newSeed()), []);

  // El aviso de copiado deja de ser cierto en cuanto cambia algo.
  useEffect(() => setCopied(null), [seed, amount, selected, format]);

  const count = Number(amount);
  const validCount = Number.isInteger(count) && count >= 1 && count <= MAX_ROWS;
  const ready = validCount && selected.length > 0;

  const people = useMemo(() => (validCount ? generatePeople(count, seed) : []), [count, seed, validCount]);
  const keys = fieldKeys.filter((key) => selected.includes(key));
  const columns = keys.map((key) => ({ key, name: t.fields[key].column }));
  const preview = people.slice(0, PREVIEW_ROWS);

  // En una pantalla angosta no se nota que hay más columnas: se avisa solo si no caben.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => setHidden(element.scrollWidth > element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [people, selected, format, ready]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(formatPeople(people, columns, format, t.table));
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  }

  function download() {
    // Excel necesita esta marca al inicio para mostrar bien las tildes de un CSV.
    const mark = format === 'csv' ? '\uFEFF' : '';
    const blob = new Blob([mark + formatPeople(people, columns, format, t.table)], { type: FORMATS[format].type });
    downloadBlob(blob, `${t.fileName}.${format}`);
  }

  return (
    <div className="data">
      <div className="data-options">
        <fieldset>
          <legend>{t.data}</legend>
          <div className="choices">
            {fieldKeys.map((key) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={selected.includes(key)}
                  onChange={(event) =>
                    setSelected((current) =>
                      event.target.checked ? [...current, key] : current.filter((item) => item !== key),
                    )
                  }
                />
                {t.fields[key].label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="label" htmlFor="data-amount">{t.amount}</label>
          <input
            id="data-amount"
            className="field"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_ROWS}
            value={amount}
            aria-invalid={!validCount}
            aria-describedby="data-amount-help"
            onChange={(event) => setAmount(event.target.value)}
          />
          <p id="data-amount-help" className={validCount ? 'data-help' : 'notice-error'}>
            {validCount ? t.maximum(MAX_ROWS) : t.invalidAmount(MAX_ROWS)}
          </p>
        </div>

        <fieldset>
          <legend>{t.format}</legend>
          <div className="choices">
            {(Object.keys(FORMATS) as Format[]).map((key) => (
              <label key={key}>
                <input type="radio" name="format" checked={format === key} onChange={() => setFormat(key)} />
                {FORMATS[key].label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="action-bar">
        <div className="actions">
          <button type="button" className="button button-primary" disabled={!ready} onClick={download}>
            {t.download(FORMATS[format].label)}
          </button>
          <button type="button" className="button" disabled={!ready} onClick={copy}>
            {copied === 'yes' ? t.copied : t.copy}
          </button>
        </div>
        <p className="visually-hidden" role="status">{copied === 'yes' ? t.copiedStatus : ''}</p>
        {copied === 'failed' && (
          <p className="notice notice-error" role="alert">{t.copyFailed}</p>
        )}
      </div>

      <div className="data-result">
        {ready ? (
          <>
            <div className="data-head">
              <h2>{t.preview}</h2>
              <button type="button" className="link" onClick={() => setSeed(newSeed())}>{t.regenerate}</button>
            </div>
            {hidden && <p className="data-help">{t.swipe}</p>}
            <div className="data-preview" ref={box} role="region" aria-label={t.preview} tabIndex={0}>
              {format === 'csv' ? (
                <table>
                  <thead>
                    <tr>{keys.map((key) => <th key={key} scope="col">{t.fields[key].label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {preview.map((person) => (
                      <tr key={person.id}>{keys.map((key) => <td key={key}>{person[key]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <pre>{formatPeople(preview, columns, format, t.table)}</pre>
              )}
            </div>
            <p className="data-help">
              {count > PREVIEW_ROWS ? t.partial(PREVIEW_ROWS, count) : t.total(count)}
            </p>
          </>
        ) : (
          <p className="notice">
            {selected.length === 0 ? t.chooseData : t.fixAmount}
          </p>
        )}

        <p className="data-note">{t.note}</p>
      </div>
    </div>
  );
}
