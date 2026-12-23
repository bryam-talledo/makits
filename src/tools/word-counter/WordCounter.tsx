import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import FilePicker from '../../shared/FilePicker';
import { isPlainText } from '../../shared/files';
import { formatNumber } from '../../shared/format';
import type { Locale } from '../../shared/i18n';
import { ErrorNotice } from '../../shared/Notices';
import SoftButton from '../../shared/SoftButton';
import TextBox from '../../shared/TextBox';
import { useFileDrop } from '../../shared/useFileDrop';
import { analyzeText, readingMinutes } from './processor';
import { texts } from './texts';
import './word-counter.css';

/** A partir de aquí se espera una pausa al escribir antes de recontar. */
const DEBOUNCE_FROM = 50_000;
const MAX_FILE_BYTES = 5 * 1024 ** 2;

export default function WordCounter({ locale, initialFile }: { locale: Locale; initialFile?: File }) {
  const t = texts[locale];
  const [text, setText] = useState('');
  const [stats, setStats] = useState(() => analyzeText(''));
  const [error, setError] = useState('');
  const textarea = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const openFirst = ([file]: File[]) => file && void openFile(file);
  const { dropping, dropProps } = useFileDrop(openFirst);

  // Lo escrito antes de que React se active ya está en el campo: se recupera aquí.
  useEffect(() => {
    if (initialFile) void openFile(initialFile);
    else if (textarea.current?.value) setText(textarea.current.value);
  }, []);

  useEffect(() => {
    if (text.length < DEBOUNCE_FROM) {
      setStats(analyzeText(text));
      return;
    }
    const timer = setTimeout(() => setStats(analyzeText(text)), 250);
    return () => clearTimeout(timer);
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
        <TextBox label={<label htmlFor="counter-text">{t.label}</label>}>
          <textarea
            id="counter-text"
            ref={textarea}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t.placeholder}
            spellCheck={false}
            autoComplete="off"
          />
        </TextBox>
        <div className="actions">
          <button type="button" className="button" onClick={() => picker.current?.click()}>
            {t.open}
          </button>
          <SoftButton icon={Trash2} onClick={clear} disabled={!text}>{t.clear}</SoftButton>
          <FilePicker ref={picker} accept=".txt,.md,text/plain" onFiles={openFirst} />
        </div>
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
                <span translate="no">{word}</span>
                <strong>{formatNumber(locale, count)}</strong>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
