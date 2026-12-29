import { FolderOpen, Trash2 } from 'lucide-preact';
import { useEffect, useMemo, useRef, useState } from 'preact/compat';
import { isPlainText } from '../../shared/files';
import { formatNumber } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { useSaved } from '../../shared/storage';
import FilePicker from '../../shared/ui/FilePicker';
import IconButton from '../../shared/ui/IconButton';
import MirrorField from '../../shared/ui/MirrorField';
import { noTranslate } from '../../shared/ui/no-translate';
import { ErrorNotice } from '../../shared/ui/Notices';
import RadioChoices from '../../shared/ui/RadioChoices';
import TextBox from '../../shared/ui/TextBox';
import { useFileDrop } from '../../shared/useFileDrop';
import { workerTask } from '../../shared/background';
import { analyzeText, cutAt, MAX_LIMIT, readingMinutes, readLimit, type LimitUnit } from './processor';
import { texts } from './texts';
import './word-counter.css';

/** A partir de aquí se espera una pausa al escribir, y se cuenta en un worker para no congelar la página. */
const DEBOUNCE_FROM = 50_000;
const counter = workerTask(() => new Worker(new URL('./count.worker.ts', import.meta.url), { type: 'module' }), analyzeText);
const MAX_FILE_BYTES = 5 * 1024 ** 2;

interface Choices {
  /** Tal como se escribió: puede estar vacío o a medias. */
  limit: string;
  /** Solo se guarda cuando el límite es de palabras: sin él, es de caracteres. */
  unit?: 'words';
}
const UNITS: LimitUnit[] = ['characters', 'words'];
const DEFAULTS: Choices = { limit: '' };
const restore = ({ limit, unit }: Partial<Choices>): Choices => ({
  limit: typeof limit === 'string' ? limit : DEFAULTS.limit,
  ...(unit === 'words' && { unit }),
});

export default function WordCounter({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  const t = texts[locale];
  const [text, setText] = useState('');
  const [stats, setStats] = useState(() => analyzeText(''));
  const [error, setError] = useState('');
  const [choices, setChoices] = useSaved('word-counter', DEFAULTS, restore);
  const limit = readLimit(choices.limit);
  const unit: LimitUnit = choices.unit ?? 'characters';
  const cut = useMemo(() => (limit ? cutAt(text, limit, unit) : text.length), [text, limit, unit]);
  const over = cut < text.length;
  const box = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const openFirst = ([file]: File[]) => file && void openFile(file);
  const { dropping, dropProps } = useFileDrop(openFirst);

  // Lo escrito antes de que Preact se active ya está en el campo: se recupera aquí.
  useEffect(() => {
    if (initialFile) void openFile(initialFile);
    else if (textarea.current?.value) setText(textarea.current.value);
  }, []);

  useEffect(() => {
    if (text.length < DEBOUNCE_FROM) {
      setStats(analyzeText(text));
      return;
    }
    const stop = new AbortController();
    const timer = setTimeout(
      () => counter.run(text, stop.signal).then((counted) => stop.signal.aborted || setStats(counted), () => {}),
      250,
    );
    return () => {
      stop.abort();
      clearTimeout(timer);
    };
  }, [text]);

  async function openFile(file: File) {
    setError('');
    if (!isPlainText(file)) {
      setError(t.notText);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(t.tooBig);
      return;
    }
    try {
      setText(await file.text());
    } catch {
      setError(t.unreadable);
    }
  }

  function clear() {
    setText('');
    setError('');
    textarea.current?.focus();
  }

  const counted = unit === 'words' ? stats.words : stats.characters;
  const exceeded = unit === 'words' ? t.overWords : t.over;
  const left = unit === 'words' ? t.leftWords : t.left;
  const minutes = readingMinutes(stats.words);
  const secondary = [
    [t.characters, stats.characters],
    [t.noSpaces, stats.charactersNoSpaces],
    [t.sentences, stats.sentences],
    [t.paragraphs, stats.paragraphs],
  ] as const;

  return (
    <div className={`counter ${dropping ? 'is-dragging' : ''}`} {...dropProps}>
      <div className="counter-editor">
        <TextBox
          label={<label htmlFor="counter-text">{t.label}</label>}
          actions={
            <div className="icon-buttons">
              <IconButton icon={FolderOpen} label={t.open} title={t.open} onClick={() => picker.current?.click()} />
              <IconButton icon={Trash2} label={t.clear} title={t.clear} disabled={!text} onClick={clear} />
            </div>
          }
        >
          {limit ? (
            <MirrorField
              className="counter-field"
              id="counter-text"
              text={text}
              placeholder={t.placeholder}
              describedBy="counter-limit-help"
              box={box}
              field={textarea}
              onChange={setText}
            >
              {text.slice(0, cut)}
              {over && <mark>{text.slice(cut)}</mark>}
              {'\n'}
            </MirrorField>
          ) : (
            <textarea
              id="counter-text"
              ref={textarea}
              value={text}
              onChange={(event) => setText(event.currentTarget.value)}
              placeholder={t.placeholder}
              spellcheck={false}
              autoComplete="off"
            />
          )}
        </TextBox>
        <div className="counter-limit">
          <label htmlFor="counter-limit">{unit === 'words' ? t.wordLimit : t.limit}</label>
          <input
            id="counter-limit"
            className="field"
            type="number"
            inputMode="numeric"
            autoComplete="off"
            min={1}
            max={MAX_LIMIT}
            value={choices.limit}
            aria-invalid={limit === undefined}
            aria-describedby="counter-limit-help"
            onChange={(event) => setChoices({ ...choices, limit: event.currentTarget.value })}
          />
          <div className="counter-unit" role="group" aria-label={t.limitUnit}>
            <RadioChoices
              name="counter-unit"
              options={UNITS}
              value={unit}
              label={(option) => (option === 'words' ? t.words : t.characters)}
              onChange={(option) => setChoices({ limit: choices.limit, ...(option === 'words' && { unit: option }) })}
            />
          </div>
          <p id="counter-limit-help" className={over || limit === undefined ? 'help notice-error' : 'help'}>
            {/* Con un texto enorme, la cuenta llega un momento después */}
            {limit === undefined ? t.invalidLimit(MAX_LIMIT)
              : limit === null ? t.limitHelp
              : over ? exceeded(Math.max(1, counted - limit))
              : left(Math.max(0, limit - counted))}
          </p>
          {/* Se anuncia una sola vez, no con cada letra */}
          <p className="visually-hidden" role="status">{over && t.overStatus}</p>
        </div>
        <FilePicker ref={picker} accept=".txt,.md,text/plain" onFiles={openFirst} />
        <ErrorNotice>{error}</ErrorNotice>
      </div>

      <dl className="counter-stats">
        <div className="counter-main">
          <dt>{t.words}</dt>
          <dd>{formatNumber(locale, stats.words)}</dd>
        </div>
        {secondary.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatNumber(locale, value)}</dd>
          </div>
        ))}
        <div>
          <dt>{t.reading}</dt>
          <dd>{stats.words > 0 && minutes === 0 ? '< 1' : formatNumber(locale, minutes)} min</dd>
        </div>
      </dl>

      {stats.repeated.length > 0 && (
        <section className="counter-repeated" aria-labelledby="counter-repeated">
          <h2 id="counter-repeated">{t.repeated}</h2>
          <p className="help">{t.repeatedHelp}</p>
          <ol>
            {stats.repeated.map(({ word, count }) => (
              <li key={word}>
                <span {...noTranslate}>{word}</span>
                <strong>{formatNumber(locale, count)}</strong>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
