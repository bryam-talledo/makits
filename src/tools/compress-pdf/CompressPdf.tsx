import { ArrowRight } from 'lucide-react';
import { downloadBlob } from '../../shared/files';
import { formatBytes, formatPercent } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { strengths, type Strength } from '../../shared/pdf/options';
import OnePdf, { type OpenedPdf } from '../../shared/pdf/OnePdf';
import ResultActions from '../../shared/ResultActions';
import { toFiles } from '../../shared/result-files';
import { useSaved } from '../../shared/storage';
import { texts } from './texts';
import { useLevels } from './useLevels';
import './compress-pdf.css';

interface Options {
  strength: Strength;
}

const DEFAULTS: Options = { strength: 'medium' };
const restore = ({ strength }: Partial<Options>): Options => ({ strength: strengths.find((item) => item === strength) ?? DEFAULTS.strength });

export default function CompressPdf({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  return (
    <OnePdf locale={locale} initialFile={initialFile} inPlace>
      {(pdf) => <Compress pdf={pdf} locale={locale} />}
    </OnePdf>
  );
}

function Compress({ pdf: { file, name }, locale }: { pdf: OpenedPdf; locale: Locale }) {
  const t = texts[locale];
  const [{ strength }, setOptions] = useSaved<Options>('compress-pdf', DEFAULTS, restore);
  const { levels, current, progress, retry } = useLevels(file, strength);

  const level = levels[strength];
  const result = level instanceof Blob ? level : null;
  const others = Object.values(levels).some((item) => item instanceof Blob);
  const fileName = `${name}-${t.suffix}.pdf`;
  const saved = (size: number) => formatPercent(locale, 1 - size / file.size);

  /** Lo que se sabe de un nivel, en pocas palabras. */
  function outcome(item: Strength) {
    const known = levels[item];
    if (known instanceof Blob) return <><strong>{formatBytes(locale, known.size)}</strong> <span>−{saved(known.size)}</span></>;
    if (known === 'tight') return <span>{t.same}</span>;
    return item === current && <span>{t.calculating}</span>;
  }

  return (
    <div className="compress-pdf">
      <div className="compress-weight">
        <p><span>{t.now}</span> <strong>{formatBytes(locale, file.size)}</strong></p>
        <ArrowRight aria-hidden="true" strokeWidth={3} />
        <p role="status">
          <span>{t.after}</span>{' '}
          <strong>{result ? formatBytes(locale, result.size) : level === 'tight' ? formatBytes(locale, file.size) : level ? '?' : '…'}</strong>
          {result && <em>{t.less(saved(result.size))}</em>}
          {level === 'tight' && <em>{t.same}</em>}
          {/* Oculto a los lectores de pantalla: leerían cada avance */}
          {!level && <em aria-hidden="true">{t.calculating} {formatPercent(locale, progress)}</em>}
        </p>
        {/* El recuadro entero es lo que pesa ahora; lo pintado, lo que quedaría */}
        <div className="compress-bar" aria-hidden="true">
          <span style={{ width: `${result ? (100 * result.size) / file.size : 100}%` }} />
        </div>
      </div>

      <fieldset>
        <legend>{t.strength}</legend>
        <div className="compress-levels">
          {strengths.map((item) => (
            <label key={item}>
              <input type="radio" name="strength" autoComplete="off" checked={item === strength} onChange={() => setOptions({ strength: item })} />
              <span className="compress-level">{t.strengths[item]}</span>
              <span className="compress-outcome">{outcome(item)}</span>
              <span className="compress-help">{t.help[item]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="help">{t.onlyImages}</p>

      <div className="action-bar">
        <div className="actions">
          {level === 'failed' ? (
            <button type="button" className="button button-primary" onClick={retry}>{t.retry}</button>
          ) : (
            <button type="button" className="button button-primary" disabled={!result} onClick={() => downloadBlob(result!, fileName)}>{t.download}</button>
          )}
        </div>
        <ResultActions locale={locale} getFiles={() => toFiles(result!, fileName)} disabled={!result} hidden={level === 'tight' || level === 'failed'} />
        {level === 'tight' && <p className="notice" role="status">{t.tight} {others ? t.tryOther : !current && t.keep}</p>}
        {level === 'failed' && <p className="notice notice-error" role="alert">{t.failed}</p>}
      </div>
    </div>
  );
}
