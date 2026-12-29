import { Fragment, useEffect, useState, type ReactNode } from 'preact/compat';
import { useCopy } from '../../shared/copy';
import { formatNumber } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { load, useSaved } from '../../shared/storage';
import { texts as sharedTexts } from '../../shared/texts';
import Button from '../../shared/ui/Button';
import CheckChoices from '../../shared/ui/CheckChoices';
import { noTranslate } from '../../shared/ui/no-translate';
import { CopyNotice, ErrorNotice } from '../../shared/ui/Notices';
import RadioChoices from '../../shared/ui/RadioChoices';
import Range from '../../shared/ui/Range';
import StepButton from '../../shared/ui/StepButton';
import History from './History';
import Meter from './Meter';
import {
  DEFAULTS, generatePhrase, generatePin, loadWords, MAX_PIN, MAX_WORDS, MIN_PIN, MIN_WORDS, modes, phraseCombinations, pinCombinations, restoreChoices, separators,
  type Choices, type Mode,
} from './phrase';
import { combinations, fitMinimums, generatePassword, MAX_LENGTH, MIN_LENGTH, setKeys } from './processor';
import { addToHistory, NO_HISTORY, restoreHistory, type SavedHistory } from './saved-history';
import { texts } from './texts';
import { useDecode } from './useDecode';
import './passwords.css';

/** Lo que cambia de un modo a otro. Un modo nuevo es una entrada más. */
interface Strategy {
  /** Si con las opciones de ahora se puede generar. */
  ready: boolean;
  generate: () => string;
  /** Cómo se dibuja lo generado. */
  show: (password: string) => ReactNode;
  /** Lo que va debajo: cuánto cuesta adivinarlo o por qué no se puede generar. */
  strength: () => ReactNode;
  options: () => ReactNode;
  regenerate: string;
  /** Las notas de abajo. */
  notes: () => ReactNode;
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
  const decoding = useDecode();
  /** Null mientras llegan; vacía si no se pudieron cargar. */
  const [words, setWords] = useState<string[] | null>(null);
  // Se piden al abrir la página y no al elegir «Frase»: así también funciona si luego no hay conexión.
  useEffect(() => void loadWords(locale).then(setWords, () => setWords([])), [locale]);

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

  const passwordOptions = () => (
    <>
      <div>
        <Range
          id="password-length"
          label={t.length}
          showValue
          value={options.length}
          min={MIN_LENGTH}
          max={MAX_LENGTH}
          steps={[t.less(t.length), t.more(t.length)]}
          onChange={(length) => change({ length })}
        />
      </div>
      <fieldset>
        <legend>{t.characters}</legend>
        <CheckChoices
          options={[...setKeys, 'avoidLookalikes']}
          checked={(key) => (key === 'avoidLookalikes' ? options.avoidLookalikes : options.keys.includes(key))}
          label={(key) => (key === 'avoidLookalikes' ? t.lookalikes : t.sets[key])}
          describedBy={(key) => (key === 'avoidLookalikes' ? 'password-lookalikes' : undefined)}
          onChange={(key, checked) =>
            change(
              key === 'avoidLookalikes'
                ? { avoidLookalikes: checked }
                : { keys: setKeys.filter((item) => (item === key ? checked : options.keys.includes(item))) },
            )
          }
        />
        <p className="help" id="password-lookalikes">{t.lookalikesHelp}</p>
      </fieldset>

      {minimums.map(({ key, field, label }) => {
        if (!options.keys.includes(key)) return null;
        const value = options[field];
        const set = (next: number) => change({ [field]: next });
        return (
          <div className="password-minimum" key={field} role="group" aria-label={label}>
            <span>{label}</span>
            <StepButton step={-1} label={t.less(label)} disabled={value <= 1} onClick={() => set(value - 1)} />
            <output>{value}</output>
            <StepButton
              step={1}
              label={t.more(label)}
              disabled={fitMinimums({ ...options, [field]: value + 1 })[field] === value}
              onClick={() => set(value + 1)}
            />
          </div>
        );
      })}
    </>
  );

  const phraseOptions = () => (
    <>
      <div>
        <Range
          id="phrase-words"
          label={t.words}
          showValue
          value={options.words}
          min={MIN_WORDS}
          max={MAX_WORDS}
          steps={[t.less(t.words), t.more(t.words)]}
          onChange={(count) => change({ words: count })}
        />
      </div>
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
        <CheckChoices
          options={['capitals', 'digit', 'swaps'] as const}
          checked={(key) => options[key]}
          label={(key) => t[key]}
          describedBy={(key) => (key === 'swaps' ? 'phrase-swaps' : undefined)}
          onChange={(key, checked) => change({ [key]: checked })}
        />
        <p className="help" id="phrase-swaps">{t.swapsHelp}</p>
      </fieldset>
    </>
  );

  const pinOptions = () => (
    <div>
      <Range
        id="pin-length"
        label={t.pinLength}
        showValue
        value={options.pinLength}
        min={MIN_PIN}
        max={MAX_PIN}
        steps={[t.less(t.pinLength), t.more(t.pinLength)]}
        onChange={(pinLength) => change({ pinLength })}
      />
    </div>
  );

  const notes = (ready: boolean) => () => (
    <>
      {ready && <p>{t.crackHelp}</p>}
      <p>{t.note}</p>
    </>
  );
  const asIs = (value: string) => value;
  const hasSets = options.keys.length > 0;
  const hasWords = Boolean(words?.length);

  const strategies: Record<Mode, Strategy> = {
    password: {
      ready: hasSets,
      generate: () => generatePassword(options),
      show: asIs,
      strength: () =>
        hasSets ? (
          <Meter locale={locale} total={combinations(options)} advice={t.strength} />
        ) : (
          <p className="notice-error" role="alert">{t.chooseSet}</p>
        ),
      options: passwordOptions,
      regenerate: t.regenerate,
      notes: notes(hasSets),
    },
    phrase: {
      ready: hasWords,
      generate: () => generatePhrase(words!, options),
      // Cada palabra entera en su línea, y se puede cortar después del separador
      show: (phrase) => phrase.match(/[^-. ]+[-. ]?/g)?.map((word, index) => <Fragment key={index}><span>{word}</span><wbr /></Fragment>),
      strength: () => (
        <>
          <Meter locale={locale} total={phraseCombinations(options)} advice={t.phraseStrength} />
          <ErrorNotice>{words && !words.length && t.wordsFailed}</ErrorNotice>
        </>
      ),
      options: phraseOptions,
      regenerate: t.regenerate,
      notes: notes(hasWords),
    },
    pin: {
      ready: true,
      generate: () => generatePin(options.pinLength),
      show: asIs,
      strength: () => <p className="password-odds">{t.pinOdds(formatNumber(locale, pinCombinations(options.pinLength)))}</p>,
      options: pinOptions,
      regenerate: t.regeneratePin,
      notes: () => <p>{t.pinHelp}</p>,
    },
  };
  const current = strategies[mode];

  function generate() {
    const next = current.ready ? current.generate() : '';
    setPassword(next);
    decoding.stop();
    reset();
    // En el iPhone, dos toques seguidos pueden seleccionar el texto de al lado y el siguiente solo lo suelta.
    getSelection()?.removeAllRanges();
    return next;
  }

  useEffect(() => void generate(), [options, mode === 'phrase' && words]);

  return (
    <>
      <div className="password" data-mode={mode}>
        <div className="password-result">
          <h2 className="label">{t.titles[mode]}</h2>
          <p className="password-value" data-decoding={decoding.shown ?? undefined} {...noTranslate} onCopy={() => remember(password)}>
            {current.show(password)}
          </p>
          {current.strength()}
        </div>

        <div className="password-options">
          <fieldset>
            <legend>{t.mode}</legend>
            <RadioChoices name="mode" options={modes} value={mode} label={(item) => t.modes[item]} onChange={(item) => change({ mode: item })} />
            <p className="help">{t.modeHelp[mode]}</p>
          </fieldset>

          {current.options()}
        </div>

        <div className="password-note">{current.notes()}</div>

        <div className="action-bar">
          <div className="actions">
            <Button primary disabled={!password} onClick={() => { void copy(password); remember(password); }}>
              {copied ? shared.copied : shared.copy}
            </Button>
            <Button
              disabled={!current.ready}
              onClick={() => {
                const next = generate();
                if (mode === 'password') decoding.decode(next);
                remember(next);
              }}
            >{current.regenerate}</Button>
          </div>
          <CopyNotice done={copied && t.copiedStatuses[mode]} error={failed && shared.copyFailed} />
        </div>
      </div>
      <History locale={locale} history={history} onChange={setHistory} />
    </>
  );
}
