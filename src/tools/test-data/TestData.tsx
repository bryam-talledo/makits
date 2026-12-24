import { ChevronDown, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCopy } from '../../shared/copy';
import { downloadBlob } from '../../shared/files';
import { formatNumber } from '../../shared/format';
import type { Locale, Localized } from '../../shared/i18n';
import { CopyNotice } from '../../shared/Notices';
import RadioChoices from '../../shared/RadioChoices';
import SoftButton from '../../shared/SoftButton';
import { useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import { countries, countryData, type Country } from './countries';
import { cellText, createTable, fieldKeys, formatPeople, generatePeople, MAX_ROWS, type FieldKey, type Format } from './processor';
import { texts } from './texts';
import './test-data.css';

const DEFAULT_FIELDS: FieldKey[] = ['nombres', 'apellidos', 'correo', 'celular', 'dni'];

const FORMATS: Record<Format, string> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json',
  sql: 'application/sql',
};

/** Quien no ha elegido país ve el de su idioma. */
const DEFAULT_COUNTRY: Localized<Country> = { es: 'PE', en: 'US', pt: 'BR', fr: 'FR', de: 'DE', it: 'IT' };

interface Choices {
  format: Format;
  selected: FieldKey[];
  amount: string;
  withTable: boolean;
  country?: Country;
}

const DEFAULTS: Choices = { format: 'csv', selected: DEFAULT_FIELDS, amount: '10', withTable: true };

/** Lo guardado puede ser de una versión anterior: lo que no se reconozca vuelve a lo normal. */
const restore = ({ format, selected, amount, withTable, country }: Partial<Choices>): Choices => ({
  format: format && Object.hasOwn(FORMATS, format) ? format : DEFAULTS.format,
  selected: Array.isArray(selected) ? fieldKeys.filter((key) => selected.includes(key)) : DEFAULTS.selected,
  amount: typeof amount === 'string' ? amount : DEFAULTS.amount,
  withTable: withTable !== false,
  country: countries.find((item) => item === country),
});

const QUICK_AMOUNTS = ['10', '50', '100', '1000'];

const newSeed = () => Math.floor(Math.random() * 2 ** 32);

export default function TestData({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [seed, setSeed] = useState(1);
  const [choices, setChoices] = useSaved('test-data', DEFAULTS, restore);
  const { format, selected, amount, withTable, country = DEFAULT_COUNTRY[locale] } = choices;
  const change = (changes: Partial<Choices>) => setChoices({ ...choices, ...changes });
  const { copied, failed, copy, reset } = useCopy();
  const [overflow, setOverflow] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // El HTML ya viene con unos datos fijos; al abrir la página se cambian por otros al azar.
  useEffect(() => setSeed(newSeed()), []);

  // El aviso de copiado deja de ser cierto en cuanto cambia algo.
  useEffect(reset, [seed, amount, selected, format, withTable, country]);

  const count = Number(amount);
  const validCount = Number.isInteger(count) && count >= 1 && count <= MAX_ROWS;
  const ready = validCount && selected.length > 0;

  const people = useMemo(() => (validCount ? generatePeople(count, seed, country, t.statuses) : []), [count, seed, validCount, country, t]);
  // El documento se llama distinto en cada país, no en cada idioma.
  const field = (key: FieldKey) => (key === 'dni' ? countryData[country].document : t.fields[key]);
  const keys = fieldKeys.filter((key) => selected.includes(key));
  const columns = keys.map((key) => ({ key, name: field(key).column }));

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
    return format === 'sql' && withTable ? `${createTable(columns, t.table, country)}\n\n${content}` : content;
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
          <RadioChoices
            name="format"
            options={Object.keys(FORMATS) as Format[]}
            value={format}
            label={(key) => t.formats[key]}
            onChange={(key) => change({ format: key })}
          />
          <p className="help">{t.formatHelp[format]}</p>
          {format === 'sql' && (
            <label className="check">
              <input type="checkbox" checked={withTable} onChange={(event) => change({ withTable: event.target.checked })} />
              {t.createTable}
            </label>
          )}
        </fieldset>

        <div>
          <label className="label" htmlFor="data-country">{t.country}</label>
          <div className="select">
            <select id="data-country" className="field" autoComplete="off" value={country} onChange={(event) => change({ country: event.target.value as Country })}>
              {countries.map((item) => <option key={item} value={item}>{t.countries[item]}</option>)}
            </select>
            <ChevronDown aria-hidden="true" strokeWidth={3} />
          </div>
        </div>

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
                {field(key).label}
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
          <div className="data-quick" role="group" aria-label={t.quickAmounts}>
            <RadioChoices
              name="amount"
              options={QUICK_AMOUNTS}
              value={amount}
              label={(item) => formatNumber(locale, Number(item))}
              onChange={(item) => change({ amount: item })}
            />
          </div>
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
            {copied ? shared.copied : shared.copy}
          </button>
        </div>
        <CopyNotice done={copied && t.copiedStatus} error={failed && t.copyFailed} />
      </div>

      <div className="data-result">
        {ready ? (
          <>
            <div className="data-head">
              <h2>{t.preview}</h2>
              <SoftButton icon={RefreshCw} onClick={() => setSeed(newSeed())}>{t.regenerate}</SoftButton>
            </div>
            {/* Va arriba para que se note el cambio aunque las filas nuevas queden más abajo */}
            <p className="help">
              {t.total(count)} {overflow && t.scroll}
            </p>
            <div className="data-preview" ref={box} role="region" aria-label={t.preview} tabIndex={0}>
              {format === 'csv' ? (
                <table>
                  <thead>
                    <tr>{keys.map((key) => <th key={key} scope="col">{field(key).label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {people.map((person) => (
                      <tr key={person.id}>{keys.map((key) => <td key={key}>{cellText(person, key)}</td>)}</tr>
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
