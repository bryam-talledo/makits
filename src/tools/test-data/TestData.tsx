import { useEffect, useMemo, useRef, useState } from 'react';
import { useCopy } from '../../shared/copy';
import { downloadBlob } from '../../shared/files';
import type { Locale } from '../../shared/i18n';
import { useSaved } from '../../shared/storage';
import { createTable, fieldKeys, formatPeople, generatePeople, MAX_ROWS, type FieldKey, type Format } from './processor';
import { texts } from './texts';
import './test-data.css';

const DEFAULT_FIELDS: FieldKey[] = ['nombres', 'apellidos', 'correo', 'celular', 'dni'];

const FORMATS: Record<Format, string> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json',
  sql: 'application/sql',
};

interface Choices {
  format: Format;
  selected: FieldKey[];
  amount: string;
  withTable: boolean;
}

const DEFAULTS: Choices = { format: 'csv', selected: DEFAULT_FIELDS, amount: '10', withTable: true };

/** Lo guardado puede ser de una versión anterior: lo que no se reconozca vuelve a lo normal. */
const restore = ({ format, selected, amount, withTable }: Partial<Choices>): Choices => ({
  format: format && Object.hasOwn(FORMATS, format) ? format : DEFAULTS.format,
  selected: Array.isArray(selected) ? fieldKeys.filter((key) => selected.includes(key)) : DEFAULTS.selected,
  amount: typeof amount === 'string' ? amount : DEFAULTS.amount,
  withTable: withTable !== false,
});

const newSeed = () => Math.floor(Math.random() * 2 ** 32);

export default function TestData({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const [seed, setSeed] = useState(1);
  const [choices, setChoices] = useSaved('test-data', DEFAULTS, restore);
  const { format, selected, amount, withTable } = choices;
  const change = (changes: Partial<Choices>) => setChoices({ ...choices, ...changes });
  const { copied, failed, copy, reset } = useCopy();
  const [overflow, setOverflow] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // El HTML ya viene con unos datos fijos; al abrir la página se cambian por otros al azar.
  useEffect(() => setSeed(newSeed()), []);

  // El aviso de copiado deja de ser cierto en cuanto cambia algo.
  useEffect(reset, [seed, amount, selected, format, withTable]);

  const count = Number(amount);
  const validCount = Number.isInteger(count) && count >= 1 && count <= MAX_ROWS;
  const ready = validCount && selected.length > 0;

  const people = useMemo(() => (validCount ? generatePeople(count, seed) : []), [count, seed, validCount]);
  const keys = fieldKeys.filter((key) => selected.includes(key));
  const columns = keys.map((key) => ({ key, name: t.fields[key].column }));

  // Muchos equipos esconden la barra de desplazamiento: se avisa si quedan filas o columnas sin ver.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () =>
      setOverflow(element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [people, selected, format, withTable, ready]);

  const write = (rows: typeof people) => {
    const content = formatPeople(rows, columns, format, t.table);
    return format === 'sql' && withTable ? `${createTable(columns, t.table)}\n\n${content}` : content;
  };

  function download() {
    // Excel necesita esta marca al inicio para mostrar bien las tildes de un CSV.
    const mark = format === 'csv' ? '\uFEFF' : '';
    const blob = new Blob([mark + write(people)], { type: FORMATS[format] });
    downloadBlob(blob, `${t.fileName}.${format}`);
  }

  return (
    <div className="data">
      <div className="data-options">
        {/* Va primero: si no, parece que solo se descarga en CSV */}
        <fieldset>
          <legend>{t.format}</legend>
          <div className="choices">
            {(Object.keys(FORMATS) as Format[]).map((key) => (
              <label key={key}>
                <input type="radio" name="format" autoComplete="off" checked={format === key} onChange={() => change({ format: key })} />
                {t.formats[key]}
              </label>
            ))}
          </div>
          <p className="help">{t.formatHelp[format]}</p>
          {format === 'sql' && (
            <label className="check">
              <input type="checkbox" checked={withTable} onChange={(event) => change({ withTable: event.target.checked })} />
              {t.createTable}
            </label>
          )}
        </fieldset>

        <fieldset>
          <legend>{t.data}</legend>
          <div className="choices">
            {fieldKeys.map((key) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={selected.includes(key)}
                  onChange={(event) =>
                    change({ selected: event.target.checked ? [...selected, key] : selected.filter((item) => item !== key) })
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
            onChange={(event) => change({ amount: event.target.value })}
          />
          <p id="data-amount-help" className={validCount ? 'help' : 'help notice-error'}>
            {validCount ? t.maximum(MAX_ROWS) : t.invalidAmount(MAX_ROWS)}
          </p>
        </div>
      </div>

      <div className="action-bar">
        <div className="actions">
          <button type="button" className="button button-primary" disabled={!ready} onClick={download}>
            {t.download[format]}
          </button>
          <button type="button" className="button" disabled={!ready} onClick={() => copy(write(people))}>
            {copied ? t.copied : t.copy}
          </button>
        </div>
        <p className="visually-hidden" role="status">{copied ? t.copiedStatus : ''}</p>
        {failed && (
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
            {/* Va arriba para que se note el cambio aunque las filas nuevas queden más abajo */}
            <p className="help">
              {t.total(count)} {overflow && t.scroll}
            </p>
            <div className="data-preview" ref={box} role="region" aria-label={t.preview} tabIndex={0}>
              {format === 'csv' ? (
                <table>
                  <thead>
                    <tr>{keys.map((key) => <th key={key} scope="col">{t.fields[key].label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {people.map((person) => (
                      <tr key={person.id}>{keys.map((key) => <td key={key}>{person[key]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <pre>{write(people)}</pre>
              )}
            </div>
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
