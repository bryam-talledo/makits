import { Minus, Plus, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCopy } from '../../shared/copy';
import type { Locale } from '../../shared/i18n';
import { CopyNotice } from '../../shared/Notices';
import { load, useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import History from './History';
import Meter from './Meter';
import { addToHistory, restoreHistory, type SavedHistory } from './saved-history';
import { DEFAULTS, fitMinimums, generatePassword, MAX_LENGTH, MIN_LENGTH, restoreOptions, setKeys, type Options } from './processor';
import { texts } from './texts';
import './passwords.css';

/** Botón redondo que suma o resta uno. */
function StepButton({ icon: Icon, label, disabled, onClick }: { icon: LucideIcon; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="password-step" aria-label={label} disabled={disabled} onClick={onClick}>
      <Icon aria-hidden="true" strokeWidth={3} />
    </button>
  );
}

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
            <Meter locale={locale} options={options} />
          ) : (
            <p className="notice-error" role="alert">{t.chooseSet}</p>
          )}
        </div>

        <div className="password-options">
          <div>
            <label className="label" htmlFor="password-length">
              {t.length}: <output htmlFor="password-length">{options.length}</output>
            </label>
            <div className="password-length">
              <StepButton icon={Minus} label={t.less(t.length)} disabled={options.length <= MIN_LENGTH} onClick={() => change({ length: options.length - 1 })} />
              <input
                id="password-length"
                type="range"
                autoComplete="off"
                min={MIN_LENGTH}
                max={MAX_LENGTH}
                value={options.length}
                onChange={(event) => change({ length: event.target.valueAsNumber })}
              />
              <StepButton icon={Plus} label={t.more(t.length)} disabled={options.length >= MAX_LENGTH} onClick={() => change({ length: options.length + 1 })} />
            </div>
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
                <StepButton icon={Minus} label={t.less(label)} disabled={value <= 1} onClick={() => set(value - 1)} />
                <output>{value}</output>
                <StepButton
                  icon={Plus}
                  label={t.more(label)}
                  disabled={fitMinimums({ ...options, [field]: value + 1 })[field] === value}
                  onClick={() => set(value + 1)}
                />
              </div>
            );
          })}
        </div>

        <div className="password-note">
          {ready && <p>{t.crackHelp}</p>}
          <p>{t.note}</p>
        </div>

        <div className="action-bar">
          <div className="actions">
            <button type="button" className="button button-primary" disabled={!password} onClick={() => { void copy(password); remember(password); }}>
              {copied ? shared.copied : shared.copy}
            </button>
            <button type="button" className="button" disabled={!ready} onClick={() => remember(generate())}>{t.regenerate}</button>
          </div>
          <CopyNotice done={copied && t.copiedStatus} error={failed && shared.copyFailed} />
        </div>
      </div>
      <History locale={locale} history={history} onChange={setHistory} />
    </>
  );
}
