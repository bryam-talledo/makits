import { Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCopy } from '../../shared/copy';
import type { Locale } from '../../shared/i18n';
import { load, useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import History from './History';
import { addToHistory, restoreHistory, type SavedHistory } from './saved-history';
import { DEFAULTS, fitMinimums, generatePassword, MAX_LENGTH, MIN_LENGTH, restoreOptions, setKeys, strength, type Options } from './processor';
import { texts } from './texts';
import './passwords.css';

export default function Passwords({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [options, setOptions] = useSaved<Options>('passwords', DEFAULTS, restoreOptions);
  const [history, setHistory] = useSaved<SavedHistory>('password-history', { enabled: true, items: [] }, restoreHistory);
  // Empieza vacía: una contraseña escrita en el HTML sería la misma para todo el mundo.
  const [password, setPassword] = useState('');
  const { copied, failed, copy, reset } = useCopy();
  const ready = options.keys.length > 0;

  function generate() {
    const next = generatePassword(options);
    setPassword(next);
    reset();
    return next;
  }

  useEffect(() => void generate(), [options]);

  const change = (changes: Partial<Options>) => setOptions(fitMinimums({ ...options, ...changes }));

  /** Mover el control crea muchas de paso: solo se recuerdan las copiadas y las pedidas con el botón. */
  function remember(used: string) {
    if (!used) return;
    // Se vuelve a leer por si otra pestaña guardó alguna mientras tanto.
    const latest = load('password-history');
    const current = latest ? restoreHistory(latest as Partial<SavedHistory>) : history;
    if (current.enabled) setHistory({ ...current, items: addToHistory(current.items, used, Date.now()) });
  }

  const minimums = [
    { key: 'numbers', field: 'minNumbers', label: t.minNumbers },
    { key: 'symbols', field: 'minSymbols', label: t.minSymbols },
  ] as const;

  return (
    <>
      <div className="password">
        <div className="password-result">
          <h2 className="label">{t.password}</h2>
          <p className="password-value" translate="no" onCopy={() => remember(password)}>{password}</p>
          {ready ? (
            <p className="password-strength" data-strength={strength(options)}>{t.strength[strength(options)]}</p>
          ) : (
            <p className="notice-error" role="alert">{t.chooseSet}</p>
          )}
        </div>

        <div className="password-options">
          <div>
            <label className="label" htmlFor="password-length">
              {t.length}: <output htmlFor="password-length">{options.length}</output>
            </label>
            <input
              id="password-length"
              type="range"
              autoComplete="off"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={options.length}
              onChange={(event) => change({ length: event.target.valueAsNumber })}
            />
          </div>

          <fieldset>
            <legend>{t.characters}</legend>
            <div className="choices">
              {setKeys.map((key) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    autoComplete="off"
                    checked={options.keys.includes(key)}
                    onChange={(event) =>
                      change({ keys: setKeys.filter((item) => (item === key ? event.target.checked : options.keys.includes(item))) })
                    }
                  />
                  {t.sets[key]}
                </label>
              ))}
              <label>
                <input
                  type="checkbox"
                  autoComplete="off"
                  aria-describedby="password-lookalikes"
                  checked={options.avoidLookalikes}
                  onChange={(event) => change({ avoidLookalikes: event.target.checked })}
                />
                {t.lookalikes}
              </label>
            </div>
            <p className="help" id="password-lookalikes">{t.lookalikesHelp}</p>
          </fieldset>

          {minimums.map(({ key, field, label }) => {
            if (!options.keys.includes(key)) return null;
            const value = options[field];
            const set = (next: number) => change({ [field]: next });
            return (
              <div className="password-minimum" key={field} role="group" aria-label={label}>
                <span>{label}</span>
                <button type="button" aria-label={t.less(label)} disabled={value <= 1} onClick={() => set(value - 1)}>
                  <Minus aria-hidden="true" strokeWidth={3} />
                </button>
                <output>{value}</output>
                <button
                  type="button"
                  aria-label={t.more(label)}
                  disabled={fitMinimums({ ...options, [field]: value + 1 })[field] === value}
                  onClick={() => set(value + 1)}
                >
                  <Plus aria-hidden="true" strokeWidth={3} />
                </button>
              </div>
            );
          })}
        </div>

        <p className="password-note">{t.note}</p>

        <div className="action-bar">
          <div className="actions">
            <button type="button" className="button button-primary" disabled={!password} onClick={() => { void copy(password); remember(password); }}>
              {copied ? shared.copied : shared.copy}
            </button>
            <button type="button" className="button" disabled={!ready} onClick={() => remember(generate())}>{t.regenerate}</button>
          </div>
          <p className="visually-hidden" role="status">{copied ? t.copiedStatus : ''}</p>
          {failed && <p className="notice notice-error" role="alert">{shared.copyFailed}</p>}
        </div>
      </div>
      <History locale={locale} history={history} onChange={setHistory} />
    </>
  );
}
