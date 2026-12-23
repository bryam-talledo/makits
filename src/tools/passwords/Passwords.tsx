import { useEffect, useState } from 'react';
import { useCopy } from '../../shared/copy';
import type { Locale } from '../../shared/i18n';
import { texts as sharedTexts } from '../../shared/texts';
import { generatePassword, MAX_LENGTH, MIN_LENGTH, setKeys, strength, type Options } from './processor';
import { texts } from './texts';
import './passwords.css';

export default function Passwords({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [options, setOptions] = useState<Options>({ length: 16, keys: setKeys, avoidLookalikes: false });
  // Empieza vacía: una contraseña escrita en el HTML sería la misma para todo el mundo.
  const [password, setPassword] = useState('');
  const { copied, failed, copy, reset } = useCopy();
  const ready = options.keys.length > 0;

  function generate() {
    setPassword(generatePassword(options));
    reset();
  }

  useEffect(generate, [options]);

  const change = (changes: Partial<Options>) => setOptions((current) => ({ ...current, ...changes }));

  return (
    <div className="password">
      <div className="password-result">
        <h2 className="label">{t.password}</h2>
        <p className="password-value" translate="no">{password}</p>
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
      </div>

      <p className="password-note">{t.note}</p>

      <div className="action-bar">
        <div className="actions">
          <button type="button" className="button button-primary" disabled={!password} onClick={() => copy(password)}>
            {copied ? shared.copied : shared.copy}
          </button>
          <button type="button" className="button" disabled={!ready} onClick={generate}>{t.regenerate}</button>
        </div>
        <p className="visually-hidden" role="status">{copied ? t.copiedStatus : ''}</p>
        {failed && <p className="notice notice-error" role="alert">{shared.copyFailed}</p>}
      </div>
    </div>
  );
}
