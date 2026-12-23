import { useEffect, useMemo, useRef, useState } from 'react';
import { downloadBlob } from '../../shared/files';
import { formatNumber, plural } from '../../shared/format';
import { fields, formatPeople, generatePeople, MAX_ROWS, type FieldKey, type Format } from './processor';
import './test-data.css';

const PREVIEW_ROWS = 10;
const DEFAULT_FIELDS: FieldKey[] = ['nombres', 'apellidos', 'correo', 'celular', 'dni'];

const FORMATS: Record<Format, { label: string; type: string }> = {
  csv: { label: 'CSV', type: 'text/csv;charset=utf-8' },
  json: { label: 'JSON', type: 'application/json' },
  sql: { label: 'SQL', type: 'application/sql' },
};

const newSeed = () => Math.floor(Math.random() * 2 ** 32);

export default function TestData() {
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
  const columns = fields.filter((field) => selected.includes(field.key));
  const keys = columns.map((field) => field.key);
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
      await navigator.clipboard.writeText(formatPeople(people, keys, format));
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  }

  function download() {
    // Excel necesita esta marca al inicio para mostrar bien las tildes de un CSV.
    const mark = format === 'csv' ? '\uFEFF' : '';
    const blob = new Blob([mark + formatPeople(people, keys, format)], { type: FORMATS[format].type });
    downloadBlob(blob, `datos-de-prueba.${format}`);
  }

  return (
    <div className="data">
      <div className="data-options">
        <fieldset>
          <legend>Datos</legend>
          <div className="choices">
            {fields.map(({ key, label }) => (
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
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="label" htmlFor="data-amount">Cantidad de personas</label>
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
            {validCount ? 'Máximo' : 'Escribe un número entero de 1 a'} {formatNumber(MAX_ROWS)}
          </p>
        </div>

        <fieldset>
          <legend>Formato</legend>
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
            Descargar {FORMATS[format].label}
          </button>
          <button type="button" className="button" disabled={!ready} onClick={copy}>
            {copied === 'yes' ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <p className="visually-hidden" role="status">{copied === 'yes' ? 'Datos copiados' : ''}</p>
        {copied === 'failed' && (
          <p className="notice notice-error" role="alert">El navegador no permitió copiar. Usa el botón de descarga.</p>
        )}
      </div>

      <div className="data-result">
        {ready ? (
          <>
            <div className="data-head">
              <h2>Vista previa</h2>
              <button type="button" className="link" onClick={() => setSeed(newSeed())}>Generar otros</button>
            </div>
            {hidden && <p className="data-help">Desliza hacia el lado para ver todo.</p>}
            <div className="data-preview" ref={box} role="region" aria-label="Vista previa" tabIndex={0}>
              {format === 'csv' ? (
                <table>
                  <thead>
                    <tr>{columns.map(({ key, label }) => <th key={key} scope="col">{label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {preview.map((person) => (
                      <tr key={person.id}>{keys.map((key) => <td key={key}>{person[key]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <pre>{formatPeople(preview, keys, format)}</pre>
              )}
            </div>
            <p className="data-help">
              {count > PREVIEW_ROWS
                ? `Ves ${PREVIEW_ROWS} de ${formatNumber(count)}. Al copiar o descargar van todas.`
                : `${plural(count, 'persona', 'personas')} en total.`}
            </p>
          </>
        ) : (
          <p className="notice">
            {selected.length === 0 ? 'Elige al menos un dato para ver el resultado.' : 'Corrige la cantidad para ver el resultado.'}
          </p>
        )}

        <p className="data-note">
          Son personas inventadas. Los correos no existen, pero un celular o un DNI puede coincidir por azar con uno
          real: no llames ni envíes mensajes a esos números.
        </p>
      </div>
    </div>
  );
}
