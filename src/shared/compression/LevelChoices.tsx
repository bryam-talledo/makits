import { formatBytes, formatPercent } from '../format';
import type { Locale } from '../i18n';
import { difference } from './difference';
import { strengths, type Strength } from './levels';
import { texts } from './texts';
import './compression.css';

/** Elegir cuánto comprimir viendo lo que pesaría con cada nivel. */
export default function LevelChoices({ locale, value, help, before, weights, calculating, onChange }: {
  locale: Locale;
  /** Sin valor, ninguno está elegido. */
  value?: Strength;
  help: Record<Strength, string>;
  before: number;
  /** Lo que pesaría con cada nivel, según se va sabiendo. */
  weights: Partial<Record<Strength, number>>;
  /** El que se está calculando. */
  calculating?: Strength;
  onChange: (level: Strength) => void;
}) {
  const t = texts[locale];

  /** Lo que se sabe de un nivel, en pocas palabras. */
  function outcome(level: Strength) {
    const after = weights[level];
    if (after === undefined) return level === calculating && <span>{t.calculating}</span>;
    const change = difference(before, after);
    if (change === 0) return <span>{t.same}</span>;
    return <><strong>{formatBytes(locale, after)}</strong> <span>{change < 0 ? '−' : '+'}{formatPercent(locale, Math.abs(change))}</span></>;
  }

  return (
    <fieldset className="compress-strength">
      <legend>{t.strength}</legend>
      <div className="compress-levels">
        {strengths.map((level) => (
          <label key={level}>
            <input className="cover-input" type="radio" name="strength" autoComplete="off" checked={level === value} onChange={() => onChange(level)} />
            <span className="compress-level">{t.strengths[level]}</span>
            <span className="compress-outcome">{outcome(level)}</span>
            <span className="compress-help">{help[level]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
