import { Minus, Plus, type LucideIcon } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { useCopy } from '../../shared/copy';
import { formatNumber } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { CopyNotice, ErrorNotice } from '../../shared/Notices';
import RadioChoices from '../../shared/RadioChoices';
import { load, useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import History from './History';
import Meter from './Meter';
import {
  DEFAULTS, generatePhrase, generatePin, loadWords, MAX_PIN, MAX_WORDS, MIN_PIN, MIN_WORDS, modes, phraseCombinations, pinCombinations, restoreChoices, separators,
  type Choices,
} from './phrase';
import { combinations, fitMinimums, generatePassword, MAX_LENGTH, MIN_LENGTH, setKeys } from './processor';
import { addToHistory, NO_HISTORY, restoreHistory, type SavedHistory } from './saved-history';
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

/** Un número que se elige con un control deslizante, o de uno en uno. */
function Amount({ id, label, value, min, max, step, onChange }: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  /** Nombre de los botones de restar y sumar. */
  step: [less: string, more: string];
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}: <output htmlFor={id}>{value}</output>
      </label>
      <div className="password-length">
        <StepButton icon={Minus} label={step[0]} disabled={value <= min} onClick={() => onChange(value - 1)} />
        <input id={id} type="range" autoComplete="off" min={min} max={max} value={value} onChange={(event) => onChange(event.target.valueAsNumber)} />
        <StepButton icon={Plus} label={step[1]} disabled={value >= max} onClick={() => onChange(value + 1)} />
      </div>
    </div>
  );
}

export default function Passwords({ locale }: { locale: Locale }) {
  const t = texts[locale];
  const shared = sharedTexts[locale];
  const [options, setOptions] = useSaved<Choices>('passwords', DEFAULTS, restoreChoices);
  const { mode } = options;
  const [history, setHistory] = useSaved<SavedHistory>('password-history', NO_HISTORY, restoreHistory);
  // Empieza vacía: una contraseña escrita en el HTML sería la misma para todo el mundo.
  const [password, setPassword] = useState('');
  const { copied, failed, copy, reset } = useCopy();
  /** Null mientras llegan; vacía si no se pudieron cargar. */
  const [words, setWords] = useState<string[] | null>(null);
  const ready = mode === 'pin' || (mode === 'phrase' ? Boolean(words?.length) : options.keys.length > 0);

  // Se piden al abrir la página y no al elegir «Frase»: así también funciona si luego no hay conexión.
  useEffect(() => void loadWords(locale).then(setWords, () => setWords([])), [locale]);

  function generate() {
    const next = !ready ? '' : mode === 'pin' ? generatePin(options.pinLength) : mode === 'phrase' ? generatePhrase(words!, options) : generatePassword(options);
    setPassword(next);
    reset();
    // En el iPhone, dos toques seguidos pueden seleccionar el texto de al lado y el siguiente solo lo suelta.
    getSelection()?.removeAllRanges();
    return next;
  }

  useEffect(() => void generate(), [options, mode === 'phrase' && words]);

  const change = (changes: Partial<Choices>) => setOptions({ ...options, ...changes, ...fitMinimums({ ...options, ...changes }) });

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

  const passwordOptions = (
    <>
      <Amount
        id="password-length"
        label={t.length}
        value={options.length}
        min={MIN_LENGTH}
        max={MAX_LENGTH}
        step={[t.less(t.length), t.more(t.length)]}
        onChange={(length) => change({ length })}
      />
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
    </>
  );

  const phraseOptions = (
    <>
      <Amount
        id="phrase-words"
        label={t.words}
        value={options.words}
        min={MIN_WORDS}
        max={MAX_WORDS}
        step={[t.less(t.words), t.more(t.words)]}
        onChange={(count) => change({ words: count })}
      />
      <fieldset>
        <legend>{t.separator}</legend>
        <RadioChoices
          name="separator"
          options={separators}
          value={options.separator}
          label={(item) => t.separators[item]}
          onChange={(item) => change({ separator: item })}
        />
      </fieldset>
      <fieldset>
        <legend>{t.extras}</legend>
        <div className="choices">
          {(['capitals', 'digit', 'swaps'] as const).map((key) => (
            <label key={key}>
              <input type="checkbox" autoComplete="off" checked={options[key]} aria-describedby={key === 'swaps' ? 'phrase-swaps' : undefined} onChange={(event) => change({ [key]: event.target.checked })} />
              {t[key]}
            </label>
          ))}
        </div>
        <p className="help" id="phrase-swaps">{t.swapsHelp}</p>
      </fieldset>
    </>
  );

  return (
    <>
      <div className="password" data-mode={mode}>
        <div className="password-result">
          <h2 className="label">{t.titles[mode]}</h2>
          <p className="password-value" translate="no" onCopy={() => remember(password)}>
            {/* Cada palabra entera en su línea, y se puede cortar después del separador */}
            {mode === 'phrase' ? password.match(/[^-. ]+[-. ]?/g)?.map((word, index) => <Fragment key={index}><span>{word}</span><wbr /></Fragment>) : password}
          </p>
          {mode === 'pin' ? (
            <p className="password-odds">{t.pinOdds(formatNumber(locale, pinCombinations(options.pinLength)))}</p>
          ) : mode === 'phrase' ? (
            <>
              <Meter locale={locale} total={phraseCombinations(options)} advice={t.phraseStrength} />
              <ErrorNotice>{words && !words.length && t.wordsFailed}</ErrorNotice>
            </>
          ) : ready ? (
            <Meter locale={locale} total={combinations(options)} advice={t.strength} />
          ) : (
            <p className="notice-error" role="alert">{t.chooseSet}</p>
          )}
        </div>

        <div className="password-options">
          <fieldset>
            <legend>{t.mode}</legend>
            <RadioChoices name="mode" options={modes} value={mode} label={(item) => t.modes[item]} onChange={(item) => change({ mode: item })} />
            <p className="help">{t.modeHelp[mode]}</p>
          </fieldset>

          {mode === 'password' && passwordOptions}
          {mode === 'phrase' && phraseOptions}
          {mode === 'pin' && (
            <Amount
              id="pin-length"
              label={t.pinLength}
              value={options.pinLength}
              min={MIN_PIN}
              max={MAX_PIN}
              step={[t.less(t.pinLength), t.more(t.pinLength)]}
              onChange={(pinLength) => change({ pinLength })}
            />
          )}
        </div>

        <div className="password-note">
          {ready && mode !== 'pin' && <p>{t.crackHelp}</p>}
          <p>{mode === 'pin' ? t.pinHelp : t.note}</p>
        </div>

        <div className="action-bar">
          <div className="actions">
            <button type="button" className="button button-primary" disabled={!password} onClick={() => { void copy(password); remember(password); }}>
              {copied ? shared.copied : shared.copy}
            </button>
            <button type="button" className="button" disabled={!ready} onClick={() => remember(generate())}>{mode === 'pin' ? t.regeneratePin : t.regenerate}</button>
          </div>
          <CopyNotice done={copied && t.copiedStatuses[mode]} error={failed && shared.copyFailed} />
        </div>
      </div>
      <History locale={locale} history={history} onChange={setHistory} />
    </>
  );
}
